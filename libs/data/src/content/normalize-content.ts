import {
  decimalize,
  limitByPrecision,
  rialToIrt,
  rialToIrtFloor,
  type Irt,
} from "@narbit/utils";
import type { contentGetCoinMarketSummaryResponseSuccess } from "../generated/hooks/content/content";
import type { CoinMarketSummaryPublicOutputDTOV1 } from "../generated/model";

export interface CoinMarketSummaryNormalized extends Omit<
  CoinMarketSummaryPublicOutputDTOV1,
  "price_in_irr"
> {
  /** Price in Toman (Rial ÷ 10). Whole Toman, except sub-10-rial prices keep the currency precision. */
  price_in_irt: Irt;
}

export interface ContentGetCoinMarketSummaryResponseNormalized extends Omit<
  contentGetCoinMarketSummaryResponseSuccess,
  "data"
> {
  data: CoinMarketSummaryNormalized;
}

export function normalizeCoinMarketSummary(
  summary: CoinMarketSummaryPublicOutputDTOV1
): CoinMarketSummaryNormalized {
  const { price_in_irr, price_in_usdt, sparkline, ...rest } = summary;
  const { precision } = summary.currency;

  return {
    ...rest,
    // Backend sends newest-first; charts expect oldest-first.
    sparkline: [...sparkline].reverse(),
    price_in_usdt: limitByPrecision(price_in_usdt, precision),
    price_in_irt: decimalize(price_in_irr).greaterThan(10)
      ? rialToIrtFloor(price_in_irr)
      : (limitByPrecision(rialToIrt(price_in_irr), precision) as Irt),
  };
}

export function normalizeContentGetCoinMarketSummaryResponse(
  response: contentGetCoinMarketSummaryResponseSuccess
): ContentGetCoinMarketSummaryResponseNormalized {
  return {
    ...response,
    data: normalizeCoinMarketSummary(response.data),
  };
}
