import type { DepositFlowKind } from "./platform-account";

export type ActiveDepositStep = "select" | "info" | "receipt";

export interface StepHeader {
  title: string;
  description: string;
  step: number;
}

export interface FlowStepConfig {
  select: StepHeader;
  info: StepHeader;
  receipt: StepHeader;
  totalSteps: number;
}

const ACCOUNT_TO_ACCOUNT_STEPS: FlowStepConfig = {
  totalSteps: 3,
  select: {
    title: "انتخاب حساب مبدا",
    description: "حسابی که می‌خواهید از آن واریز کنید را انتخاب کنید.",
    step: 1,
  },
  info: {
    title: "واریز به حساب",
    description: "مبلغ مورد نظر خود را به حساب زیر واریز کنید.",
    step: 2,
  },
  receipt: {
    title: "ثبت واریز",
    description: "پس از واریز اطلاعات مربوطه را ثبت کنید.",
    step: 3,
  },
};

const CARD_TO_CARD_STEPS: FlowStepConfig = {
  totalSteps: 2,
  select: {
    title: "انتخاب کارت مبدا",
    description: "کارتی که می‌خواهید از آن واریز کنید را انتخاب کنید.",
    step: 1,
  },
  info: {
    title: "واریز کارت به کارت",
    description: "مبلغ مورد نظر خود را به شماره کارت زیر واریز کنید.",
    step: 2,
  },
  receipt: {
    title: "ثبت واریز",
    description: "پس از واریز اطلاعات مربوطه را ثبت کنید.",
    step: 3,
  },
};

export function getFlowStepConfig(flowKind: DepositFlowKind): FlowStepConfig {
  return flowKind === "card-to-card"
    ? CARD_TO_CARD_STEPS
    : ACCOUNT_TO_ACCOUNT_STEPS;
}

export function getStepHeader(
  flowKind: DepositFlowKind,
  step: ActiveDepositStep,
  isAutoFlow: boolean
): StepHeader {
  const config = getFlowStepConfig(flowKind);
  if (isAutoFlow && step === "info") {
    return {
      ...config.info,
      step: 2,
    };
  }
  return config[step];
}

export function getTotalSteps(
  flowKind: DepositFlowKind,
  isAutoFlow: boolean
): number {
  return isAutoFlow ? 2 : getFlowStepConfig(flowKind).totalSteps;
}
