import { CustomDecimal } from "../../utils/convert";
import { parsePositiveAmount } from "../../utils/amount";

describe("parsePositiveAmount", () => {
  it("should parse a plain positive number", () => {
    expect(parsePositiveAmount("123")).toEqual(new CustomDecimal("123"));
  });

  it("should parse grouped numbers", () => {
    expect(parsePositiveAmount("1,234.5")).toEqual(new CustomDecimal("1234.5"));
  });

  it("should parse Persian digits and decimal mark", () => {
    expect(parsePositiveAmount("۱۲۳٫۵")).toEqual(new CustomDecimal("123.5"));
  });

  it("should strip Persian grouping separators", () => {
    expect(parsePositiveAmount("۱٬۲۳۴")).toEqual(new CustomDecimal("1234"));
  });

  it("should return null for blank input", () => {
    expect(parsePositiveAmount("")).toBeNull();
    expect(parsePositiveAmount("   ")).toBeNull();
  });

  it("should return null for an incomplete decimal (trailing dot)", () => {
    expect(parsePositiveAmount("12.")).toBeNull();
  });

  it("should return null for zero", () => {
    expect(parsePositiveAmount("0")).toBeNull();
    expect(parsePositiveAmount("0.00")).toBeNull();
  });

  it("should return null for negative amounts", () => {
    expect(parsePositiveAmount("-5")).toBeNull();
  });

  it("should return null for unparseable input", () => {
    expect(parsePositiveAmount("abc")).toBeNull();
  });
});
