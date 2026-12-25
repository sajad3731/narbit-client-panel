import { CustomDecimal } from "../../utils/convert";
import { isInRange } from "../../utils/amount";

describe("isInRange", () => {
  it("should return ok for a value inside the range", () => {
    const result = isInRange("5", "1", "10");
    expect(result.ok).toBe(true);
    expect(result.val).toEqual(new CustomDecimal("5"));
  });

  it("should be inclusive of the lower bound", () => {
    const result = isInRange("1", "1", "10");
    expect(result.ok).toBe(true);
    expect(result.val).toEqual(new CustomDecimal("1"));
  });

  it("should be inclusive of the upper bound", () => {
    const result = isInRange("10", "1", "10");
    expect(result.ok).toBe(true);
  });

  it("should reject a value below the range", () => {
    const result = isInRange("0", "1", "10");
    expect(result.ok).toBe(false);
    expect(result.val).toEqual(new CustomDecimal("0"));
  });

  it("should reject a value above the range", () => {
    const result = isInRange("15", "1", "10");
    expect(result.ok).toBe(false);
    expect(result.val).toEqual(new CustomDecimal("15"));
  });

  it("should handle decimal bounds", () => {
    expect(isInRange("0.5", "0.1", "0.9").ok).toBe(true);
    expect(isInRange("0.95", "0.1", "0.9").ok).toBe(false);
  });

  it("should return ok=false with Decimal(0) for unparseable input", () => {
    const result = isInRange("abc", "1", "10");
    expect(result.ok).toBe(false);
    expect(result.val).toEqual(new CustomDecimal("0"));
  });
});
