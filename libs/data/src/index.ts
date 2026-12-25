/**
 * Data layer and types — legacy root barrel (`@narbit/data`).
 *
 * Prefer explicit subpaths going forward:
 * - `@narbit/data/model`     — pure OpenAPI types
 * - `@narbit/data/common`    — shared runtime helpers (IRR remap, …)
 * - `@narbit/data/fetchers`  — plain fetch functions (RSC-safe)
 * - `@narbit/data/fetchers/<tag>` — single-domain fetchers
 * - `@narbit/data/hooks`     — normalized React Query wrappers only
 * - `@narbit/data/hooks/<tag>` — raw Orval React Query hooks for one domain
 *
 * This root entry remains a compatibility bridge for apps not yet migrated.
 */

// Generated API (hooks include fetchers + query keys + response types)
export * from "./generated/hooks";
export * from "./generated/model";
export type { CurrencyMeta as CurrencyMetaDTO } from "./generated/model";
export type { SearchOTCTradesOutputDTOV1 as OTCTradeListOutputDTOV1 } from "./generated/model";
export type { OtcSearchTradesParams as OtcListTradesParams } from "./generated/model";
export type { ActivationStatusType as NarbitDomainLibModelsTypesAuthTypesActivationStatusType } from "./generated/model";

export {
  customFetch,
  setAccessTokenGetter,
  setOnUnauthorized,
  setRefreshHandler,
  setBaseUrlOverride,
  type CustomFetchOptions,
  type NextFetchCacheOptions,
  type ErrorType,
} from "./custom-fetch";

export {
  isRialCurrency,
  remapIrrCurrencyToIrt,
} from "./_common/remap-irr-currency";

export {
  isApiError,
  getApiErrorDetail,
  getApiErrorStatus,
  getApiErrorMessage,
  resolveDisplayType,
  dispatchApiError,
  type ApiError,
  type ApiErrorDetail,
  type ApiErrorDisplayType,
  type ApiErrorLocale,
  type ApiErrorHandlers,
} from "./api-error";

export {
  normalizePortfolioStats,
  normalizePortfolioStatsResponse,
  type PortfolioStatsNormalized,
  type LedgerGetPortfolioStatsResponseNormalized,
} from "./ledger/normalize-portfolio-stats";
export {
  normalizeAccountWithValuation,
  normalizeAccountAllocationItem,
  type AccountWithValuationNormalized,
  type AccountAllocationItemNormalized,
} from "./ledger/normalize-account";
export {
  normalizeListUserAccounts,
  normalizeListUserAccountsResponse,
  type ListUserAccountsNormalized,
  type LedgerListUserAccountsResponseNormalized,
} from "./ledger/normalize-user-accounts";
export {
  collectUserAccountPages,
  ledgerListAllUserAccounts,
  LIST_USER_ACCOUNTS_PAGE_SIZE,
  type LedgerListAllUserAccountsParams,
} from "./ledger/list-all-user-accounts";
export {
  normalizeGetAllocation,
  normalizeGetAllocationResponse,
  type GetAllocationNormalized,
  type LedgerGetAllocationResponseNormalized,
} from "./ledger/normalize-allocation";
export {
  normalizePortfolioHistoryDataPoint,
  normalizeGetPortfolioHistory,
  normalizeGetPortfolioHistoryResponse,
  type PortfolioHistoryDataPointNormalized,
  type GetPortfolioHistoryNormalized,
  type LedgerGetPortfolioHistoryResponseNormalized,
} from "./ledger/normalize-portfolio-history";

