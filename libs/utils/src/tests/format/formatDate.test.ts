import { formatDate } from "../../utils";

describe("formatDate", () => {
  test("should format date with default options", () => {
    const date = "2023-07-31T12:34:56Z";
    const formattedDate = formatDate(date);
    expect(formattedDate).toBe("۱۴۰۲/۰۵/۰۹ |  ۱۶:۰۴");
  });

  test("", () => {
    const date = "2025-05-10T08:02:24.768960Z";
    const formattedDate = formatDate(date);
    expect(formattedDate).toBe("۱۴۰۴/۰۲/۲۰ |  ۱۱:۳۲");
  });

  test("should format date with custom options", () => {
    const date = "2023-07-31T12:34:56Z";
    const formatOptions: Intl.DateTimeFormatOptions = {
      year: "numeric",
      month: "long",
      day: "numeric",
    };
    const formattedDate = formatDate(date, formatOptions);
    expect(formattedDate).toBe("۹ مرداد ۱۴۰۲");
  });

  test("should format time with custom options", () => {
    const date = "2023-07-31T12:34:56Z";
    const formatOptions: Intl.DateTimeFormatOptions = {
      hour: "numeric",
      minute: "numeric",
    };
    const formattedTime = formatDate(date, formatOptions, "toLocaleTimeString");
    expect(formattedTime).toBe("۱۶:۰۴");
  });

  test("a", () => {
    const date = "2000-05-11";
    const formatOptions: Intl.DateTimeFormatOptions = {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    };
    const formattedTime = formatDate(date, formatOptions, "toLocaleDateString");
    expect(formattedTime).toBe("۱۳۷۹/۰۲/۲۲");
  });

  test("should handle invalid date input", () => {
    const date = "invalid-date";
    expect(() => formatDate(date)).toThrow();
  });
});
