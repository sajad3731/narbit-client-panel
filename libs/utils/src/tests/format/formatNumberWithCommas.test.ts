import { formatNumberWithCommas } from "../../utils";

describe("formatNumberWithCommas", () => {
  it("should format a number without decimals correctly", () => {
    expect(formatNumberWithCommas(1234567)).toBe("1,234,567");
  });

  it("should format a number with decimals correctly", () => {
    expect(formatNumberWithCommas(1234567.89)).toBe("1,234,567.89");
  });

  it("should format a string number without decimals correctly", () => {
    expect(formatNumberWithCommas("1234567")).toBe("1,234,567");
  });

  it("should format a string number with decimals correctly", () => {
    expect(formatNumberWithCommas("1234567.89")).toBe("1,234,567.89");
  });

  it("should handle numbers less than 1000 correctly", () => {
    expect(formatNumberWithCommas(999)).toBe("999");
  });

  it("should handle string numbers less than 1000 correctly", () => {
    expect(formatNumberWithCommas("999")).toBe("999");
  });

  it("should handle numbers with multiple decimal places correctly", () => {
    expect(formatNumberWithCommas(1234.56789)).toBe("1,234.56789");
  });

  it("should handle string numbers with multiple decimal places correctly", () => {
    expect(formatNumberWithCommas("1234.56789")).toBe("1,234.56789");
  });

  it("should handle negative numbers correctly", () => {
    expect(formatNumberWithCommas(-1234567)).toBe("-1,234,567");
  });

  it("should handle negative string numbers correctly", () => {
    expect(formatNumberWithCommas("-1234567")).toBe("-1,234,567");
  });

  it("should handle negative numbers with decimals correctly", () => {
    expect(formatNumberWithCommas(-1234567.89)).toBe("-1,234,567.89");
  });

  it("should handle negative string numbers with decimals correctly", () => {
    expect(formatNumberWithCommas("-1234567.89")).toBe("-1,234,567.89");
  });

  it("should handle large numbers correctly", () => {
    expect(formatNumberWithCommas("1234567890123.456")).toBe(
      "1,234,567,890,123.456"
    );
  });

  it("should handle very small fractional numbers correctly", () => {
    expect(formatNumberWithCommas("0.0000001234567")).toBe("0.0000001234567");
  });
});
