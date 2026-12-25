import { rialToIrt } from "@narbit/utils";
import type { otcListQuotesForBaseResponseSuccess } from "../generated/hooks/otc/otc";
import type {
  ListQuotesForBaseOutputDTOV1,
  OTCQuoteForBaseOutputDTOV1,
} from "../generated/model";
import {
  isRialCurrency,
  remapIrrCurrencyToIrt,
} from "../_common/remap-irr-currency";

export type OtcQuoteForBaseNormalized = OTCQuoteForBaseOutputDTOV1;

export type ListQuotesForBaseNormalized = ListQuotesForBaseOutputDTOV1;

export interface OtcListQuotesForBaseResponseNormalized extends Omit<
  otcListQuotesForBaseResponseSuccess,
  "data"
> {
  data: ListQuotesForBaseNormalized;
}

/**
 * When the quote currency is IRR, the order-value bounds and the
 * `quote_amount_tick_size` are denominated in Rial — convert them to Toman
 * and remap the currency meta. Non-IRR quotes pass through untouched.
 * The `base_amount_tick_size` is in the base currency and stays as-is.
 */
export function normalizeOtcQuoteForBase(
  quote: OTCQuoteForBaseOutputDTOV1
): OtcQuoteForBaseNormalized {
  if (!isRialCurrency(quote.quote_currency.code)) return quote;
  return {
    ...quote,
    quote_currency: remapIrrCurrencyToIrt(quote.quote_currency),
    min_order_value: rialToIrt(quote.min_order_value),
    max_order_value: rialToIrt(quote.max_order_value),
    quote_amount_tick_size: rialToIrt(quote.quote_amount_tick_size),
  };
}

export function normalizeListQuotesForBase(
  payload: ListQuotesForBaseOutputDTOV1
): ListQuotesForBaseNormalized {
  return {
    ...payload,
    quotes: payload.quotes.map(normalizeOtcQuoteForBase),
  };
}

export function normalizeOtcListQuotesForBaseResponse(
  response: otcListQuotesForBaseResponseSuccess
): OtcListQuotesForBaseResponseNormalized {
  return {
    ...response,
    data: normalizeListQuotesForBase(response.data),
  };
}
