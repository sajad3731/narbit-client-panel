/**
 * Generic API-error fallback message from the `common` fa namespace.
 * Used when the error envelope carries no `message_fa` (network failure, bare
 * framework error, unknown display type). Per-error copy still comes from the
 * envelope, not from here.
 */
import faCommon from "@narbit/i18n/locales/fa/common.json";

export function getGenericApiErrorMessage(): string {
  return faCommon.apiError.generic;
}