export {
  normalizeFiatDeposit,
  normalizeFiatDepositDetail,
  normalizeFiatDepositDetailResponse,
  normalizeFiatSearchDepositsResponse,
  type FiatDepositNormalized,
  type FiatDepositDetailNormalized,
  type PaginatedFiatDepositsNormalized,
  type FiatGetDepositDetailResponseNormalized,
  type FiatSearchFiatDepositsResponseNormalized,
} from "./fiat/normalize-deposit";
export {
  normalizeFiatWithdraw,
  normalizeFiatWithdrawDetail,
  normalizeFiatWithdrawDetailResponse,
  normalizeFiatSearchWithdrawsResponse,
  type FiatWithdrawNormalized,
  type FiatWithdrawDetailNormalized,
  type PaginatedFiatWithdrawsNormalized,
  type FiatGetWithdrawDetailResponseNormalized,
  type FiatSearchFiatWithdrawsResponseNormalized,
} from "./fiat/normalize-withdraw";
export {
  normalizeUserLimitations,
  normalizeUserLimitationsResponse,
  type UserLimitationsNormalized,
  type FiatGetUserLimitationsResponseNormalized,
} from "./fiat/normalize-limitations";
export {
  serializeCreateManualDepositBody,
  type CreateManualDepositInputIrt,
} from "./fiat/serialize-create-deposit";
export {
  serializeRequestInstantWithdrawBody,
  type RequestInstantWithdrawInputIrt,
} from "./fiat/serialize-request-withdraw";

export {
  normalizeOtcTrade,
  normalizeOtcGetTradeResponse,
  normalizeOtcListTradesResponse,
  type OtcTradeNormalized,
  type OtcTradeListNormalized,
  type OtcGetTradeResponseNormalized,
  type OtcListTradesResponseNormalized,
} from "./otc/normalize-trade";
export {
  normalizeOtcQuoteForBase,
  normalizeListQuotesForBase,
  normalizeOtcListQuotesForBaseResponse,
  type OtcQuoteForBaseNormalized,
  type ListQuotesForBaseNormalized,
  type OtcListQuotesForBaseResponseNormalized,
} from "./otc/normalize-quotes-for-base";
export {
  normalizeOtcQuote,
  normalizeOtcGetQuoteResponse,
  type OtcQuoteNormalized,
  type OtcGetQuoteResponseNormalized,
} from "./otc/normalize-quote";
export {
  normalizeOtcLimitOrderParams,
  normalizeOtcGetLimitOrderParamsResponse,
  toOtcLimitPriceRequest,
  type OtcLimitOrderParamsNormalized,
  type OtcGetLimitOrderParamsResponseNormalized,
} from "./otc/normalize-limit-order-params";

export {
  normalizeGetAccountBalance,
  normalizeGetUserBalanceResponse,
  type GetAccountBalanceNormalized,
  type LedgerGetUserBalanceResponseNormalized,
} from "./ledger/normalize-balance";

export {
  normalizeCoinMarketSummary,
  normalizeContentGetCoinMarketSummaryResponse,
  type CoinMarketSummaryNormalized,
  type ContentGetCoinMarketSummaryResponseNormalized,
} from "./content/normalize-content";
export {
  normalizeMarketStatsItemV2,
  normalizeMarketStatsV2,
  normalizeMarketStatsV2Response,
  type MarketStatsItemV2Normalized,
  type GetMarketStatsV2Normalized,
  type PricesGetMarketStatsV2ResponseNormalized,
} from "./prices/normalize-market-stats";
export {
  normalizeCurrencySparklineResponse,
  type PricesGetCurrencySparklineResponseNormalized,
} from "./prices/normalize-currency-sparkline";
export {
  normalizeCurrencyPriceItem,
  normalizeBulkCurrencyPricesResponse,
  type CurrencyPriceItemNormalized,
  type BulkCurrencyPriceNormalized,
  type PricesGetBulkCurrencyPricesResponseNormalized,
} from "./prices/normalize-currency-prices";

export {
  normalizeActiveKycLimitationConfig,
  normalizeKycPublicLimitationsResponse,
  type ActiveKycLimitationConfigPublicNormalized,
  type KycPublicLimitationsResponseNormalized,
} from "./kyc/normalize-public-limitations";

