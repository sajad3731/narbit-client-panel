import { vi } from "vitest";
import { timeDifference } from "../../utils";

describe("timeDifference", () => {
  beforeAll(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2024-01-01T00:00:00Z")); // Mocked Date
  });

  afterAll(() => {
    vi.useRealTimers(); // Restore original timers
  });

  test("returns positive seconds for future time", () => {
    const futureTime = "2024-01-01T00:01:00Z"; // 1 minute in future
    expect(timeDifference(futureTime)).toBe(60);
  });

  test("returns negative seconds for past time", () => {
    const pastTime = "2023-12-31T23:59:00Z"; // 1 minute in past
    expect(timeDifference(pastTime)).toBe(-60);
  });

  test("returns zero for current time", () => {
    const currentTime = "2024-01-01T00:00:00Z";
    expect(timeDifference(currentTime)).toBe(0);
  });

  test("handles different time formats correctly", () => {
    const isoTime = "2024-01-01T00:01:00.000Z";
    const utcTime = "Tue, 01 Jan 2024 00:01:00 GMT";

    expect(timeDifference(isoTime)).toBe(60);
    expect(timeDifference(utcTime)).toBe(60);
  });

  test("handles large time differences", () => {
    const farFutureTime = "2025-01-01T00:00:00Z";

    // Correctly calculate expected seconds dynamically
    const expectedSeconds =
      (new Date(farFutureTime).getTime() - new Date().getTime()) / 1000;

    expect(timeDifference(farFutureTime)).toBe(expectedSeconds);
  });
});
