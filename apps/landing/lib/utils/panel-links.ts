/**
 * Builders for links that leave the landing site for the panel app.
 *
 * Centralised because the trade deep link is emitted from eight places and the
 * panel is strict about the query it accepts: `useTradeState` in
 * `apps/panel/app/(dashboard)/trade/trade-client.tsx` reads `base` and `quote`.
 * A misspelling here is silent — the trade page just falls back to its default
 * market — so the shape lives in one place.
 */

const PANEL = process.env.NEXT_PUBLIC_PANEL_URL ?? "";

/** Quote currency the panel pairs a base with when the caller has no opinion. */
export const quoteFor = (base: string) => (base === "USDT" ? "IRR" : "USDT");

/** Panel-relative trade path, e.g. `/trade?base=BTC&quote=USDT`. */
export function tradePath(base?: string, quote?: string): string {
  if (!base) return "/trade";
  return `/trade?base=${base}&quote=${quote ?? quoteFor(base)}`;
}

/** Absolute panel URL for an arbitrary panel path. */
export function panelUrl(path = "/"): string {
  return `${PANEL}${path}`;
}

interface TradeCtaOptions {
  base?: string;
  quote?: string;
  /**
   * Only knowable in a client component (see `useSignedIn`). Server-rendered
   * CTAs leave it unset and always route through signin — that URL is correct
   * either way, because the panel's `GuestGuard` forwards an already-signed-in
   * visitor straight to `?redirect=`. Passing it just skips the extra hop.
   */
  signedIn?: boolean;
}

/** Target for a "start trading" CTA. */
export function panelTradeCta({
  base,
  quote,
  signedIn = false,
}: TradeCtaOptions = {}): string {
  const path = tradePath(base, quote);
  return signedIn
    ? `${PANEL}${path}`
    : `${PANEL}/signin?redirect=${encodeURIComponent(path)}`;
}
