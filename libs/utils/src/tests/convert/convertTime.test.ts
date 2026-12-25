import { convertTime } from "../../utils";

describe("convertTime", () => {
  test("should convert seconds to hours, minutes, and seconds correctly", () => {
    expect(convertTime(3661)).toEqual({ hours: 1, minutes: 1, seconds: 1 });
    expect(convertTime(0)).toEqual({ hours: 0, minutes: 0, seconds: 0 });
    expect(convertTime(59)).toEqual({ hours: 0, minutes: 0, seconds: 59 });
    expect(convertTime(3600)).toEqual({ hours: 1, minutes: 0, seconds: 0 });
    expect(convertTime(3599)).toEqual({ hours: 0, minutes: 59, seconds: 59 });
  });

  test("should handle large number of seconds correctly", () => {
    expect(convertTime(86400)).toEqual({ hours: 24, minutes: 0, seconds: 0 });
    expect(convertTime(90061)).toEqual({ hours: 25, minutes: 1, seconds: 1 });
  });
});
