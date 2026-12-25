import { normalizeAmountInput } from "../../utils/amount";

describe("normalizeAmountInput", () => {
  it("should return an empty string when there are no digits", () => {
    expect(normalizeAmountInput("", 2)).toBe("");
    expect(normalizeAmountInput("abc", 2)).toBe("");
  });

  it("should strip grouping separators", () => {
    expect(normalizeAmountInput("1,234,567", 2)).toBe("1234567");
  });

  it("should convert Persian digits to English", () => {
    expect(normalizeAmountInput("۱۲۳۴۵", 2)).toBe("12345");
  });

  it("should convert the Persian decimal mark to a dot", () => {
    expect(normalizeAmountInput("۱۲۳٫۴۵", 2)).toBe("123.45");
  });

  it("should remove redundant leading zeros", () => {
    expect(normalizeAmountInput("00012", 2)).toBe("12");
  });

  it("should keep a single leading zero before the decimal point", () => {
    expect(normalizeAmountInput("0.5", 2)).toBe("0.5");
    expect(normalizeAmountInput(".5", 2)).toBe("0.5");
  });

  it("should cap the fractional part to maxDecimals", () => {
    expect(normalizeAmountInput("1.23456", 2)).toBe("1.23");
    expect(normalizeAmountInput("1.23456", 4)).toBe("1.2345");
  });

  it("should drop the fractional part when no decimals are allowed", () => {
    expect(normalizeAmountInput("12.5", 0)).toBe("12");
    expect(normalizeAmountInput("12.", 0)).toBe("12");
  });

  it("should preserve a trailing dot while typing when decimals are allowed", () => {
    expect(normalizeAmountInput("12.", 2)).toBe("12.");
    expect(normalizeAmountInput(".", 2)).toBe("0.");
  });

  it("should strip extra characters mixed into the input", () => {
    expect(normalizeAmountInput("1a2b3", 2)).toBe("123");
  });
});
