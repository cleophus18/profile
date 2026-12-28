import assert from "node:assert/strict";
import { test } from "node:test";
import { createGithubApi, GithubApiError } from "../src/services/githubApi.ts";

const URL = "https://api.github.com/users/cleophus18/events/public";
const PROFILE_URL = "https://api.github.com/users/cleophus18";

function createStorage() {
  const values = new Map();
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key),
  };
}

function response(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json", ...headers },
  });
}

test("returns successful responses and caches them across API instances", async () => {
  const storage = createStorage();
  let calls = 0;
  const firstApi = createGithubApi({
    fetcher: async (url) => {
      calls += 1;
      return response(
        url === PROFILE_URL ? { public_repos: 2 } : [{ id: 1 }],
        200,
        { "X-RateLimit-Remaining": "59" },
      );
    },
    storage,
    now: () => 1_000,
  });
  const secondApi = createGithubApi({
    fetcher: async () => {
      calls += 1;
      return response([]);
    },
    storage,
    now: () => 2_000,
  });

  assert.deepEqual(await firstApi(PROFILE_URL), { public_repos: 2 });
  assert.deepEqual(await firstApi(URL), [{ id: 1 }]);
  assert.deepEqual(await secondApi(PROFILE_URL), { public_repos: 2 });
  assert.deepEqual(await secondApi(URL), [{ id: 1 }]);
  assert.equal(calls, 2);
});

test("deduplicates concurrent requests", async () => {
  let calls = 0;
  const api = createGithubApi({
    fetcher: async () => {
      calls += 1;
      await new Promise((resolve) => setTimeout(resolve, 5));
      return response([{ id: 1 }]);
    },
    storage: createStorage(),
  });

  const [first, second] = await Promise.all([api(URL), api(URL)]);
  assert.deepEqual(first, [{ id: 1 }]);
  assert.deepEqual(second, [{ id: 1 }]);
  assert.equal(calls, 1);
});

test("honors the primary rate-limit reset header and avoids another request", async () => {
  const now = 1_000_000;
  const storage = createStorage();
  let calls = 0;
  const api = createGithubApi({
    fetcher: async () => {
      calls += 1;
      return response(
        { message: "API rate limit exceeded" },
        403,
        {
          "X-RateLimit-Remaining": "0",
          "X-RateLimit-Reset": String((now + 60_000) / 1000),
        },
      );
    },
    storage,
    now: () => now,
  });

  await assert.rejects(api(URL), (error) => {
    assert.ok(error instanceof GithubApiError);
    assert.equal(error.status, 403);
    assert.equal(error.rateLimited, true);
    return true;
  });
  await assert.rejects(api(URL), { rateLimited: true });
  const secondApi = createGithubApi({
    fetcher: async () => {
      calls += 1;
      return response([]);
    },
    storage,
    now: () => now,
  });
  await assert.rejects(secondApi(URL), { rateLimited: true });
  assert.equal(calls, 1);
});

test("respects Retry-After seconds and HTTP-date values across API instances", async () => {
  for (const useHttpDate of [false, true]) {
    const now = 1_000_000;
    let currentTime = now;
    const storage = createStorage();
    let calls = 0;
    const retryAfter = useHttpDate
      ? new Date(now + 120_000).toUTCString()
      : "120";
    const rateLimitedApi = createGithubApi({
      fetcher: async () => {
        calls += 1;
        return response(
          { message: "Request temporarily blocked" },
          403,
          {
            "X-RateLimit-Remaining": "57",
            "Retry-After": retryAfter,
          },
        );
      },
      storage,
      now: () => currentTime,
    });
    const recoveredApi = createGithubApi({
      fetcher: async () => {
        calls += 1;
        return response([]);
      },
      storage,
      now: () => currentTime,
    });

    await assert.rejects(rateLimitedApi(URL), { rateLimited: true });
    await assert.rejects(recoveredApi(PROFILE_URL), { rateLimited: true });
    assert.equal(calls, 1);

    currentTime = now + 120_001;
    assert.deepEqual(await recoveredApi(PROFILE_URL), []);
    assert.equal(calls, 2);
  }
});

test("backs off for other 403 responses without labeling them rate limits", async () => {
  let calls = 0;
  const api = createGithubApi({
    fetcher: async () => {
      calls += 1;
      return response(
        { message: "Resource not accessible" },
        403,
        { "X-RateLimit-Remaining": "57" },
      );
    },
    storage: createStorage(),
  });

  await assert.rejects(api(URL), (error) => {
    assert.ok(error instanceof GithubApiError);
    assert.equal(error.status, 403);
    assert.equal(error.rateLimited, false);
    return true;
  });
  await assert.rejects(api(URL), { rateLimited: false });
  assert.equal(calls, 1);
});

test("reports other failed responses without exposing their body", async () => {
  const api = createGithubApi({
    fetcher: async () => response({ message: "Internal server detail" }, 500),
    storage: createStorage(),
  });

  await assert.rejects(api(URL), (error) => {
    assert.ok(error instanceof GithubApiError);
    assert.equal(error.status, 500);
    assert.equal(error.rateLimited, false);
    assert.equal(error.message, "GitHub API request failed (500).");
    return true;
  });
});

test("backs off for secondary rate-limit responses even when quota remains", async () => {
  let calls = 0;
  const api = createGithubApi({
    fetcher: async () => {
      calls += 1;
      return response(
        { message: "You have exceeded a secondary rate limit." },
        403,
        { "X-RateLimit-Remaining": "57" },
      );
    },
    storage: createStorage(),
    now: () => 1_000,
  });

  await assert.rejects(api(URL), { rateLimited: true });
  await assert.rejects(api(URL), { rateLimited: true });
  assert.equal(calls, 1);
});

test("uses cached data if a later request is rate limited", async () => {
  const storage = createStorage();
  let now = 1_000;
  let calls = 0;
  const api = createGithubApi({
    fetcher: async () => {
      calls += 1;
      if (calls === 1) return response([{ id: 1 }]);
      return response(
        { message: "API rate limit exceeded" },
        403,
        {
          "X-RateLimit-Remaining": "0",
          "X-RateLimit-Reset": "999999",
        },
      );
    },
    storage,
    now: () => now,
    cacheTtlMs: 100,
  });

  assert.deepEqual(await api(URL), [{ id: 1 }]);
  now += 101;
  assert.deepEqual(await api(URL), [{ id: 1 }]);
  assert.equal(calls, 2);
});
