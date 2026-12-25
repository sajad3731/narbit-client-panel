import { usePricesGetCurrencySparklineNormalized } from "@narbit/data/hooks";
import { CurrencyType, SparklineIntervalType } from "@narbit/data/model";
import { sameTradeCurrencyCode } from "@/lib/trade-href";
import { toCurrencyType } from "../otc-helpers";

interface UseTradeChartCandlesArgs {
  /** The traded coin; the candles plot its price. */
  base: string;
  /** The pair's quote (IRR/TMN or USDT); candles are priced in it. */
  quote: string;
  /** Trailing days; 1 is the hourly timeframe. */
  days: number;
  enabled: boolean;
}

/**
 * Candles for the trade chart, priced in the pair's quote currency. Only IRR
 * is sent explicitly; USDT is the API default.
 */
export function useTradeChartCandles({
  base,
  quote,
  days,
  enabled,
}: UseTradeChartCandlesArgs) {
  const hourly = days === 1;
  const isIrrQuote = sameTradeCurrencyCode(quote, "IRR");

  const { data, isLoading, isError } = usePricesGetCurrencySparklineNormalized(
    toCurrencyType(base),
    {
      days,
      interval: hourly
        ? SparklineIntervalType.HOURLY
        : SparklineIntervalType.DAILY,
      ...(isIrrQuote && {
        quote_currency_type: CurrencyType.IRR,
      }),
    },
    { query: { enabled: enabled && Boolean(base && quote) } }
  );

  const sparkline = data?.data;
  return {
    candles: sparkline?.candles,
    candleQuoteCurrency: sparkline?.quote_currency_type,
    currencyMeta: sparkline?.currency_type_meta,
    hourly,
    isLoading,
    isError,
  };
}
