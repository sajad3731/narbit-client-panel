import Decimal from "decimal.js";
import { CustomDecimal, decimalize } from "../../utils/convert";

describe("decimalize", () => {
  it("should convert a number to Decimal", () => {
    const result = decimalize(42);
    expect(result).toEqual(new CustomDecimal(42));
  });

  it("should convert a string to Decimal", () => {
    const result = decimalize("3.14159");
    expect(result).toEqual(new CustomDecimal("3.14159"));
  });

  it("should convert null to Decimal(0)", () => {
    const result = decimalize(null);
    expect(result).toEqual(new CustomDecimal(0));
  });

  it("should convert undefined to Decimal(0)", () => {
    const result = decimalize(undefined);
    expect(result).toEqual(new CustomDecimal(0));
  });

  it("should handle negative numbers correctly", () => {
    const result = decimalize(-123.45);
    expect(result).toEqual(new CustomDecimal(-123.45));
  });

  it("should handle large numbers correctly", () => {
    const result = decimalize("1e+30");
    expect(result).toEqual(new CustomDecimal("1e+30"));
  });

  it("should handle very small numbers correctly", () => {
    const result = decimalize("0.0000000061");
    expect(result).toEqual(new CustomDecimal("0.0000000061"));
  });

  it("should round down according to the custom rounding setting", () => {
    const value = new Decimal("1.999").toFixed(2); // Example rounding scenario
    const result = decimalize(value);
    expect(result).toEqual(new CustomDecimal("1.99"));
  });

  it("should handle decimal points correctly", () => {
    const number = "1.123456";
    const expectedDecimal = new CustomDecimal(number).toDP(3);
    const result = decimalize(number, 3);
    expect(result).toEqual(expectedDecimal);
  });
});
