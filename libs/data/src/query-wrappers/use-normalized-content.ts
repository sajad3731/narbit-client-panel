import {
  getContentGetCoinMarketSummaryQueryOptions,
  type ContentGetCoinMarketSummaryQueryError,
} from "../generated/hooks/content/content";
import type {
  ContentGetCoinMarketSummaryParams,
  CurrencyType,
} from "../generated/model";
import {
  normalizeContentGetCoinMarketSummaryResponse,
  type ContentGetCoinMarketSummaryResponseNormalized,
} from "../content/normalize-content";
import { runNormalized } from "./run-normalized";

export function useContentGetCoinMarketSummaryNormalized(
  currencyType: CurrencyType,
  params?: ContentGetCoinMarketSummaryParams,
  options?: {
    query?: Omit<
      NonNullable<
        Parameters<
          typeof getContentGetCoinMarketSummaryQueryOptions<ContentGetCoinMarketSummaryResponseNormalized>
        >[2]
      >["query"],
      "select"
    >;
    request?: RequestInit;
  }
) {
  const queryOptions =
    getContentGetCoinMarketSummaryQueryOptions<ContentGetCoinMarketSummaryResponseNormalized>(
      currencyType,
      params,
      {
        ...options,
        query: {
          ...options?.query,
          select: normalizeContentGetCoinMarketSummaryResponse,
        },
      } as Parameters<
        typeof getContentGetCoinMarketSummaryQueryOptions<ContentGetCoinMarketSummaryResponseNormalized>
      >[2]
    );
  return runNormalized<
    ContentGetCoinMarketSummaryResponseNormalized,
    ContentGetCoinMarketSummaryQueryError
  >(queryOptions);
}
