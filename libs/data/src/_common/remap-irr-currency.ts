import type { CurrencyMeta } from "../generated/model";

const RIAL_CURRENCY_CODE = "IRR";
const TMN_CURRENCY_CODE = "TMN";

export function isRialCurrency(code: string): boolean {
  return code === RIAL_CURRENCY_CODE;
}

/**
 * Remaps an IRR currency meta to its TMN (Toman) equivalent:
 * code IRR → TMN, "Rial" → "Toman" in english_name, "ریال" → "تومان" in persian_name.
 * Returns the input unchanged for non-IRR currencies.
 */
export function remapIrrCurrencyToIrt<T extends CurrencyMeta>(currency: T): T {
  if (!isRialCurrency(currency.code)) return currency;
  const englishName = currency.english_name.includes("Rial")
    ? currency.english_name.replace(/Rial/g, "Toman")
    : "Iranian Toman";
  const persianName = currency.persian_name.includes("ریال")
    ? currency.persian_name.replace(/ریال/g, "تومان")
    : "تومان";
  return {
    ...currency,
    code: TMN_CURRENCY_CODE,
    english_name: englishName,
    persian_name: persianName,
  };
}
