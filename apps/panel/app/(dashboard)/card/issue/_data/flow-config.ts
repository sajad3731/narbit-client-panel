/** Issue wizard steps, copy and progress (same shape as withdraw/crypto). */

export type IssueStep = "product" | "terms" | "holder" | "charge";

export const ISSUE_STEPS: readonly IssueStep[] = [
  "product",
  "terms",
  "holder",
  "charge",
];
export const TOTAL_STEPS = ISSUE_STEPS.length;

export const STEP_COPY: Record<
  IssueStep,
  { title: string; description: string }
> = {
  product: {
    title: "انتخاب کارت",
    description: "از هر نوع کارت یکی می‌توانید داشته باشید.",
  },
  terms: {
    title: "شرایط کارت",
    description: "هزینه‌ها و سقف‌های این کارت را مرور کنید.",
  },
  holder: {
    title: "نام روی کارت",
    description: "نام لاتین شما همان‌طور که در درگاه‌های پرداخت وارد می‌کنید.",
  },
  charge: {
    title: "شارژ اولیه",
    description: "می‌توانید همین حالا کارت را شارژ کنید یا بعداً.",
  },
};

export function stepNumber(step: IssueStep): number {
  return ISSUE_STEPS.indexOf(step) + 1;
}

export function getStepProgressPercent(step: IssueStep): number {
  return (stepNumber(step) / TOTAL_STEPS) * 100;
}

export const ISSUE_DRAFT_KEY = "narbit:card-issue-draft";
// v2: drafts now carry a product; v1 drafts are discarded by the scope check.
export const ISSUE_DRAFT_SCOPE = "card-issue-v2";

export interface IssueDraft {
  step: IssueStep;
  productId: string | null;
  acceptedTerms: boolean;
  holderName: string;
  initialTopUpUsd: string;
}

export const EMPTY_ISSUE_DRAFT: IssueDraft = {
  step: "product",
  productId: null,
  acceptedTerms: false,
  holderName: "",
  initialTopUpUsd: "",
};

/** Latin letters + single spaces, 2–26 chars, as embossed on Visa cards. */
export const HOLDER_NAME_PATTERN = /^[A-Z]+(?: [A-Z]+)*$/;
export const HOLDER_NAME_MAX = 26;

export function normalizeHolderName(raw: string): string {
  return raw
    .toUpperCase()
    .replace(/[^A-Z ]/g, "")
    .replace(/\s{2,}/g, " ")
    .slice(0, HOLDER_NAME_MAX)
    .replace(/^\s+/, "");
}

export function holderNameError(name: string): string | null {
  const trimmed = name.trim();
  if (!trimmed) return "نام روی کارت را وارد کنید.";
  if (trimmed.length < 3) return "نام باید حداقل ۳ حرف باشد.";
  if (!trimmed.includes(" "))
    return "نام و نام خانوادگی را با فاصله وارد کنید.";
  if (!HOLDER_NAME_PATTERN.test(trimmed)) return "فقط حروف انگلیسی مجاز است.";
  return null;
}
