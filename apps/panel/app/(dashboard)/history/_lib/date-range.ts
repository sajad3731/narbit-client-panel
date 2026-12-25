import type { TimeRange } from "./search-params";

export interface DateRange {
  from: string;
  to: string;
}

/** `YYYY-MM-DD` in the user's local calendar (not UTC — `toISOString` shifts
 * the date for Tehran users between 00:00 and 03:30). */
function toLocalDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/**
 * Inclusive range ending today. `to` is tomorrow because the API treats it as
 * an exclusive upper bound on a date.
 */
export function getDateRange(
  range: TimeRange,
  now: Date = new Date()
): DateRange {
  const from = new Date(now);
  const to = new Date(now);

  switch (range) {
    case "WEEK":
      from.setDate(from.getDate() - 7);
      break;
    case "MONTH":
      from.setMonth(from.getMonth() - 1);
      break;
    case "MONTH_3":
      from.setMonth(from.getMonth() - 3);
      break;
    case "MONTH_6":
      from.setMonth(from.getMonth() - 6);
      break;
    default: {
      const exhaustive: never = range;
      throw new Error(`Unhandled time range: ${exhaustive}`);
    }
  }
  to.setDate(to.getDate() + 1);

  return { from: toLocalDate(from), to: toLocalDate(to) };
}
