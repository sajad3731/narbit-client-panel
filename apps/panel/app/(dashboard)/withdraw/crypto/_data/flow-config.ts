import type { CryptoWithdrawStepId } from "./types";

export interface StepHeaderKeys {
  titleKey: string;
  descriptionKey: string;
  step: number;
}

/** Wizard progress denominator (excludes ZERO gate). */
export const TOTAL_STEPS = 3;

const STEP_HEADERS: Record<CryptoWithdrawStepId, StepHeaderKeys> = {
  zero: {
    titleKey: "withdraw.crypto.steps.zero.title",
    descriptionKey: "withdraw.crypto.steps.zero.description",
    step: 0,
  },
  currency: {
    titleKey: "withdraw.crypto.steps.currency.title",
    descriptionKey: "withdraw.crypto.steps.currency.description",
    step: 1,
  },
  network: {
    titleKey: "withdraw.crypto.steps.network.title",
    descriptionKey: "withdraw.crypto.steps.network.description",
    step: 2,
  },
  withdraw_detail: {
    titleKey: "withdraw.crypto.steps.withdraw_detail.title",
    descriptionKey: "withdraw.crypto.steps.withdraw_detail.description",
    step: 3,
  },
};

export function getStepHeader(step: CryptoWithdrawStepId): StepHeaderKeys {
  return STEP_HEADERS[step];
}

export function getStepProgressPercent(step: CryptoWithdrawStepId): number {
  const n = getStepHeader(step).step;
  if (n === 0) return 0;
  return (n / TOTAL_STEPS) * 100;
}

export const TIP_KEYS = [
  "withdraw.crypto.tips.items.networkMatch",
  "withdraw.crypto.tips.items.wrongAddress",
  "withdraw.crypto.tips.items.externalExchange",
  "withdraw.crypto.tips.items.timing",
  "withdraw.crypto.tips.items.fee",
] as const;

/**
 * The help modal shows a shorter list than the inline tips, and its third item
 * is worded for deposits *from* an exchange. Kept verbatim as its own key so
 * routing it through i18n does not change the rendered copy.
 */
export const TIPS_MODAL_KEYS = [
  "withdraw.crypto.tips.modalItems.networkMatch",
  "withdraw.crypto.tips.modalItems.wrongAddress",
  "withdraw.crypto.tips.modalItems.externalExchangeFrom",
] as const;
