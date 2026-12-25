/**
 * ACTION-type error registry.
 *
 * `display_type: ACTION` errors are meant to trigger a client-side action (open a
 * KYC upsell, route to bank-account verification, etc.) rather than a toast or a
 * static alert. The dispatcher (`useApiFormError`) keys handlers off the error
 * `code`, so new flows wire their handlers via `useApiFormError({ actions })`
 * — or here, centrally — without touching the dispatcher.
 *
 * Codes carrying `display_type: ACTION` per docs/API_ERRORS.md §0.
 */
import type { ApiErrorDetail } from "@narbit/data";

export type ApiErrorAction = (detail: ApiErrorDetail) => void;

/** Backend codes whose `display_type` is `ACTION`. */
export const ACTION_CODES = [
  "FIAT_WITHDRAW_DISABLED_FOR_KYC",
  "BANK_ACCOUNT_INACTIVE",
  "BANK_ACCOUNT_NOT_VERIFIED",
  "BANK_ACCOUNT_ALREADY_EXISTS",
  "NATIONAL_CODE_ALREADY_EXISTS",
  "INVALID_KYC_TYPE_BASIC",
  "USER_PHONE_NUMBER_ALREADY_EXISTS",
] as const;

export type ApiErrorActionCode = (typeof ACTION_CODES)[number];

export type ApiErrorActionRegistry = Partial<Record<string, ApiErrorAction>>;

/**
 * Central, app-wide ACTION handlers. Intentionally empty for now: each flow
 * attaches its handler via `useApiFormError({ actions })`. When a code has no
 * registry entry, `useApiFormError` falls back to a form-level ALERT so the user
 * still gets feedback (and leaves a `// TODO: handle action error` marker).
 *
 * To wire one centrally, add an entry here, e.g.:
 *   FIAT_WITHDRAW_DISABLED_FOR_KYC: () => openKycUpsellModal(),
 */
export const defaultActionRegistry: ApiErrorActionRegistry = {
  // TODO: handle action error — wire FIAT_WITHDRAW_DISABLED_FOR_KYC,
  // BANK_ACCOUNT_INACTIVE, BANK_ACCOUNT_NOT_VERIFIED, BANK_ACCOUNT_ALREADY_EXISTS,
  // NATIONAL_CODE_ALREADY_EXISTS, INVALID_KYC_TYPE_BASIC,
  // USER_PHONE_NUMBER_ALREADY_EXISTS as the corresponding flows are built.
};
