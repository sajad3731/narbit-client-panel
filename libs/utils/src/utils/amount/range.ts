import type Decimal from "decimal.js";
import { decimalize } from "../convert/number";

/**
 * Checks whether a numeric value falls within an inclusive `[min, max]` range.
 *
 * All three arguments are parsed with {@link decimalize}, so grouped/plain
 * decimal strings and numbers are accepted. When any argument cannot be parsed,
 * the result is `{ ok: false, val: Decimal(0) }`.
 *
 * @param {string} value - The value to test
 * @param {string} min - The inclusive lower bound
 * @param {string} max - The inclusive upper bound
 * @returns {{ ok: boolean; val: Decimal }} `ok` is whether value is within range;
 *   `val` is the parsed value as a Decimal
 * @example
 * isInRange('5', '1', '10')   // Returns { ok: true, val: Decimal(5) }
 * isInRange('15', '1', '10')  // Returns { ok: false, val: Decimal(15) }
 * isInRange('1', '1', '10')   // Returns { ok: true, val: Decimal(1) } (inclusive)
 * isInRange('abc', '1', '10') // Returns { ok: false, val: Decimal(0) }
 */
export function isInRange(
  value: string,
  min: string,
  max: string
): { ok: boolean; val: Decimal } {
  try {
    const v = decimalize(value);
    const lo = decimalize(min);
    const hi = decimalize(max);
    if (v.lt(lo) || v.gt(hi)) return { ok: false, val: v };
    return { ok: true, val: v };
  } catch {
    return { ok: false, val: decimalize(0) };
  }
}
