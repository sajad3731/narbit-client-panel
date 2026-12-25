import type { Irt, MoneyInput } from "./types";
import { toDecimal, toExactString } from "./decimal";

type IrtLike = Irt | MoneyInput | null | undefined;

export function addIrt(a: IrtLike, b: IrtLike): Irt {
  return toExactString(toDecimal(a).plus(toDecimal(b))) as Irt;
}

export function subIrt(a: IrtLike, b: IrtLike): Irt {
  return toExactString(toDecimal(a).minus(toDecimal(b))) as Irt;
}

export function mulIrt(a: IrtLike, factor: MoneyInput | null | undefined): Irt {
  return toExactString(toDecimal(a).mul(toDecimal(factor))) as Irt;
}

export function divIrt(
  a: IrtLike,
  divisor: MoneyInput | null | undefined
): Irt {
  const d = toDecimal(divisor);
  if (d.isZero()) {
    throw new RangeError("divIrt: division by zero");
  }
  return toExactString(toDecimal(a).div(d)) as Irt;
}

export function compareIrt(a: IrtLike, b: IrtLike): -1 | 0 | 1 {
  return toDecimal(a).cmp(toDecimal(b)) as -1 | 0 | 1;
}

export function isZeroIrt(value: IrtLike): boolean {
  return toDecimal(value).isZero();
}

export function isNegativeIrt(value: IrtLike): boolean {
  return toDecimal(value).isNegative() && !toDecimal(value).isZero();
}

/**
 * KYC limitation APIs encode an unlimited cap as a strictly negative amount
 * (any negative number, e.g. `"-10"` IRR or `"-1"` IRT after normalize).
 */
export function isUnlimitedLimit(value: IrtLike): boolean {
  return isNegativeIrt(value);
}

export function absIrt(value: IrtLike): Irt {
  return toExactString(toDecimal(value).abs()) as Irt;
}

export function negIrt(value: IrtLike): Irt {
  return toExactString(toDecimal(value).neg()) as Irt;
}

export function maxIrt(a: IrtLike, b: IrtLike): Irt {
  return compareIrt(a, b) >= 0
    ? (toExactString(toDecimal(a)) as Irt)
    : (toExactString(toDecimal(b)) as Irt);
}

export function minIrt(a: IrtLike, b: IrtLike): Irt {
  return compareIrt(a, b) <= 0
    ? (toExactString(toDecimal(a)) as Irt)
    : (toExactString(toDecimal(b)) as Irt);
}

export function percentOfIrt(value: IrtLike, percent: MoneyInput): Irt {
  return toExactString(
    toDecimal(value).mul(toDecimal(percent)).div(100)
  ) as Irt;
}

export function ratioToPercent(part: IrtLike, total: IrtLike): number {
  const totalD = toDecimal(total);
  if (totalD.isZero()) return 0;
  return toDecimal(part).div(totalD).mul(100).toNumber();
}
