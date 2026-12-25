import { formatTime } from "../../utils";

describe("formatTime", () => {
  test("should format time correctly when hours are greater than zero", () => {
    expect(formatTime(3661)).toBe("01:01:01");
    expect(formatTime(3600)).toBe("01:00:00");
    expect(formatTime(3601)).toBe("01:00:01");
  });

  test("should format time correctly when hours are zero", () => {
    expect(formatTime(70)).toBe("01:10");
    expect(formatTime(59)).toBe("00:59");
    expect(formatTime(0)).toBe("00:00");
  });

  test("should handle edge cases correctly", () => {
    expect(formatTime(86399)).toBe("23:59:59");
    expect(formatTime(86400)).toBe("24:00:00");
  });
});