export {
  normalizeDepositCurrencyOption,
  normalizeDepositOptions,
  normalizeWalletGetDepositOptionsResponse,
  type DepositCurrencyOptionNormalized,
  type DepositNetworkOptionNormalized,
  type DepositOptionsNormalized,
  type WalletGetDepositOptionsResponseNormalized,
} from "./wallet/normalize-deposit-options";
export {
  normalizeAddress,
  normalizeWalletGetAddressResponse,
  type AddressNormalized,
  type WalletGetAddressResponseNormalized,
} from "./wallet/normalize-address";

export {
  normalizeWithdrawCurrencyOption,
  normalizeWithdrawOptions,
  normalizeCryptoGetWithdrawOptionsResponse,
  type WithdrawCurrencyOptionNormalized,
  type WithdrawNetworkOptionNormalized,
  type WithdrawOptionsNormalized,
  type CryptoGetWithdrawOptionsResponseNormalized,
} from "./crypto/normalize-withdraw-options";
export {
  normalizeCryptoWithdraw,
  normalizeCryptoWithdrawDetail,
  normalizeCryptoGetWithdrawDetailResponse,
  normalizeCryptoSearchCryptoWithdrawsResponse,
  normalizeCryptoCancelWithdrawResponse,
  normalizeCryptoConfirmWithdrawResponse,
  type CryptoWithdrawNormalized,
  type CryptoWithdrawDetailNormalized,
  type SearchCryptoWithdrawsNormalized,
  type CryptoGetWithdrawDetailResponseNormalized,
  type CryptoSearchCryptoWithdrawsResponseNormalized,
  type CryptoCancelWithdrawResponseNormalized,
  type CryptoConfirmWithdrawResponseNormalized,
} from "./crypto/normalize-withdraw";
export {
  normalizeCryptoDeposit,
  normalizeCryptoDepositDetail,
  normalizeCryptoSearchCryptoDepositsResponse,
  normalizeCryptoGetDepositDetailResponse,
  type CryptoDepositNormalized,
  type CryptoDepositDetailNormalized,
  type SearchCryptoDepositsNormalized,
  type CryptoSearchCryptoDepositsResponseNormalized,
  type CryptoGetDepositDetailResponseNormalized,
} from "./crypto/normalize-deposit";
export {
  serializeRequestWithdrawBody,
  type RequestWithdrawInput,
} from "./crypto/serialize-request-withdraw";

export {
  normalizeReportSearchManualTrades,
  normalizeReportSearchManualTradesResponse,
  normalizeReportGetManualTradeResponse,
  type ManualTradeNormalized,
  type ReportSearchManualTradesNormalized,
  type ReportSearchManualTradesResponseNormalized,
  type ReportGetManualTradeNormalized,
  type ReportGetManualTradeResponseNormalized,
} from "./report/normalize-report";

export {
  normalizeCampaign,
  normalizeSearchCampaigns,
  normalizeApiRouterTypeMARKETINGSearchCampaignsResponse,
  normalizeReportCampaign,
  normalizeReportGetCampaignResponse,
  type CampaignNormalized,
  type SearchCampaignsNormalized,
  type ApiRouterTypeMARKETINGSearchCampaignsResponseNormalized,
  type ReportCampaignNormalized,
  type ReportGetCampaignResponseNormalized,
} from "./marketing/normalize-campaign";
export {
  normalizeCampaignBonus,
  normalizeSearchCampaignBonus,
  normalizeApiRouterTypeMARKETINGSearchCampaignBonusResponse,
  normalizeApiRouterTypeMARKETINGGetCampaignBonusResponse,
  type CampaignBonusNormalized,
  type SearchCampaignBonusNormalized,
  type ApiRouterTypeMARKETINGSearchCampaignBonusResponseNormalized,
  type ApiRouterTypeMARKETINGGetCampaignBonusResponseNormalized,
} from "./marketing/normalize-campaign-bonus";
export {
  serializeSearchCampaignsParams,
  type SearchCampaignsFilters,
} from "./marketing/serialize-search-campaigns-params";
export {
  serializeSearchCampaignBonusParams,
  type SearchCampaignBonusFilters,
} from "./marketing/serialize-search-campaign-bonus-params";
export {
  normalizeGiftCodePayout,
  normalizeSearchGiftCodePayouts,
  normalizeApiRouterTypeMARKETINGSearchGiftCodePayoutsResponse,
  type GiftCodePayoutNormalized,
  type SearchGiftCodePayoutsNormalized,
  type ApiRouterTypeMARKETINGSearchGiftCodePayoutsResponseNormalized,
} from "./marketing/normalize-gift-code-payout";
export {
  serializeSearchGiftCodePayoutsParams,
  type SearchGiftCodePayoutsFilters,
} from "./marketing/serialize-search-gift-code-payouts-params";

