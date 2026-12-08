import { useEffect, useState } from "react";

/**
 * A GitHub-style contribution grid drawn in the page instead of loaded as an
 * image. The chart service only accepts one colour, so it cannot give us pale
 * empty days and gold filled days at once — drawing it here means we control
 * both colours exactly, and it refreshes on its own.
 *
 * Activity comes from the public events endpoint, which only exposes roughly
 * the last 90 days, so the grid shows a rolling window rather than a full year.
 */

type ContributionDay = {
  date: Date;
  count: number;
};

const WEEKS = 26;
const DAYS_PER_WEEK = 7;
const DAY_MS = 24 * 60 * 60 * 1000;

/** Buckets event timestamps into a local-date keyed count. */
function countByDay(timestamps: string[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const stamp of timestamps) {
    const date = new Date(stamp);
    if (Number.isNaN(date.getTime())) continue;
    const key = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return counts;
}

function dayKey(date: Date) {
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

/** Builds the grid columns, each column a week running Sunday to Saturday. */
function buildWeeks(counts: Map<string, number>): ContributionDay[][] {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Walk back to the Sunday that starts the current week.
  const start = new Date(today.getTime() - (WEEKS - 1) * 7 * DAY_MS);
  start.setDate(start.getDate() - start.getDay());

  const weeks: ContributionDay[][] = [];
  const cursor = new Date(start);
  for (let w = 0; w < WEEKS; w += 1) {
    const week: ContributionDay[] = [];
    for (let d = 0; d < DAYS_PER_WEEK; d += 1) {
      const key = dayKey(cursor);
      week.push({ date: new Date(cursor), count: counts.get(key) ?? 0 });
      cursor.setTime(cursor.getTime() + DAY_MS);
    }
    weeks.push(week);
  }
  return weeks;
}

type Props = {
  username: string;
  /** Bumped by the parent to force a refresh. */
  version: number;
};

export default function ContributionGrid({ username, version }: Props) {
  const [weeks, setWeeks] = useState<ContributionDay[][]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const [total, setTotal] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const response = await fetch(
          `https://api.github.com/users/${username}/events/public?per_page=100&page=1`,
        );
        // A 403 here means the shared IP hit GitHub's unauthenticated rate
        // limit. Surface it rather than drawing an empty grid. The 60/hour
        // quota is why this polls slowly instead of on every render.
        if (!response.ok) {
          if (!cancelled) setStatus("error");
          return;
        }
        const events = (await response.json()) as { created_at?: string }[];
        if (cancelled) return;
        const counts = countByDay(
          events
            .map((e) => e.created_at)
            .filter((s): s is string => typeof s === "string"),
        );

        const grid = buildWeeks(counts);
        const sum = grid.flat().reduce((acc, day) => acc + day.count, 0);

        setWeeks(grid);
        setTotal(sum);
        setStatus("ready");
      } catch {
        if (!cancelled) setStatus("error");
      }
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, [username, version]);
  const max = Math.max(1, ...weeks.flat().map((d) => d.count));
  const todayKey = dayKey(new Date());

  return (
    <div className="contrib-grid" aria-label="GitHub contribution activity">
      {status === "error" ? (
        <p className="contrib-note">
          Contribution activity is temporarily unavailable — GitHub limits how
          often this can be read.
        </p>
      ) : (
        <>
          <div className="contrib-weeks">
            {weeks.map((week, wi) => (
              <div className="contrib-week" key={wi}>
                {week.map((day) => {
                  const isFuture = day.date.getTime() > Date.now();
                  const level =
                    day.count === 0 ? 0 : Math.ceil((day.count / max) * 4);
                  const isToday = dayKey(day.date) === todayKey;
                  return (
                    <span
                      key={day.date.toISOString()}
                      className={`contrib-cell level-${level}${
                        isFuture ? " is-future" : ""
                      }${isToday ? " is-today" : ""}`}
                      title={`${day.count} contribution${
                        day.count === 1 ? "" : "s"
                      } on ${day.date.toDateString()}`}
                    />
                  );
                })}
              </div>
            ))}
          </div>
          <p className="contrib-foot">
            <span>
              {status === "loading" ? "Loading activity…" : `${total} recent`}
            </span>
            <span className="contrib-legend">
              Less
              <i className="contrib-cell level-0" />
              <i className="contrib-cell level-1" />
              <i className="contrib-cell level-2" />
              <i className="contrib-cell level-3" />
              <i className="contrib-cell level-4" />
              More
            </span>
          </p>
        </>
      )}
    </div>
  );
}
