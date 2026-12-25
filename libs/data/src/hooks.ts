/**
 * @narbit/data/hooks — Narbit normalized/serialized React Query wrappers.
 * Client Components / islands only.
 *
 * Raw Orval hooks (no normalization) live on tag subpaths so client graphs
 * do not pull the full 13k-line generated surface:
 *   `@narbit/data/hooks/ledger`, `@narbit/data/hooks/otc`, …
 */

export { useContentGetCoinMarketSummaryNormalized } from "./query-wrappers/use-normalized-content";
export { useLedgerGetPortfolioStatsNormalized } from "./query-wrappers/use-ledger-get-portfolio-stats-normalized";
export {
  useApiRouterTypeFIATGetFiatDepositDetailNormalized,
  useApiRouterTypeFIATGetFiatWithdrawDetailNormalized,
  useApiRouterTypeFIATSearchFiatDepositsNormalized,
  useApiRouterTypeFIATSearchFiatWithdrawsNormalized,
  useApiRouterTypeFIATGetUserLimitationsNormalized,
  useApiRouterTypeFIATGetKycLimitationConfigsPublicNormalized,
} from "./query-wrappers/use-normalized-fiat";
export {
  useLedgerListUserAccountsNormalized,
  useLedgerListAllUserAccountsNormalized,
  useLedgerGetAllocationNormalized,
  useLedgerGetPortfolioHistoryNormalized,
  useLedgerGetUserBalanceNormalized,
} from "./query-wrappers/use-normalized-ledger";
export {
  useOtcGetTradeNormalized,
  useOtcListQuotesForBaseNormalized,
  useOtcGetQuoteNormalized,
  useOtcListTradesNormalized,
  useOtcGetLimitOrderParamsNormalized,
} from "./query-wrappers/use-normalized-otc";
export {
  usePricesGetMarketStatsV2Normalized,
  usePricesGetBulkCurrencyPricesNormalized,
  usePricesGetCurrencySparklineNormalized,
} from "./query-wrappers/use-normalized-prices";
export {
  useApiRouterTypeWALLETGetDepositOptionsNormalized,
  useApiRouterTypeWALLETGetAddressNormalized,
} from "./query-wrappers/use-normalized-wallet";
export {
  useApiRouterTypeCRYPTOGetWithdrawOptionsNormalized,
  useApiRouterTypeCRYPTOSearchCryptoWithdrawsNormalized,
  useApiRouterTypeCRYPTOGetWithdrawDetailNormalized,
  useApiRouterTypeCRYPTOSearchCryptoDepositsNormalized,
  useApiRouterTypeCRYPTOGetDepositDetailNormalized,
  useApiRouterTypeCRYPTOCancelWithdrawNormalized,
  useApiRouterTypeCRYPTOConfirmWithdrawNormalized,
} from "./query-wrappers/use-normalized-crypto";
export {
  useReportSearchManualTradesNormalized,
  useReportGetManualTradeNormalized,
  useReportGetCampaignNormalized,
  useReportGetReferralTotalBonusNormalized,
} from "./query-wrappers/use-normalized-report";
export {
  useApiRouterTypeMARKETINGSearchCampaignsNormalized,
  useApiRouterTypeMARKETINGSearchCampaignBonusNormalized,
  useApiRouterTypeMARKETINGGetCampaignBonusNormalized,
  useApiRouterTypeMARKETINGSearchGiftCodePayoutsNormalized,
} from "./query-wrappers/use-normalized-marketing";
export {
  useApiRouterTypeFIATCreateManualDepositSerialized,
  useApiRouterTypeFIATRequestInstantWithdrawSerialized,
  useApiRouterTypeCRYPTORequestWithdrawSerialized,
} from "./query-wrappers/use-serialized";

