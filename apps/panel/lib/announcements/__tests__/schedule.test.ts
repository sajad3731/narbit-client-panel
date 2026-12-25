import { describe, expect, it } from "vitest";
import {
  isAnnouncementActive,
  isExpired,
  isWithinDailyWindow,
  parseTimeOfDay,
  tehranSecondsOfDay,
} from "../schedule";

/** A Date whose Asia/Tehran wall clock reads `hh:mm` (Tehran = UTC+03:30). */
function tehran(hhmm: string): Date {
  return new Date(`2026-11-02T${hhmm}:00+03:30`);
}

describe("parseTimeOfDay", () => {
  it("parses HH:MM:SS and HH:MM", () => {
    expect(parseTimeOfDay("09:30:15")).toBe(9 * 3600 + 30 * 60 + 15);
    expect(parseTimeOfDay("23:59")).toBe(23 * 3600 + 59 * 60);
  });
  it("rejects malformed values", () => {
    expect(parseTimeOfDay("24:00:00")).toBeNull();
    expect(parseTimeOfDay("9am")).toBeNull();
  });
});

describe("tehranSecondsOfDay", () => {
  it("reads the Asia/Tehran wall clock regardless of the host zone", () => {
    expect(tehranSecondsOfDay(new Date("2026-11-02T20:30:00Z"))).toBe(0);
    expect(tehranSecondsOfDay(tehran("08:15"))).toBe(8 * 3600 + 15 * 60);
  });
});

describe("isWithinDailyWindow", () => {
  it("has no restriction when either bound is missing", () => {
    expect(isWithinDailyWindow(tehran("03:00"), null, null)).toBe(true);
    expect(isWithinDailyWindow(tehran("03:00"), "09:00:00", null)).toBe(true);
  });

  it("same-day window: start inclusive, end exclusive", () => {
    const [start, end] = ["09:00:00", "17:00:00"];
    expect(isWithinDailyWindow(tehran("08:59"), start, end)).toBe(false);
    expect(isWithinDailyWindow(tehran("09:00"), start, end)).toBe(true);
    expect(isWithinDailyWindow(tehran("16:59"), start, end)).toBe(true);
    expect(isWithinDailyWindow(tehran("17:00"), start, end)).toBe(false);
  });

  it("cross-midnight window when end < start", () => {
    const [start, end] = ["22:00:00", "02:00:00"];
    expect(isWithinDailyWindow(tehran("21:59"), start, end)).toBe(false);
    expect(isWithinDailyWindow(tehran("22:00"), start, end)).toBe(true);
    expect(isWithinDailyWindow(tehran("23:59"), start, end)).toBe(true);
    expect(isWithinDailyWindow(tehran("00:00"), start, end)).toBe(true);
    expect(isWithinDailyWindow(tehran("01:59"), start, end)).toBe(true);
    expect(isWithinDailyWindow(tehran("02:00"), start, end)).toBe(false);
    expect(isWithinDailyWindow(tehran("12:00"), start, end)).toBe(false);
  });

  it("equal bounds never hide (backend OQ-3 open)", () => {
    expect(isWithinDailyWindow(tehran("05:00"), "10:00:00", "10:00:00")).toBe(
      true
    );
  });
});

describe("isExpired", () => {
  it("hides once expires_at has passed", () => {
    const at = "2026-11-02T10:00:00Z";
    expect(isExpired(new Date("2026-11-02T09:59:59Z"), at)).toBe(false);
    expect(isExpired(new Date("2026-11-02T10:00:00Z"), at)).toBe(true);
    expect(isExpired(new Date(), null)).toBe(false);
  });
});

describe("isAnnouncementActive", () => {
  it("combines expiry and window", () => {
    const item = {
      daily_start_time: "22:00:00",
      daily_end_time: "02:00:00",
      expires_at: "2026-11-03T00:00:00+03:30",
    };
    expect(isAnnouncementActive(item, tehran("23:00"))).toBe(true);
    expect(isAnnouncementActive(item, tehran("12:00"))).toBe(false);
    expect(
      isAnnouncementActive(item, new Date("2026-11-03T00:30:00+03:30"))
    ).toBe(false);
  });
});
