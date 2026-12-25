import { describe, expect, it } from "vitest";
import { formatIrt, formatRial, parseIrt } from "../../utils/money";

describe("formatIrt", () => {
  it("formats integers with Persian digits by default", () => {
    expect(formatIrt("1000")).toBe("۱٬۰۰۰");
    expect(formatIrt("1234567")).toBe("۱٬۲۳۴٬۵۶۷");
  });

  it("returns fallback for null/undefined/empty", () => {
    expect(formatIrt(null)).toBe("۰");
    expect(formatIrt(undefined)).toBe("۰");
    expect(formatIrt("")).toBe("۰");
  });

  it("honors a custom fallback", () => {
    expect(formatIrt(null, { fallback: "-" })).toBe("-");
  });

  it("supports en-US locale", () => {
    expect(formatIrt("1234567", { locale: "en-US" })).toBe("1,234,567");
  });

  it("shows sign when requested", () => {
    expect(formatIrt("1000", { locale: "en-US", showSign: true })).toBe(
      "+1,000"
    );
    expect(formatIrt("-1000", { locale: "en-US", showSign: true })).toBe(
      "-1,000"
    );
    expect(formatIrt("0", { locale: "en-US", showSign: true })).toBe("0");
  });

  it("honors maximumFractionDigits", () => {
    expect(
      formatIrt("1234.567", { locale: "en-US", maximumFractionDigits: 2 })
    ).toBe("1,234.57");
  });

  it("uses ASCII period for fa-IR fractional digits", () => {
    expect(
      formatIrt("1.26", { maximumFractionDigits: 2, minimumFractionDigits: 2 })
    ).toBe("۱.۲۶");
  });

  it("keeps every digit past float precision", () => {
    expect(
      formatIrt("1.123456789012345678", {
        locale: "en-US",
        maximumFractionDigits: 18,
      })
    ).toBe("1.123456789012345678");
    expect(
      formatIrt("98765432.12345678", {
        locale: "en-US",
        maximumFractionDigits: 8,
      })
    ).toBe("98,765,432.12345678");
  });

  it("formats scientific-notation input exactly", () => {
    expect(
      formatIrt("3.5E-7", { locale: "en-US", maximumFractionDigits: 8 })
    ).toBe("0.00000035");
    expect(formatIrt("0E-18", { locale: "en-US" })).toBe("0");
  });
});

describe("formatRial", () => {
  it("formats raw rial values with locale separators", () => {
    expect(formatRial("12500", { locale: "en-US" })).toBe("12,500");
  });
});

describe("parseIrt", () => {
  it("strips separators and returns decimal string", () => {
    expect(parseIrt("1,234,567")).toBe("1234567");
    expect(parseIrt("1٬234٬567")).toBe("1234567");
  });

  it("converts Persian digits to English", () => {
    expect(parseIrt("۱۲۳۴۵")).toBe("12345");
  });

  it("returns 0 for empty/invalid input", () => {
    expect(parseIrt("")).toBe("0");
    expect(parseIrt(null)).toBe("0");
    expect(parseIrt("abc")).toBe("0");
  });

  it("handles decimal Persian separator", () => {
    expect(parseIrt("۱۲۳٫۴۵")).toBe("123.45");
  });
});
