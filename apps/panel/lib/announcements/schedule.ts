import type { Announcement } from "./types";

/**
 * Client-side copy of the server's time filters (spec §8, F4/F5), so a tab
 * left open past an item's daily window or expiry hides it without waiting
 * for the next fetch. Items whose window has not started yet are not in the
 * payload at all, so this only ever hides.
 */

export const ANNOUNCEMENT_TIME_ZONE = "Asia/Tehran";

const SECONDS_PER_DAY = 24 * 60 * 60;

/** `HH:MM[:SS]` → seconds since midnight, or null when malformed. */
export function parseTimeOfDay(value: string): number | null {
  const match = /^(\d{1,2}):(\d{2})(?::(\d{2}))?/.exec(value.trim());
  if (!match) return null;
  const [hours, minutes, seconds = "0"] = match.slice(1);
  const h = Number(hours);
  const m = Number(minutes);
  const s = Number(seconds);
  if (h > 23 || m > 59 || s > 59) return null;
  return h * 3600 + m * 60 + s;
}

const tehranClock = new Intl.DateTimeFormat("en-GB", {
  timeZone: ANNOUNCEMENT_TIME_ZONE,
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
});

/** Seconds since midnight on the Asia/Tehran wall clock at `now`. */
export function tehranSecondsOfDay(now: Date): number {
  let h = 0;
  let m = 0;
  let s = 0;
  for (const part of tehranClock.formatToParts(now)) {
    if (part.type === "hour") h = Number(part.value);
    else if (part.type === "minute") m = Number(part.value);
    else if (part.type === "second") s = Number(part.value);
  }
  return (h * 3600 + m * 60 + s) % SECONDS_PER_DAY;
}

/**
 * Start inclusive, end exclusive. `end < start` crosses midnight. Both null,
 * either malformed, or `start == end` → no restriction (backend OQ-3 is open;
 * treating equal bounds as "all day" never hides an item the server sent).
 */
export function isWithinDailyWindow(
  now: Date,
  start: string | null | undefined,
  end: string | null | undefined
): boolean {
  if (!start || !end) return true;
  const from = parseTimeOfDay(start);
  const to = parseTimeOfDay(end);
  if (from === null || to === null || from === to) return true;
  const t = tehranSecondsOfDay(now);
  return from < to ? t >= from && t < to : t >= from || t < to;
}

export function isExpired(
  now: Date,
  expiresAt: string | null | undefined
): boolean {
  if (!expiresAt) return false;
  const at = Date.parse(expiresAt);
  return Number.isFinite(at) && now.getTime() >= at;
}

export function isAnnouncementActive(
  announcement: Pick<
    Announcement,
    "daily_start_time" | "daily_end_time" | "expires_at"
  >,
  now: Date
): boolean {
  return (
    !isExpired(now, announcement.expires_at) &&
    isWithinDailyWindow(
      now,
      announcement.daily_start_time,
      announcement.daily_end_time
    )
  );
}

/** True when any item can change visibility with time alone. */
export function hasTimeBounds(
  items: readonly Pick<
    Announcement,
    "daily_start_time" | "daily_end_time" | "expires_at"
  >[]
): boolean {
  return items.some(
    (item) =>
      Boolean(item.expires_at) ||
      Boolean(item.daily_start_time && item.daily_end_time)
  );
}
