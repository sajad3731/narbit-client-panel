import { irtToRial, rialToIrt } from "@narbit/utils";
import type { otcGetLimitOrderParamsResponseSuccess } from "../generated/hooks/otc/otc";
import type { LimitOrderParamsOutputDTOV1 } from "../generated/model";
import { isRialCurrency } from "../_common/remap-irr-currency";

export type OtcLimitOrderParamsNormalized = LimitOrderParamsOutputDTOV1;

export interface OtcGetLimitOrderParamsResponseNormalized extends Omit<
  otcGetLimitOrderParamsResponseSuccess,
  "data"
> {
  data: OtcLimitOrderParamsNormalized;
}

/**
 * The response carries no currency meta, so the market's quote currency comes
 * from the request. When it is IRR, every price and order value is in Rial;
 * they are converted to Toman exactly (no truncation, so the bounds and the
 * tick stay the ones the backend enforces). `base_amount_tick_size` is in the
 * base currency and stays as-is. Non-IRR quotes pass through untouched.
 */
export function normalizeOtcLimitOrderParams(
  params: LimitOrderParamsOutputDTOV1,
  quoteCurrencyCode: string
): OtcLimitOrderParamsNormalized {
  if (!isRialCurrency(quoteCurrencyCode)) return params;
  return {
    ...params,
    current_applied_price: rialToIrt(params.current_applied_price),
    price_tick_size: rialToIrt(params.price_tick_size),
    min_order_value: rialToIrt(params.min_order_value),
    max_order_value: rialToIrt(params.max_order_value),
    min_limit_price:
      params.min_limit_price != null
        ? rialToIrt(params.min_limit_price)
        : params.min_limit_price,
    max_limit_price:
      params.max_limit_price != null
        ? rialToIrt(params.max_limit_price)
        : params.max_limit_price,
  };
}

export function normalizeOtcGetLimitOrderParamsResponse(
  response: otcGetLimitOrderParamsResponseSuccess,
  quoteCurrencyCode: string
): OtcGetLimitOrderParamsResponseNormalized {
  return {
    ...response,
    data: normalizeOtcLimitOrderParams(response.data, quoteCurrencyCode),
  };
}

/**
 * Inverse of the read side for `POST /limit-orders`: the form holds an IRR
 * market's `limit_price` in Toman, the API takes Rial.
 */
export function toOtcLimitPriceRequest(
  limitPrice: string,
  quoteCurrencyCode: string
): string {
  return isRialCurrency(quoteCurrencyCode) ? irtToRial(limitPrice) : limitPrice;
}
