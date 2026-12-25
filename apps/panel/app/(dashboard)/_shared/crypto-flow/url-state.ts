/**
 * Wizard state in the URL.
 *
 * Deliberately not a `'use client'` module: `page.tsx` is a Server Component
 * and calls `readWizardParams` during the server render, so these exports must
 * be real functions rather than client references. `replaceWizardUrl` guards
 * on `window` for the same reason.
 *
 * Both crypto flows keep `currency`, `chain` and `step` in the query string so
 * a refresh restores the wizard and a link can point at a specific coin and
 * network. Amount, destination address and tag deliberately stay out of the
 * URL — see `session-draft.ts`.
 *
 * Writes go through `history.replaceState`, not `router.replace`:
 *
 * - `router.replace` re-runs the server page and refetches the RSC payload on
 *   every step change, which is a network round trip per tap.
 * - Replace (not push) keeps one history entry for the whole wizard, which is
 *   what `DepositBackGuard` already assumes: browser Back exits to /wallet
 *   rather than walking back through steps. In-flow back is the CTA.
 */

export interface WizardUrlParams {
  currency: string | null;
  chain: string | null;
  step: string | null;
}

/** `network` is the legacy alias for `chain`; `chain` wins when both are set. */
export function readWizardParams(params: {
  currency?: string;
  chain?: string;
  network?: string;
  step?: string;
}): WizardUrlParams {
  return {
    currency: params.currency ?? null,
    chain: params.chain ?? params.network ?? null,
    step: params.step ?? null,
  };
}

/** Client-only. `null` during SSR so callers fall back to server searchParams. */
export function readWizardParamsFromLocation(): WizardUrlParams | null {
  if (typeof window === "undefined") return null;
  const params = new URLSearchParams(window.location.search);
  return readWizardParams({
    currency: params.get("currency") ?? undefined,
    chain: params.get("chain") ?? undefined,
    network: params.get("network") ?? undefined,
    step: params.get("step") ?? undefined,
  });
}

export function buildWizardQuery(next: WizardUrlParams): string {
  const search = new URLSearchParams();
  if (next.currency) search.set("currency", next.currency);
  if (next.chain) search.set("chain", next.chain);
  if (next.step) search.set("step", next.step);
  const query = search.toString();
  return query ? `?${query}` : "";
}

/**
 * Rewrites the query string in place. No-op when nothing changed, so this is
 * safe to call from an effect on every draft change.
 */
export function replaceWizardUrl(next: WizardUrlParams): void {
  if (typeof window === "undefined") return;
  const url = `${window.location.pathname}${buildWizardQuery(next)}`;
  const current = `${window.location.pathname}${window.location.search}`;
  if (url === current) return;
  window.history.replaceState(window.history.state, "", url);
}
