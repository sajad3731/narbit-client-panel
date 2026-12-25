import type { CryptoDepositStepId } from "./types";

export interface StepHeaderKeys {
  titleKey: string;
  descriptionKey: string;
  step: number;
}

export const TOTAL_STEPS = 3;

const STEP_HEADERS: Record<CryptoDepositStepId, StepHeaderKeys> = {
  currency: {
    titleKey: "deposit.crypto.steps.currency.title",
    descriptionKey: "deposit.crypto.steps.currency.description",
    step: 1,
  },
  network: {
    titleKey: "deposit.crypto.steps.network.title",
    descriptionKey: "deposit.crypto.steps.network.description",
    step: 2,
  },
  wallet_address: {
    titleKey: "deposit.crypto.steps.wallet_address.title",
    descriptionKey: "deposit.crypto.steps.wallet_address.description",
    step: 3,
  },
};

export function getStepHeader(step: CryptoDepositStepId): StepHeaderKeys {
  return STEP_HEADERS[step];
}

export function getStepProgressPercent(step: CryptoDepositStepId): number {
  return (getStepHeader(step).step / TOTAL_STEPS) * 100;
}

export const TIP_KEYS = [
  "deposit.crypto.tips.items.networkMatch",
  "deposit.crypto.tips.items.wrongAddress",
  "deposit.crypto.tips.items.externalExchange",
] as const;