// Normalized result types used alongside the wrapper hooks
export type {
  PortfolioStatsNormalized,
  LedgerGetPortfolioStatsResponseNormalized,
} from "./ledger/normalize-portfolio-stats";
export type {
  AccountWithValuationNormalized,
  AccountAllocationItemNormalized,
} from "./ledger/normalize-account";
export type {
  ListUserAccountsNormalized,
  LedgerListUserAccountsResponseNormalized,
} from "./ledger/normalize-user-accounts";
export type {
  GetAllocationNormalized,
  LedgerGetAllocationResponseNormalized,
} from "./ledger/normalize-allocation";
export type {
  PortfolioHistoryDataPointNormalized,
  GetPortfolioHistoryNormalized,
  LedgerGetPortfolioHistoryResponseNormalized,
} from "./ledger/normalize-portfolio-history";
export type {
  GetAccountBalanceNormalized,
  LedgerGetUserBalanceResponseNormalized,
} from "./ledger/normalize-balance";
export type {
  OtcTradeNormalized,
  OtcTradeListNormalized,
  OtcGetTradeResponseNormalized,
  OtcListTradesResponseNormalized,
} from "./otc/normalize-trade";
export type {
  OtcQuoteForBaseNormalized,
  ListQuotesForBaseNormalized,
  OtcListQuotesForBaseResponseNormalized,
} from "./otc/normalize-quotes-for-base";
export type {
  OtcQuoteNormalized,
  OtcGetQuoteResponseNormalized,
} from "./otc/normalize-quote";
export type {
  OtcLimitOrderParamsNormalized,
  OtcGetLimitOrderParamsResponseNormalized,
} from "./otc/normalize-limit-order-params";
export type {
  CoinMarketSummaryNormalized,
  ContentGetCoinMarketSummaryResponseNormalized,
} from "./content/normalize-content";
export type {
  MarketStatsItemV2Normalized,
  GetMarketStatsV2Normalized,
  PricesGetMarketStatsV2ResponseNormalized,
} from "./prices/normalize-market-stats";
export type { PricesGetCurrencySparklineResponseNormalized } from "./prices/normalize-currency-sparkline";
export type {
  CurrencyPriceItemNormalized,
  BulkCurrencyPriceNormalized,
  PricesGetBulkCurrencyPricesResponseNormalized,
} from "./prices/normalize-currency-prices";
export type {
  ActiveKycLimitationConfigPublicNormalized,
  KycPublicLimitationsResponseNormalized,
} from "./kyc/normalize-public-limitations";
export type {
  FiatDepositNormalized,
  FiatDepositDetailNormalized,
  PaginatedFiatDepositsNormalized,
  FiatGetDepositDetailResponseNormalized,
  FiatSearchFiatDepositsResponseNormalized,
} from "./fiat/normalize-deposit";
export type {
  FiatWithdrawNormalized,
  FiatWithdrawDetailNormalized,
  PaginatedFiatWithdrawsNormalized,
  FiatGetWithdrawDetailResponseNormalized,
  FiatSearchFiatWithdrawsResponseNormalized,
} from "./fiat/normalize-withdraw";
export type {
  UserLimitationsNormalized,
  FiatGetUserLimitationsResponseNormalized,
} from "./fiat/normalize-limitations";
export type {
  DepositCurrencyOptionNormalized,
  DepositNetworkOptionNormalized,
  DepositOptionsNormalized,
  WalletGetDepositOptionsResponseNormalized,
} from "./wallet/normalize-deposit-options";
export type {
  AddressNormalized,
  WalletGetAddressResponseNormalized,
} from "./wallet/normalize-address";
export type {
  WithdrawCurrencyOptionNormalized,
  WithdrawNetworkOptionNormalized,
  WithdrawOptionsNormalized,
  CryptoGetWithdrawOptionsResponseNormalized,
} from "./crypto/normalize-withdraw-options";
export type {
  CryptoWithdrawNormalized,
  CryptoWithdrawDetailNormalized,
  SearchCryptoWithdrawsNormalized,
  CryptoGetWithdrawDetailResponseNormalized,
  CryptoSearchCryptoWithdrawsResponseNormalized,
  CryptoCancelWithdrawResponseNormalized,
  CryptoConfirmWithdrawResponseNormalized,
} from "./crypto/normalize-withdraw";
export type {
  CryptoDepositNormalized,
  CryptoDepositDetailNormalized,
  SearchCryptoDepositsNormalized,
  CryptoSearchCryptoDepositsResponseNormalized,
  CryptoGetDepositDetailResponseNormalized,
} from "./crypto/normalize-deposit";
export type { RequestWithdrawInput } from "./crypto/serialize-request-withdraw";
export type {
  ManualTradeNormalized,
  ReportSearchManualTradesNormalized,
  ReportSearchManualTradesResponseNormalized,
  ReportGetManualTradeNormalized,
  ReportGetManualTradeResponseNormalized,
} from "./report/normalize-report";
export type {
  CampaignNormalized,
  SearchCampaignsNormalized,
  ApiRouterTypeMARKETINGSearchCampaignsResponseNormalized,
  ReportCampaignNormalized,
  ReportGetCampaignResponseNormalized,
} from "./marketing/normalize-campaign";
export type {
  CampaignBonusNormalized,
  SearchCampaignBonusNormalized,
  ApiRouterTypeMARKETINGSearchCampaignBonusResponseNormalized,
  ApiRouterTypeMARKETINGGetCampaignBonusResponseNormalized,
} from "./marketing/normalize-campaign-bonus";
export type {
  GiftCodePayoutNormalized,
  SearchGiftCodePayoutsNormalized,
  ApiRouterTypeMARKETINGSearchGiftCodePayoutsResponseNormalized,
} from "./marketing/normalize-gift-code-payout";
export type {
  ReferralTotalBonusNormalized,
  ReportGetReferralTotalBonusResponseNormalized,
} from "./referral/normalize-referral-total-bonus";

// Params serializers — the camelCase filter shape the UI works in
export {
  serializeSearchCampaignsParams,
  type SearchCampaignsFilters,
} from "./marketing/serialize-search-campaigns-params";
export {
  serializeSearchCampaignBonusParams,
  type SearchCampaignBonusFilters,
} from "./marketing/serialize-search-campaign-bonus-params";
export {
  serializeSearchGiftCodePayoutsParams,
  type SearchGiftCodePayoutsFilters,
} from "./marketing/serialize-search-gift-code-payouts-params";
export {
  serializeSearchReferralsParams,
  type ReferralKycFilter,
  type SearchReferralsFilters,
} from "./referral/serialize-search-referrals-params";
export {
  serializeSearchReferralConfigsParams,
  type SearchReferralConfigsFilters,
} from "./referral/serialize-search-referral-configs-params";
