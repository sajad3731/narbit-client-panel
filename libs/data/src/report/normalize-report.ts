import { decimalize, type Irt, rialToIrt } from "@narbit/utils";
import type { reportSearchManualTradesResponseSuccess } from "../generated/hooks";
import type {
  ManualTradeOutputDTOV1,
  SearchManualTradesOutputDTOV1,
} from "../model";
import { isRialCurrency, remapIrrCurrencyToIrt } from "../common";
import { type reportGetManualTradeResponseSuccess } from "../fetchers";

export interface ManualTradeNormalized extends Omit<
  ManualTradeOutputDTOV1,
  "value_in_irr"
> {
  value_in_irt: Irt | null;
}

export interface ReportSearchManualTradesNormalized extends Omit<
  SearchManualTradesOutputDTOV1,
  "items"
> {
  items: ManualTradeNormalized[];
}

export interface ReportSearchManualTradesResponseNormalized extends Omit<
  reportSearchManualTradesResponseSuccess,
  "data"
> {
  data: ReportSearchManualTradesNormalized;
}

export function normalizeReportSearchManualTrades(
  trade: ManualTradeOutputDTOV1
): ManualTradeNormalized {
  const { value_in_irr, ...rest } = trade;
  const value_in_irt = value_in_irr == null ? null : rialToIrt(value_in_irr);

  return {
    ...rest,
    quote_currency_meta: isRialCurrency(trade.quote_currency_meta.code)
      ? remapIrrCurrencyToIrt(trade.quote_currency_meta)
      : trade.quote_currency_meta,
    base_currency_meta: isRialCurrency(trade.base_currency_meta.code)
      ? remapIrrCurrencyToIrt(trade.base_currency_meta)
      : trade.base_currency_meta,
    base_amount: isRialCurrency(trade.base_currency_meta.code)
      ? decimalize(trade.base_amount).dividedBy(10).toFixed()
      : decimalize(trade.base_amount).toFixed(),
    quote_amount: isRialCurrency(trade.quote_currency_meta.code)
      ? decimalize(trade.quote_amount).dividedBy(10).toFixed()
      : decimalize(trade.quote_amount).toFixed(),
    value_in_irt,
  };
}

export function normalizeReportSearchManualTradesResponse(
  response: reportSearchManualTradesResponseSuccess
): ReportSearchManualTradesResponseNormalized {
  return {
    ...response,
    data: {
      ...response.data,
      items: response.data.items.map(normalizeReportSearchManualTrades),
    },
  };
}

export interface ReportGetManualTradeNormalized extends Omit<
  ManualTradeOutputDTOV1,
  "value_in_irr"
> {
  value_in_irt: Irt | null;
}

export interface ReportGetManualTradeResponseNormalized extends Omit<
  reportGetManualTradeResponseSuccess,
  "data"
> {
  data: ReportGetManualTradeNormalized;
}

export function normalizeReportGetManualTradeResponse(
  response: reportGetManualTradeResponseSuccess
): ReportGetManualTradeResponseNormalized {
  return {
    ...response,
    data: normalizeReportSearchManualTrades(response.data),
  };
}
