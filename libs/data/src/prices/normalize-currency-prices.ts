import { rialToIrt, type Irt } from "@narbit/utils";
import type { pricesGetBulkCurrencyPricesResponseSuccess } from "../generated/hooks/prices/prices";
import type {
  BulkCurrencyPriceOutputDTOV1,
  CurrencyPriceItemOutputDTOV1,
} from "../generated/model";

export interface CurrencyPriceItemNormalized extends Omit<
  CurrencyPriceItemOutputDTOV1,
  "price_in_irr"
> {
  /** Price in Toman (Rial ÷ 10). */
  price_in_irt: Irt;
}

export interface BulkCurrencyPriceNormalized extends Omit<
  BulkCurrencyPriceOutputDTOV1,
  "items" | "usdt_irr_rate"
> {
  items: CurrencyPriceItemNormalized[];
  /** USDT → Toman rate (Rial ÷ 10). */
  usdt_irt_rate: Irt;
}

export interface PricesGetBulkCurrencyPricesResponseNormalized extends Omit<
  pricesGetBulkCurrencyPricesResponseSuccess,
  "data"
> {
  data: BulkCurrencyPriceNormalized;
}

export function normalizeCurrencyPriceItem(
  item: CurrencyPriceItemOutputDTOV1
): CurrencyPriceItemNormalized {
  const { price_in_irr, ...rest } = item;
  return { ...rest, price_in_irt: rialToIrt(price_in_irr) };
}

export function normalizeBulkCurrencyPricesResponse(
  response: pricesGetBulkCurrencyPricesResponseSuccess
): PricesGetBulkCurrencyPricesResponseNormalized {
  const { items, usdt_irr_rate, ...restData } = response.data;
  return {
    ...response,
    data: {
      ...restData,
      items: items.map(normalizeCurrencyPriceItem),
      usdt_irt_rate: rialToIrt(usdt_irr_rate),
    },
  };
}
