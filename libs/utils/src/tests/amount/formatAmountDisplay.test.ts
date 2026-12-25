import { describe, expect, it } from "vitest";
import { formatAmountDisplay } from "../../utils/amount";

describe("formatAmountDisplay", () => {
  it("should group integers with fa-IR separators", () => {
    expect(formatAmountDisplay(1234567)).toBe("۱٬۲۳۴٬۵۶۷");
  });

  it("should format decimal values with the Persian decimal mark", () => {
    expect(formatAmountDisplay("1234.5")).toBe("۱٬۲۳۴.۵");
  });

  it("should accept numeric strings", () => {
    expect(formatAmountDisplay("1000")).toBe("۱٬۰۰۰");
  });

  it("should format small numbers without grouping", () => {
    expect(formatAmountDisplay(42)).toBe("۴۲");
  });

  it("should return an empty string for non-finite numbers", () => {
    expect(formatAmountDisplay(Infinity)).toBe("");
    expect(formatAmountDisplay(NaN)).toBe("");
  });

  it("should return an empty string for non-numeric strings", () => {
    expect(formatAmountDisplay("abc")).toBe("");
  });

  it('should treat an empty string as zero (Number("") === 0)', () => {
    expect(formatAmountDisplay("")).toBe("۰");
  });
});
