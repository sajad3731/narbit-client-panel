import {
  decimalize,
  limitByPrecision,
  mulIrt,
  rialToIrt,
  rialToIrtFloor,
  type Irt,
} from "@narbit/utils";
import type { pricesGetMarketStatsV2ResponseSuccess } from "../generated/hooks/prices/prices";
import type {
  GetMarketStatsOutputDTOV2,
  MarketStatsItemOutputDTOV2,
} from "../generated/model";

export interface MarketStatsItemV2Normalized extends Omit<
  MarketStatsItemOutputDTOV2,
  "price_in_irr"
> {
  price_in_irt: Irt;
  /** 24h base-currency volume valued in Toman (`volume_24h_base` × price). */
  volume_24h_irt: Irt;
}

/**
 * The V2 response split into its two markets. The backend's `irr_items` is
 * exposed as `irt_items`: every Rial amount in it (price, 24h high/low) is
 * converted to Toman here, so callers never see Rial.
 */
export interface GetMarketStatsV2Normalized extends Omit<
  GetMarketStatsOutputDTOV2,
  "usdt_items" | "irr_items"
> {
  usdt_items: MarketStatsItemV2Normalized[];
  irt_items: MarketStatsItemV2Normalized[];
}

export interface PricesGetMarketStatsV2ResponseNormalized extends Omit<
  pricesGetMarketStatsV2ResponseSuccess,
  "data"
> {
  data: GetMarketStatsV2Normalized;
}

export function normalizeMarketStatsItemV2(
  item: MarketStatsItemOutputDTOV2
): MarketStatsItemV2Normalized {
  const { price_in_irr, price_in_usdt, ...rest } = item;
  const { precision } = item.currency;
  const price_in_irt = decimalize(price_in_irr).greaterThan(10)
    ? rialToIrtFloor(price_in_irr)
    : (limitByPrecision(rialToIrt(price_in_irr), precision) as Irt);
  return {
    ...rest,
    price_in_usdt: limitByPrecision(price_in_usdt, precision),
    price_in_irt,
    volume_24h_irt: mulIrt(price_in_irt, item.volume_24h_base),
  };
}

/** An IRR-market item: its 24h high/low are quoted in Rial too. */
function normalizeIrrMarketItemV2(
  item: MarketStatsItemOutputDTOV2
): MarketStatsItemV2Normalized {
  const { high_24h, low_24h } = item;
  return {
    ...normalizeMarketStatsItemV2(item),
    high_24h: high_24h == null ? high_24h : rialToIrt(high_24h),
    low_24h: low_24h == null ? low_24h : rialToIrt(low_24h),
  };
}

export function normalizeMarketStatsV2(
  data: GetMarketStatsOutputDTOV2
): GetMarketStatsV2Normalized {
  const { usdt_items, irr_items, ...rest } = data;
  return {
    ...rest,
    usdt_items: usdt_items.map(normalizeMarketStatsItemV2),
    irt_items: irr_items.map(normalizeIrrMarketItemV2),
  };
}

export function normalizeMarketStatsV2Response(
  response: pricesGetMarketStatsV2ResponseSuccess
): PricesGetMarketStatsV2ResponseNormalized {
  return { ...response, data: normalizeMarketStatsV2(response.data) };
}
