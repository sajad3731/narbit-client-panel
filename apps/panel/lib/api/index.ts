/**
 * Unified API error-handling layer (panel side). Pairs with the shared envelope
 * types/guard/dispatcher in `@narbit/data` and `docs/API_ERRORS.md`.
 */
export {
  createPanelQueryClient,
  SUPPRESS_ERROR_TOAST,
  SUPPRESS_QUERY_ERROR_TOAST,
} from "./query-client";
export {
  createServerQueryClient,
  serverAuthFetchOptions,
  toDehydratedQueryData,
} from "./server-query";
export {
  useApiFormError,
  type ApiFormAlert,
  type UseApiFormErrorOptions,
  type UseApiFormErrorReturn,
} from "./use-api-form-error";
export {
  ACTION_CODES,
  defaultActionRegistry,
  type ApiErrorAction,
  type ApiErrorActionCode,
  type ApiErrorActionRegistry,
} from "./api-error-actions";
export { getGenericApiErrorMessage } from "./generic-message";
export { isAuthRoute } from "./routes";
export { extractApiErrorMessage } from "./error-message";
export { invalidateUserBalances } from "./invalidate-balances";
export { invalidateOtcMarketQuotes } from "./invalidate-otc-quotes";
export { invalidateAfterTrade } from "./invalidate-after-trade";
export { invalidateUserQueriesByPrefix } from "./invalidate-by-prefix";
export { invalidateUserLimitations } from "./invalidate-limitations";
export {
  invalidateCryptoWithdrawHistory,
  invalidateCryptoDepositHistory,
  invalidateFiatWithdrawHistory,
  invalidateFiatDepositHistory,
} from "./invalidate-transfer-history";
