import { rialToIrt, rialToIrtFloor, type Irt } from "@narbit/utils";
import type {
  otcGetTradeResponseSuccess,
  otcSearchTradesResponseSuccess,
} from "../generated/hooks/otc/otc";
import type {
  CurrencyMeta,
  OTCTradeOutputDTOV1,
  SearchOTCTradesOutputDTOV1,
} from "../generated/model";
import {
  isRialCurrency,
  remapIrrCurrencyToIrt,
} from "../_common/remap-irr-currency";

export interface OtcTradeNormalized extends Omit<
  OTCTradeOutputDTOV1,
  "value_in_irr" | "base_currency_meta" | "quote_currency_meta"
> {
  base_currency: CurrencyMeta;
  quote_currency: CurrencyMeta;
  value_in_irt: Irt | null;
}

export interface OtcTradeListNormalized extends Omit<
  SearchOTCTradesOutputDTOV1,
  "items"
> {
  items: OtcTradeNormalized[];
}

export interface OtcGetTradeResponseNormalized extends Omit<
  otcGetTradeResponseSuccess,
  "data"
> {
  data: OtcTradeNormalized;
}

export interface OtcListTradesResponseNormalized extends Omit<
  otcSearchTradesResponseSuccess,
  "data"
> {
  data: OtcTradeListNormalized;
}

/**
 * Normalizes an OTC trade from the API (Rial) to the UI (Toman).
 *
 * When the quote currency is IRR, the Rial-denominated fields depend on the
 * trade side, and each is converted to whole Toman (Rial ÷ 10, fraction
 * truncated — Toman is displayed with `maximumFractionDigits: 0`):
 *
 * - `total_value`, `applied_price` are always in Rial (both sides).
 * - `limit_price` is in Rial too, but converts exactly (no truncation): it is
 *   the price the user typed, on `price_tick_size`, which can be finer than a
 *   whole Toman.
 * - **BUY**  — the user pays Rial, so `input_amount` is Rial. The received
 *   leg (`expected_output_amount`, `output_amount`) is in the base currency
 *   and is left untouched (format using `base_currency.precision`).
 * - **SELL** — the user receives Rial, so `expected_output_amount` and
 *   `output_amount` are Rial. `input_amount` is the base currency amount sold
 *   and is left untouched.
 *
 * API fields `base_currency_meta` / `quote_currency_meta` are exposed as
 * `base_currency` / `quote_currency`. The quote currency meta is remapped
 * IRR → TMN. `value_in_irr` is always Rial when present. Non-IRR quotes only
 * need `value_in_irr` converting.
 */
export function normalizeOtcTrade(
  trade: OTCTradeOutputDTOV1
): OtcTradeNormalized {
  const { value_in_irr, base_currency_meta, quote_currency_meta, ...rest } =
    trade;
  const value_in_irt = value_in_irr == null ? null : rialToIrt(value_in_irr);
  const base_currency = base_currency_meta;

  if (!isRialCurrency(quote_currency_meta.code)) {
    return {
      ...rest,
      base_currency,
      quote_currency: quote_currency_meta,
      value_in_irt,
    };
  }

  const isBuy = trade.side.toUpperCase() === "BUY";
  const isSell = trade.side.toUpperCase() === "SELL";

  return {
    ...rest,
    base_currency,
    quote_currency: remapIrrCurrencyToIrt(quote_currency_meta),
    input_amount: isBuy
      ? rialToIrtFloor(trade.input_amount)
      : trade.input_amount,
    expected_output_amount: isSell
      ? rialToIrtFloor(trade.expected_output_amount)
      : trade.expected_output_amount,
    output_amount:
      isSell && trade.output_amount != null
        ? rialToIrtFloor(trade.output_amount)
        : trade.output_amount,
    applied_price: rialToIrtFloor(trade.applied_price),
    limit_price:
      trade.limit_price != null
        ? rialToIrt(trade.limit_price)
        : trade.limit_price,
    total_value: rialToIrtFloor(trade.total_value),
    value_in_irt,
  };
}

export function normalizeOtcGetTradeResponse(
  response: otcGetTradeResponseSuccess
): OtcGetTradeResponseNormalized {
  return { ...response, data: normalizeOtcTrade(response.data) };
}

export function normalizeOtcListTradesResponse(
  response: otcSearchTradesResponseSuccess
): OtcListTradesResponseNormalized {
  return {
    ...response,
    data: {
      ...response.data,
      items: response.data.items.map(normalizeOtcTrade),
    },
  };
}
