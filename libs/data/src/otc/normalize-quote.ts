import { rialToIrtFloor } from "@narbit/utils";
import type { otcGetQuoteResponseSuccess } from "../generated/hooks/otc/otc";
import type { OTCQuoteOutputDTOV1 } from "../generated/model";
import {
  isRialCurrency,
  remapIrrCurrencyToIrt,
} from "../_common/remap-irr-currency";

export type OtcQuoteNormalized = OTCQuoteOutputDTOV1;

export interface OtcGetQuoteResponseNormalized extends Omit<
  otcGetQuoteResponseSuccess,
  "data"
> {
  data: OtcQuoteNormalized;
}

/**
 * When the quote currency is IRR, `applied_price`, `market_price`,
 * `min_order_value`, and `max_order_value` are denominated in Rial — convert
 * them to integer Toman (decimals truncated) and remap the currency meta.
 * `min_amount` / `max_amount` are in the base currency and stay as-is.
 * Non-IRR quotes pass through untouched.
 */
export function normalizeOtcQuote(
  quote: OTCQuoteOutputDTOV1
): OtcQuoteNormalized {
  if (!isRialCurrency(quote.quote_currency.code)) return quote;
  return {
    ...quote,
    quote_currency: remapIrrCurrencyToIrt(quote.quote_currency),
    applied_price: rialToIrtFloor(quote.applied_price),
    market_price: rialToIrtFloor(quote.market_price),
    min_order_value: rialToIrtFloor(quote.min_order_value),
    max_order_value: rialToIrtFloor(quote.max_order_value),
  };
}

export function normalizeOtcGetQuoteResponse(
  response: otcGetQuoteResponseSuccess
): OtcGetQuoteResponseNormalized {
  return {
    ...response,
    data: normalizeOtcQuote(response.data),
  };
}
