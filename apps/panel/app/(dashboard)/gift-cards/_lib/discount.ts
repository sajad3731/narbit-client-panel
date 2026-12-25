import type { GiftCardDiscountTargetType } from "@narbit/data/gift-card";
import { decimalize } from "@narbit/utils";
import { formatRatePercent } from "./format";

/** Green that stays readable as small text on both themes (4.5:1 and up). */
export const DISCOUNT_TEXT_CLASS = "text-[#15803d] dark:text-[#4ade80]";

export interface DiscountTerms {
  rate?: string | null;
  /** What the rate is taken from: the whole order or only its fee. */
  target?: GiftCardDiscountTargetType | null;
}

export function hasDiscountAmount(amountUsdt: string | null | undefined) {
  return decimalize(amountUsdt ?? "0").gt(0);
}

/** Price-row label: "تخفیف (10٪)", or "تخفیف هزینه صدور (10٪)" for a fee-only code. */
export function discountRowLabel({ rate, target }: DiscountTerms): string {
  const name = target === "FEE" ? "تخفیف هزینه صدور" : "تخفیف";
  return rate ? `${name} (${formatRatePercent(rate)}٪)` : name;
}

/** What an applied code does, in one line: "10٪ تخفیف روی کل سفارش". */
export function discountTermsText({ rate, target }: DiscountTerms): string {
  const scope = target === "FEE" ? "روی هزینه صدور" : "روی کل سفارش";
  return rate ? `${formatRatePercent(rate)}٪ تخفیف ${scope}` : `تخفیف ${scope}`;
}
