import Decimal from "decimal.js";

const MoneyDecimal = Decimal.clone({
  precision: 40,
  rounding: Decimal.ROUND_HALF_EVEN,
  toExpNeg: -30,
  toExpPos: 40,
});

const NUMERIC_PATTERN = /^[+-]?(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?$/;

export function toDecimal(value: string | number | null | undefined): Decimal {
  if (value == null || value === "") return new MoneyDecimal(0);
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!NUMERIC_PATTERN.test(trimmed)) {
      return new MoneyDecimal(0);
    }
    return new MoneyDecimal(trimmed);
  }
  if (typeof value === "number" && !Number.isFinite(value)) {
    return new MoneyDecimal(0);
  }
  return new MoneyDecimal(value);
}

export function toExactString(d: Decimal): string {
  return d.toFixed();
}

export { MoneyDecimal };