export {
  normalizeReferralTotalBonus,
  normalizeReportGetReferralTotalBonusResponse,
  type ReferralTotalBonusNormalized,
  type ReportGetReferralTotalBonusResponseNormalized,
} from "./referral/normalize-referral-total-bonus";
export {
  serializeSearchReferralsParams,
  type ReferralKycFilter,
  type SearchReferralsFilters,
} from "./referral/serialize-search-referrals-params";
export {
  serializeSearchReferralConfigsParams,
  type SearchReferralConfigsFilters,
} from "./referral/serialize-search-referral-configs-params";

export { useContentGetCoinMarketSummaryNormalized } from "./query-wrappers/use-normalized-content";
export { useLedgerGetPortfolioStatsNormalized } from "./query-wrappers/use-ledger-get-portfolio-stats-normalized";
export {
  useApiRouterTypeFIATGetFiatDepositDetailNormalized,
  useApiRouterTypeFIATGetFiatWithdrawDetailNormalized,
  useApiRouterTypeFIATSearchFiatDepositsNormalized,
  useApiRouterTypeFIATSearchFiatWithdrawsNormalized,
  useApiRouterTypeFIATGetUserLimitationsNormalized,
  useApiRouterTypeFIATGetKycLimitationConfigsPublicNormalized,
  useLedgerListUserAccountsNormalized,
  useLedgerListAllUserAccountsNormalized,
  useLedgerGetAllocationNormalized,
  useLedgerGetPortfolioHistoryNormalized,
  useOtcGetTradeNormalized,
  useOtcListTradesNormalized,
  useOtcListQuotesForBaseNormalized,
  useOtcGetQuoteNormalized,
  useOtcGetLimitOrderParamsNormalized,
  useLedgerGetUserBalanceNormalized,
  usePricesGetMarketStatsV2Normalized,
  usePricesGetBulkCurrencyPricesNormalized,
  usePricesGetCurrencySparklineNormalized,
  useApiRouterTypeWALLETGetDepositOptionsNormalized,
  useApiRouterTypeWALLETGetAddressNormalized,
  useApiRouterTypeCRYPTOGetWithdrawOptionsNormalized,
  useApiRouterTypeCRYPTOSearchCryptoWithdrawsNormalized,
  useApiRouterTypeCRYPTOGetWithdrawDetailNormalized,
  useApiRouterTypeCRYPTOSearchCryptoDepositsNormalized,
  useApiRouterTypeCRYPTOGetDepositDetailNormalized,
  useApiRouterTypeCRYPTOCancelWithdrawNormalized,
  useApiRouterTypeCRYPTOConfirmWithdrawNormalized,
  useReportSearchManualTradesNormalized,
  useReportGetManualTradeNormalized,
  useReportGetCampaignNormalized,
  useReportGetReferralTotalBonusNormalized,
  useApiRouterTypeMARKETINGSearchCampaignsNormalized,
  useApiRouterTypeMARKETINGSearchCampaignBonusNormalized,
  useApiRouterTypeMARKETINGGetCampaignBonusNormalized,
  useApiRouterTypeMARKETINGSearchGiftCodePayoutsNormalized,
} from "./query-wrappers/use-normalized";

export {
  useApiRouterTypeFIATCreateManualDepositSerialized,
  useApiRouterTypeFIATRequestInstantWithdrawSerialized,
  useApiRouterTypeCRYPTORequestWithdrawSerialized,
} from "./query-wrappers/use-serialized";
