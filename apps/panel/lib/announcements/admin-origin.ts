/**
 * Origin of the admin panel that may frame this app for the announcement
 * preview.
 *
 * `NARBIT_ADMIN_PANEL_ORIGIN` is a server (non-`NEXT_PUBLIC_`) env var. The
 * root layout stamps it onto `<html data-admin-panel-origin>` for the client,
 * and `proxy.ts` puts it in CSP `frame-ancestors`. The layout is prerendered
 * into the static shell, so the attribute takes the value present at BUILD
 * time (the panel Dockerfile passes it to the builder stage); the header is
 * read per request. Unset or malformed → no admin origin: the preview
 * never activates and framing stays same-origin only.
 */

export const ADMIN_PANEL_ORIGIN_ATTRIBUTE = "data-admin-panel-origin";

/** `https://admin.example.com/anything` → `https://admin.example.com`. */
export function toOrigin(value: string | null | undefined): string | null {
  if (!value) return null;
  try {
    const url = new URL(value.trim());
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    return url.origin;
  } catch {
    return null;
  }
}

/**
 * Server only. `NARBIT_ADMIN_PANEL_ORIGIN` may list several origins for
 * `frame-ancestors` (see `lib/security/csp.ts`); the preview's postMessage
 * check trusts one, the first valid entry.
 */
export function resolveAdminPanelOrigin(): string | null {
  const values = (process.env.NARBIT_ADMIN_PANEL_ORIGIN ?? "").split(/[\s,]+/);
  return values.map(toOrigin).find(Boolean) ?? null;
}

/** Client only. */
export function readAdminPanelOrigin(): string | null {
  if (typeof document === "undefined") return null;
  return toOrigin(
    document.documentElement.getAttribute(ADMIN_PANEL_ORIGIN_ATTRIBUTE)
  );
}
