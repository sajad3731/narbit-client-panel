/**
 * Compat barrel — prefer domain modules for new code:
 * `use-normalized-ledger`, `use-normalized-otc`, `use-normalized-fiat`,
 * `use-normalized-prices`, `use-normalized-content`, `use-normalized-wallet`, `use-normalized-crypto`,
 * `use-normalized-marketing`, `use-normalized-report`.
 */
export {
  useApiRouterTypeFIATGetFiatDepositDetailNormalized,
  useApiRouterTypeFIATGetFiatWithdrawDetailNormalized,
  useApiRouterTypeFIATSearchFiatDepositsNormalized,
  useApiRouterTypeFIATSearchFiatWithdrawsNormalized,
  useApiRouterTypeFIATGetUserLimitationsNormalized,
  useApiRouterTypeFIATGetKycLimitationConfigsPublicNormalized,
} from "./use-normalized-fiat";
export {
  useLedgerListUserAccountsNormalized,
  useLedgerListAllUserAccountsNormalized,
  useLedgerGetAllocationNormalized,
  useLedgerGetPortfolioHistoryNormalized,
  useLedgerGetUserBalanceNormalized,
} from "./use-normalized-ledger";
export {
  useOtcGetTradeNormalized,
  useOtcListQuotesForBaseNormalized,
  useOtcGetQuoteNormalized,
  useOtcListTradesNormalized,
  useOtcGetLimitOrderParamsNormalized,
} from "./use-normalized-otc";
export {
  usePricesGetMarketStatsV2Normalized,
  usePricesGetBulkCurrencyPricesNormalized,
  usePricesGetCurrencySparklineNormalized,
} from "./use-normalized-prices";
export {
  useApiRouterTypeWALLETGetDepositOptionsNormalized,
  useApiRouterTypeWALLETGetAddressNormalized,
} from "./use-normalized-wallet";
export {
  useApiRouterTypeCRYPTOGetWithdrawOptionsNormalized,
  useApiRouterTypeCRYPTOSearchCryptoWithdrawsNormalized,
  useApiRouterTypeCRYPTOGetWithdrawDetailNormalized,
  useApiRouterTypeCRYPTOSearchCryptoDepositsNormalized,
  useApiRouterTypeCRYPTOGetDepositDetailNormalized,
  useApiRouterTypeCRYPTOCancelWithdrawNormalized,
  useApiRouterTypeCRYPTOConfirmWithdrawNormalized,
} from "./use-normalized-crypto";

export {
  useReportSearchManualTradesNormalized,
  useReportGetManualTradeNormalized,
  useReportGetCampaignNormalized,
  useReportGetReferralTotalBonusNormalized,
} from "./use-normalized-report";
export {
  useApiRouterTypeMARKETINGSearchCampaignsNormalized,
  useApiRouterTypeMARKETINGSearchCampaignBonusNormalized,
  useApiRouterTypeMARKETINGGetCampaignBonusNormalized,
  useApiRouterTypeMARKETINGSearchGiftCodePayoutsNormalized,
} from "./use-normalized-marketing";
export { useContentGetCoinMarketSummaryNormalized } from "./use-normalized-content";
