import type { Irt, MoneyInput, Rial } from "./types";
import { MoneyDecimal, toDecimal, toExactString } from "./decimal";

const RIAL_PER_TMN = 10;

export function rialToIrt(value: Rial | MoneyInput | null | undefined): Irt {
  const d = toDecimal(value).div(RIAL_PER_TMN);
  return toExactString(d) as Irt;
}

/**
 * Like {@link rialToIrt}, but truncates any fractional Toman — TMN is
 * displayed as a whole-number currency (`0.9 → 0`, `9999.999 → 9999`).
 * Use for fields that the UI must render as an integer Toman amount
 * (prices / IRR valuation fields).
 */
export function rialToIrtFloor(
  value: Rial | MoneyInput | null | undefined
): Irt {
  const d = toDecimal(value).div(RIAL_PER_TMN).trunc();
  return toExactString(d) as Irt;
}

export function irtToRial(value: Irt | MoneyInput | null | undefined): Rial {
  const d = toDecimal(value).mul(RIAL_PER_TMN);
  return toExactString(d) as Rial;
}

export function toIrt(value: MoneyInput | null | undefined): Irt {
  return toExactString(toDecimal(value)) as Irt;
}

export function toRial(value: MoneyInput | null | undefined): Rial {
  return toExactString(toDecimal(value)) as Rial;
}

/**
 * Canonicalizes a monetary string: optionally caps fractional digits to a
 * currency tick (`precision` like `"0.001"` → 3 dp), always strips trailing
 * zeros (`"1.50000000"` → `"1.5"`).
 *
 * Use for crypto amounts on the normalize/serialize path. IRR price/value
 * fields should use {@link rialToIrtFloor} instead.
 */
export function limitByPrecision(
  value: MoneyInput | null | undefined,
  precisionTick?: string | null
): string {
  let d = toDecimal(value);
  if (precisionTick != null && precisionTick.trim() !== "") {
    const tick = toDecimal(precisionTick);
    const decimals = tick.gte(1) ? 0 : tick.dp();
    d = d.toDecimalPlaces(decimals, MoneyDecimal.ROUND_DOWN);
  }
  return toExactString(d);
}
