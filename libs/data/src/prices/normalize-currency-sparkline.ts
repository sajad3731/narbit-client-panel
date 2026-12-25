import { rialToIrtFloor } from "@narbit/utils";
import type { pricesGetCurrencySparklineResponseSuccess } from "../generated/hooks/prices/prices";
import type {
  CandleDataPointDTO,
  CurrencySparklineOutputDTOV1,
} from "../generated/model";

export interface PricesGetCurrencySparklineResponseNormalized extends Omit<
  pricesGetCurrencySparklineResponseSuccess,
  "data"
> {
  data: CurrencySparklineOutputDTOV1;
}

/** IRR-quoted candles arrive in Rial; prices become whole Toman in place. */
function normalizeCandle(candle: CandleDataPointDTO): CandleDataPointDTO {
  return {
    ...candle,
    open: rialToIrtFloor(candle.open),
    high: rialToIrtFloor(candle.high),
    low: rialToIrtFloor(candle.low),
    close: rialToIrtFloor(candle.close),
  };
}

export function normalizeCurrencySparklineResponse(
  response: pricesGetCurrencySparklineResponseSuccess
): PricesGetCurrencySparklineResponseNormalized {
  const { data } = response;
  const isRial = data.quote_currency_type === "IRR";
  return {
    ...response,
    data: {
      ...data,
      // Backend sends newest-first; charts expect oldest-first.
      candles: [...data.candles]
        .reverse()
        .map((candle) => (isRial ? normalizeCandle(candle) : candle)),
    },
  };
}
