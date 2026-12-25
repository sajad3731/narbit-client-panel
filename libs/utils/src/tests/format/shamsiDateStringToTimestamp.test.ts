import { formatDate, shamsiDateStringToTimestamp } from "../../utils";

describe("shamsiDateStringToTimestamp", () => {
  test("converts slash-separated shamsi date to UTC midnight timestamp", () => {
    expect(shamsiDateStringToTimestamp("1405/05/03")).toBe(
      Date.UTC(2026, 6, 25)
    );
  });

  test("converts dash-separated shamsi date to UTC midnight timestamp", () => {
    expect(shamsiDateStringToTimestamp("1405-05-03")).toBe(
      Date.UTC(2026, 6, 25)
    );
  });

  test("matches known gregorian day from formatDate fixtures", () => {
    expect(shamsiDateStringToTimestamp("1404/02/20")).toBe(
      Date.UTC(2025, 4, 10)
    );
  });

  test("result is accepted by formatDate", () => {
    const ts = shamsiDateStringToTimestamp("1405-05-03");
    const formatted = formatDate(ts, {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
    expect(formatted).toBe("۱۴۰۵/۰۵/۰۳");
  });

  test("throws on invalid input", () => {
    expect(() => shamsiDateStringToTimestamp("invalid")).toThrow(
      "Invalid shamsi date string"
    );
    expect(() => shamsiDateStringToTimestamp("1405/13/01")).toThrow(
      "Invalid shamsi date string"
    );
  });
});
