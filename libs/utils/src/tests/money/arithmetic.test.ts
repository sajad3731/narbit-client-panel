import { describe, expect, it } from "vitest";
import {
  addIrt,
  subIrt,
  mulIrt,
  divIrt,
  compareIrt,
  isZeroIrt,
  isNegativeIrt,
  isUnlimitedLimit,
  absIrt,
  negIrt,
  maxIrt,
  minIrt,
  percentOfIrt,
  ratioToPercent,
} from "../../utils/money";

describe("addIrt", () => {
  it("adds without floating-point drift", () => {
    expect(addIrt("0.1", "0.2")).toBe("0.3");
    expect(addIrt("1000", "2500")).toBe("3500");
  });

  it("treats null/undefined as zero", () => {
    expect(addIrt(null, "500")).toBe("500");
    expect(addIrt("500", undefined)).toBe("500");
  });
});

describe("subIrt", () => {
  it("subtracts decimal-safe", () => {
    expect(subIrt("1", "0.7")).toBe("0.3");
    expect(subIrt("5000", "1234")).toBe("3766");
  });
});

describe("mulIrt", () => {
  it("multiplies amount by factor without drift", () => {
    expect(mulIrt("1000", "0.05")).toBe("50");
    expect(mulIrt("1000", 0.0005)).toBe("0.5");
  });
});

describe("divIrt", () => {
  it("divides decimal-safe", () => {
    expect(divIrt("1000", "4")).toBe("250");
  });

  it("throws on division by zero", () => {
    expect(() => divIrt("100", 0)).toThrow(RangeError);
  });
});

describe("compareIrt", () => {
  it("returns -1, 0, 1", () => {
    expect(compareIrt("100", "200")).toBe(-1);
    expect(compareIrt("200", "200")).toBe(0);
    expect(compareIrt("300", "200")).toBe(1);
  });

  it("compares very large values exactly", () => {
    expect(compareIrt("9999999999999999", "9999999999999998")).toBe(1);
  });
});

describe("isZeroIrt / isNegativeIrt", () => {
  it("detects zero", () => {
    expect(isZeroIrt("0")).toBe(true);
    expect(isZeroIrt("0.0")).toBe(true);
    expect(isZeroIrt(null)).toBe(true);
    expect(isZeroIrt("1")).toBe(false);
  });

  it("detects negative (excluding zero)", () => {
    expect(isNegativeIrt("-1")).toBe(true);
    expect(isNegativeIrt("0")).toBe(false);
    expect(isNegativeIrt("1")).toBe(false);
  });
});

describe("isUnlimitedLimit", () => {
  it("treats any strictly negative amount as unlimited", () => {
    expect(isUnlimitedLimit("-10")).toBe(true);
    expect(isUnlimitedLimit("-10.000000000000000000")).toBe(true);
    expect(isUnlimitedLimit("-1")).toBe(true);
    expect(isUnlimitedLimit(-25)).toBe(true);
  });

  it("does not treat zero, positive, or empty values as unlimited", () => {
    expect(isUnlimitedLimit("0")).toBe(false);
    expect(isUnlimitedLimit("1000000000")).toBe(false);
    expect(isUnlimitedLimit(null)).toBe(false);
    expect(isUnlimitedLimit(undefined)).toBe(false);
    expect(isUnlimitedLimit("")).toBe(false);
  });
});

describe("absIrt / negIrt", () => {
  it("returns absolute value", () => {
    expect(absIrt("-123")).toBe("123");
    expect(absIrt("123")).toBe("123");
  });

  it("negates value", () => {
    expect(negIrt("123")).toBe("-123");
    expect(negIrt("-123")).toBe("123");
  });
});

describe("maxIrt / minIrt", () => {
  it("picks larger / smaller", () => {
    expect(maxIrt("100", "200")).toBe("200");
    expect(minIrt("100", "200")).toBe("100");
  });
});

describe("percentOfIrt", () => {
  it("computes a percentage decimal-safe", () => {
    expect(percentOfIrt("1000", 5)).toBe("50");
    expect(percentOfIrt("1000", "0.05")).toBe("0.5");
  });
});

describe("ratioToPercent", () => {
  it("returns part/total * 100 as number", () => {
    expect(ratioToPercent("25", "100")).toBe(25);
    expect(ratioToPercent("1", "4")).toBe(25);
  });

  it("returns 0 when total is zero", () => {
    expect(ratioToPercent("100", "0")).toBe(0);
  });
});
