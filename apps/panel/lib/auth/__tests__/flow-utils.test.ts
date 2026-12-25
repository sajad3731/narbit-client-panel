import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { resolveOtpExpiryTimestamp } from "../flow-utils";

const NOW = Date.UTC(2026, 10, 11, 8, 0, 0);

describe("resolveOtpExpiryTimestamp", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(NOW);
  });
  afterEach(() => vi.useRealTimers());

  it("treats a number of seconds as a duration from now", () => {
    expect(resolveOtpExpiryTimestamp(120)).toBe(NOW + 120_000);
    expect(resolveOtpExpiryTimestamp("120")).toBe(NOW + 120_000);
  });

  it("reads an offset-less datetime as UTC, not local time", () => {
    const expected = NOW + 120_000;
    expect(resolveOtpExpiryTimestamp("2026-11-11T08:02:00")).toBe(expected);
    expect(resolveOtpExpiryTimestamp("2026-11-11T08:02:00.000000")).toBe(
      expected
    );
    expect(resolveOtpExpiryTimestamp("2026-11-11 08:02:00")).toBe(expected);
  });

  it("keeps an explicit offset", () => {
    const expected = NOW + 120_000;
    expect(resolveOtpExpiryTimestamp("2026-11-11T08:02:00Z")).toBe(expected);
    expect(resolveOtpExpiryTimestamp("2026-11-11T11:32:00+03:30")).toBe(
      expected
    );
  });

  it("falls back when the value is missing or unreadable", () => {
    expect(resolveOtpExpiryTimestamp(null)).toBe(NOW + 120_000);
    expect(resolveOtpExpiryTimestamp("soon")).toBe(NOW + 120_000);
  });
});
