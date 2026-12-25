import {
  getTickSizeDecimals,
  INPUT_DECIMAL_FALLBACK,
} from "../../utils/amount";

describe("getTickSizeDecimals", () => {
  it("should return 0 for whole-unit tick sizes", () => {
    expect(getTickSizeDecimals("1")).toBe(0);
    expect(getTickSizeDecimals("5")).toBe(0);
    expect(getTickSizeDecimals("100")).toBe(0);
  });

  it("should count fractional digits for sub-unit tick sizes", () => {
    expect(getTickSizeDecimals("0.1")).toBe(1);
    expect(getTickSizeDecimals("0.01")).toBe(2);
    expect(getTickSizeDecimals("0.00001")).toBe(5);
  });

  it("should ignore trailing zeros in the fractional part", () => {
    expect(getTickSizeDecimals("0.0010")).toBe(3);
    expect(getTickSizeDecimals("0.100")).toBe(1);
  });

  it("should trim surrounding whitespace", () => {
    expect(getTickSizeDecimals("  0.01  ")).toBe(2);
  });

  it("should fall back when tick size is missing", () => {
    expect(getTickSizeDecimals()).toBe(INPUT_DECIMAL_FALLBACK);
    expect(getTickSizeDecimals(undefined)).toBe(INPUT_DECIMAL_FALLBACK);
  });

  it("should fall back when tick size is blank", () => {
    expect(getTickSizeDecimals("")).toBe(INPUT_DECIMAL_FALLBACK);
    expect(getTickSizeDecimals("   ")).toBe(INPUT_DECIMAL_FALLBACK);
  });

  it("should fall back for unparseable tick sizes", () => {
    expect(getTickSizeDecimals("abc")).toBe(INPUT_DECIMAL_FALLBACK);
  });

  it("should expose a fallback of 18 decimals", () => {
    expect(INPUT_DECIMAL_FALLBACK).toBe(18);
  });
});
