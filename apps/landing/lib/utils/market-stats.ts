import type { CurrencyType, PricesGetMarketStatsV2Params } from "@narbit/data";

/**
 * GET /api/v2/prices/market-stats splits every coin into its USDT and IRR
 * markets. A USDT row in the USDT market is degenerate — price_in_usdt is 1,
 * the 24h change is flat and the volume is 0 — so USDT is read from its IRR
 * market (`irt_items`, already in Toman), which is the number a visitor on a
 * USDT page actually wants.
 */
function isUsdt(code: string): boolean {
  return code?.toUpperCase() === "USDT";
}

/**
 * Params for GET /api/v2/prices/market-stats scoped to a single currency.
 * Shared so the request cannot drift between the callers on the coin page
 * (two server fetches, two client hooks).
 */
export function marketStatsParams(
  code: string,
  page = 1,
  pageSize = 1
): PricesGetMarketStatsV2Params {
  return {
    currency_types: [code as CurrencyType],
    page,
    page_size: pageSize,
  };
}

/** The item for `code` from the market it should be read from (see above). */
export function pickMarketStatsItem<T extends { currency: { code: string } }>(
  data: { usdt_items: T[]; irt_items: T[] } | null | undefined,
  code: string
): T | undefined {
  const list = isUsdt(code) ? data?.irt_items : data?.usdt_items;
  return (
    list?.find(
      (item) => item.currency.code.toUpperCase() === code.toUpperCase()
    ) ?? list?.[0]
  );
}
