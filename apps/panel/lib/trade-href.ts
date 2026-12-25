/**
 * Trade deep-link helpers.
 *
 * Markets already use `?base=&quote=`. Wallet / dashboard trade CTAs share the
 * same shape so the trade page can default-select the pair from the URL.
 *
 * Wallet fiat is `TMN`; OTC markets may return `TMN` or `IRR` — treat as one.
 */

/** `?type=` picks the /trade order form. */
export const TRADE_ORDER_TYPE_PARAM = "type";

export type TradeOrderType = "market" | "limit";

/** Anything that is not an explicit `limit` falls back to `market`. */
export function parseTradeOrderType(value?: string | null): TradeOrderType {
  return value?.toLowerCase() === "limit" ? "limit" : "market";
}

export function normalizeTradeCurrencyCode(code: string): string {
  const upper = code.toUpperCase();
  return upper === "TMN" ? "IRR" : upper;
}

/** True when codes refer to the same market currency (TMN ≡ IRR). */
export function sameTradeCurrencyCode(a: string, b: string): boolean {
  return normalizeTradeCurrencyCode(a) === normalizeTradeCurrencyCode(b);
}

/** Stable pair id for remounting trade UI when `?base=&quote=` changes. */
export function tradePairKey(
  base?: string | null,
  quote?: string | null
): string {
  return `${normalizeTradeCurrencyCode(base ?? "")}-${normalizeTradeCurrencyCode(quote ?? "")}`;
}

/**
 * Writes `?base=&quote=&side=&type=` without a server round-trip.
 *
 * `router.replace` re-renders the RSC payload for every market/side switch;
 * these params are only ever read by the trade client island, so the native
 * history API is enough and `useSearchParams` still picks the change up.
 *
 * The state must not carry Next's `__NA` flag: its `replaceState` patch treats
 * such a call as its own and skips the router update, leaving `useSearchParams`
 * stale. Passing `null` lets the patch copy its internal state over itself.
 */
export function replaceTradeSearchParams(
  mutate: (params: URLSearchParams) => void
) {
  if (typeof window === "undefined") return;
  const params = new URLSearchParams(window.location.search);
  mutate(params);
  const qs = params.toString();
  const next = qs
    ? `${window.location.pathname}?${qs}`
    : window.location.pathname;
  if (next === `${window.location.pathname}${window.location.search}`) return;
  window.history.replaceState(null, "", next);
}

export function buildTradeHref(
  base?: string,
  quote?: string,
  type?: TradeOrderType
): string {
  const params = new URLSearchParams();
  if (base) params.set("base", normalizeTradeCurrencyCode(base));
  if (quote) params.set("quote", normalizeTradeCurrencyCode(quote));
  if (type) params.set(TRADE_ORDER_TYPE_PARAM, type);
  const qs = params.toString();
  return qs ? `/trade?${qs}` : "/trade";
}

/**
 * Href for a wallet asset or dashboard market row.
 * - Crypto → `base=<code>&quote=USDT|IRR` (quote from valuation preference)
 * - USDT → `base=USDT&quote=IRR`
 * - TMN/IRR → `quote=IRR` only (base stays trade-page default)
 */
export function buildTradeHrefFromAsset(
  assetCode: string,
  valuationCurrency: "TMN" | "USDT" | "usdt" | "toman" = "USDT",
  type?: TradeOrderType
): string {
  const code = normalizeTradeCurrencyCode(assetCode);

  if (code === "IRR") {
    return buildTradeHref(undefined, "IRR", type);
  }

  const quote =
    code === "USDT"
      ? "IRR"
      : valuationCurrency === "TMN" || valuationCurrency === "toman"
        ? "IRR"
        : "USDT";

  return buildTradeHref(code, quote, type);
}

/** Trade side is mirrored in `?side=` so it survives market switches / reloads. */
export type TradeSide = "buy" | "sell";

export const TRADE_SIDE_PARAM = "side";
export const DEFAULT_TRADE_SIDE: TradeSide = "buy";

/** Anything that is not an explicit `sell` falls back to `buy`. */
export function parseTradeSide(value?: string | string[] | null): TradeSide {
  const raw = Array.isArray(value) ? value[0] : value;
  return raw?.toLowerCase() === "sell" ? "sell" : DEFAULT_TRADE_SIDE;
}
