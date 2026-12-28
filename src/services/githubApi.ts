type CacheStore = Pick<Storage, "getItem" | "setItem" | "removeItem">;

type CachedResponse = {
  data: unknown;
  expiresAt: number;
};

type GithubApiOptions = {
  fetcher?: (url: string) => Promise<Response>;
  storage?: CacheStore;
  now?: () => number;
  cacheTtlMs?: number;
};

const CACHE_PREFIX = "github-api-cache:";
const RATE_LIMIT_KEY = "github-api-rate-limit-reset";
const DEFAULT_CACHE_TTL_MS = 15 * 60 * 1000;
const SECONDARY_RATE_LIMIT_COOLDOWN_MS = 60 * 1000;
const FORBIDDEN_COOLDOWN_MS = 5 * 60 * 1000;

export class GithubApiError extends Error {
  readonly status: number;
  readonly rateLimited: boolean;

  constructor(
    status: number,
    rateLimited: boolean,
  ) {
    super(
      rateLimited
        ? "GitHub API rate limit reached."
        : `GitHub API request failed (${status}).`,
    );
    this.name = "GithubApiError";
    this.status = status;
    this.rateLimited = rateLimited;
  }
}

function browserStorage(): CacheStore | undefined {
  try {
    return globalThis.localStorage;
  } catch {
    return undefined;
  }
}

function getRetryAfterTime(value: string | null, now: number) {
  if (!value) return undefined;

  const seconds = Number(value);
  if (/^\d+(?:\.\d+)?$/.test(value.trim()) && Number.isFinite(seconds)) {
    return now + Math.max(0, seconds * 1000);
  }

  const date = Date.parse(value);
  return Number.isFinite(date) && date > now ? date : undefined;
}

export function createGithubApi({
  fetcher = (url) => fetch(url),
  storage = browserStorage(),
  now = Date.now,
  cacheTtlMs = DEFAULT_CACHE_TTL_MS,
}: GithubApiOptions = {}) {
  const memoryCache = new Map<string, CachedResponse>();
  const inFlight = new Map<string, Promise<unknown>>();
  const forbiddenUntil = new Map<string, number>();
  let rateLimitResetAt = 0;

  const readCache = (url: string): CachedResponse | undefined => {
    const key = `${CACHE_PREFIX}${url}`;
    const memoryValue = memoryCache.get(key);
    if (memoryValue) return memoryValue;

    try {
      const storedValue = storage?.getItem(key);
      if (!storedValue) return undefined;

      const cached = JSON.parse(storedValue) as CachedResponse;
      if (
        typeof cached.expiresAt !== "number" ||
        !Number.isFinite(cached.expiresAt) ||
        !("data" in cached)
      ) {
        storage?.removeItem(key);
        return undefined;
      }

      memoryCache.set(key, cached);
      return cached;
    } catch {
      return undefined;
    }
  };

  const writeCache = (url: string, data: unknown) => {
    const key = `${CACHE_PREFIX}${url}`;
    const cached = { data, expiresAt: now() + cacheTtlMs };
    memoryCache.set(key, cached);
    try {
      storage?.setItem(key, JSON.stringify(cached));
    } catch {
      // The in-memory cache still prevents repeated requests in this page.
    }
  };

  const readRateLimitReset = () => {
    if (rateLimitResetAt > now()) return rateLimitResetAt;
    try {
      const storedReset = Number(storage?.getItem(RATE_LIMIT_KEY));
      if (Number.isFinite(storedReset) && storedReset > now()) {
        rateLimitResetAt = storedReset;
      }
    } catch {
      return rateLimitResetAt;
    }
    return rateLimitResetAt;
  };

  const setRateLimitReset = (resetAt: number) => {
    rateLimitResetAt = Math.max(resetAt, readRateLimitReset());
    try {
      storage?.setItem(RATE_LIMIT_KEY, String(rateLimitResetAt));
    } catch {
      // The in-memory cooldown remains effective for this page.
    }
  };

  const getErrorMessage = async (response: Response) => {
    try {
      const body: unknown = await response.clone().json();
      if (
        typeof body === "object" &&
        body !== null &&
        "message" in body &&
        typeof body.message === "string"
      ) {
        return body.message.toLowerCase();
      }
    } catch {
      return "";
    }
    return "";
  };

  const fetchJson = async <T>(url: string): Promise<T> => {
    const cached = readCache(url);
    if (cached && cached.expiresAt > now()) return cached.data as T;

    const pending = inFlight.get(url);
    if (pending) return pending as Promise<T>;

    const rateLimitReset = readRateLimitReset();
    if (rateLimitReset > now()) {
      if (cached) return cached.data as T;
      throw new GithubApiError(403, true);
    }

    const forbiddenExpiry = forbiddenUntil.get(url) ?? 0;
    if (forbiddenExpiry > now()) {
      if (cached) return cached.data as T;
      throw new GithubApiError(403, false);
    }

    const request = (async () => {
      try {
        const response = await fetcher(url);
        const requestTime = now();
        const remainingHeader = response.headers.get("X-RateLimit-Remaining");
        const remaining = remainingHeader === null
          ? Number.NaN
          : Number(remainingHeader);
        const resetHeader = response.headers.get("X-RateLimit-Reset");
        const resetSeconds = resetHeader === null
          ? Number.NaN
          : Number(resetHeader);
        const retryAfterAt = getRetryAfterTime(
          response.headers.get("Retry-After"),
          requestTime,
        );
        const primaryResetAt = remaining === 0
          ? Number.isFinite(resetSeconds) && resetSeconds * 1000 > requestTime
            ? resetSeconds * 1000
            : requestTime + SECONDARY_RATE_LIMIT_COOLDOWN_MS
          : undefined;

        if (primaryResetAt !== undefined) {
          setRateLimitReset(primaryResetAt);
        }
        if (retryAfterAt !== undefined && retryAfterAt > requestTime) {
          setRateLimitReset(retryAfterAt);
        }

        if (!response.ok) {
          if (response.status === 403 || response.status === 429) {
            const message = await getErrorMessage(response);
            const secondaryLimit =
              message.includes("secondary rate limit") ||
              message.includes("rate limit exceeded");
            const rateLimited =
              response.status === 429 ||
              remaining === 0 ||
              secondaryLimit ||
              retryAfterAt !== undefined;
            if (
              rateLimited &&
              primaryResetAt === undefined &&
              retryAfterAt === undefined
            ) {
              setRateLimitReset(
                requestTime + SECONDARY_RATE_LIMIT_COOLDOWN_MS,
              );
            } else if (!rateLimited) {
              forbiddenUntil.set(url, now() + FORBIDDEN_COOLDOWN_MS);
            }
            throw new GithubApiError(
              response.status,
              rateLimited,
            );
          }
          throw new GithubApiError(response.status, false);
        }

        const data: unknown = await response.json();
        writeCache(url, data);
        return data as T;
      } catch (error) {
        if (cached) return cached.data as T;
        throw error;
      }
    })();

    inFlight.set(url, request);
    try {
      return await request;
    } finally {
      inFlight.delete(url);
    }
  };

  return fetchJson;
}

export const fetchGithubJson = createGithubApi();
