import { resolveApiBaseUrl } from "@/app/_components/api-base-url";
import { toOrigin } from "@/lib/announcements/admin-origin";

/**
 * Nonce-based Content Security Policy, emitted per document request by
 * `proxy.ts`. HttpOnly cookies stop token theft; this is what stops an
 * injected script from running at all and riding the session.
 *
 * `NARBIT_CSP` (runtime env):
 * - `off` (default): no header.
 * - `report`: `Content-Security-Policy-Report-Only` — violations are logged in
 *   the console, nothing is blocked.
 * - `enforce`: `Content-Security-Policy`.
 *
 * Next.js reads the nonce back from the request header and stamps it on its
 * own scripts; `x-nonce` carries it to components such as GTM.
 *
 * Do not use `enforce` yet. Scripts baked into a prerendered static shell
 * (`cacheComponents`) cannot carry a per-request nonce, so a production build
 * blocks its own chunks and inline bootstrap (theme script, Turbopack chunk
 * list). Enforcing needs those routes rendered dynamically, or a hash-based
 * policy built from the shell, plus removing the `eval` a bundle still makes.
 *
 * The CDN edge may add its own policy; browsers enforce both, so a source has
 * to be allowed by each.
 *
 * `frame-ancestors` is the exception to `off`: it is always sent, enforced,
 * on its own header (`frameAncestorsPolicy`), because the admin panel's
 * announcement preview frames this app and only `NARBIT_ADMIN_PANEL_ORIGIN` may
 * do so. It replaces `X-Frame-Options: SAMEORIGIN` (next.config.js) in browsers
 * that support CSP; older ones keep honouring X-Frame-Options.
 */
export type CspMode = "off" | "report" | "enforce";

export function getCspMode(): CspMode {
  const mode = process.env.NARBIT_CSP;
  return mode === "report" || mode === "enforce" ? mode : "off";
}

export function cspHeaderName(mode: Exclude<CspMode, "off">): string {
  return mode === "enforce"
    ? "Content-Security-Policy"
    : "Content-Security-Policy-Report-Only";
}

export function createNonce(): string {
  return btoa(crypto.randomUUID());
}

function originOf(url: string | undefined): string | null {
  if (!url) return null;
  try {
    return new URL(url).origin;
  } catch {
    return null;
  }
}

/**
 * Origins allowed to frame the panel besides itself. The admin panel embeds it
 * for the announcement position picker (`?announcement_preview=1`), so its
 * origin has to be listed here.
 *
 * `NARBIT_ADMIN_PANEL_ORIGIN` (runtime env): one origin, or several separated
 * by spaces or commas. Only https origins (and http on localhost) are taken.
 * Unset → `'self'` only, the same protection `X-Frame-Options: SAMEORIGIN`
 * gave.
 */
export function frameAncestors(): string[] {
  const allowed = (process.env.NARBIT_ADMIN_PANEL_ORIGIN ?? "")
    .split(/[\s,]+/)
    .map((value) => toOrigin(value))
    .filter((origin): origin is string => {
      if (!origin) return false;
      const { protocol, hostname } = new URL(origin);
      return (
        protocol === "https:" ||
        (protocol === "http:" && ["localhost", "127.0.0.1"].includes(hostname))
      );
    });
  return ["'self'", ...new Set(allowed)];
}

/**
 * `frame-ancestors` on its own, sent as an enforcing header on every document
 * whatever `NARBIT_CSP` says: it replaces `X-Frame-Options`, which cannot name
 * another origin, and browsers ignore it in a report-only policy.
 */
export function frameAncestorsPolicy(): string {
  return `frame-ancestors ${frameAncestors().join(" ")}`;
}

export function buildCsp(nonce: string): string {
  const isDev = process.env.NODE_ENV !== "production";
  const posthog = originOf(process.env.NEXT_PUBLIC_POSTHOG_HOST);
  // PostHog serves its lazy-loaded bundles from a sibling `-assets` host.
  const posthogAssets = posthog?.replace("://us.i.", "://us-assets.i.") ?? null;
  const api = originOf(resolveApiBaseUrl());
  // Object storage serving announcement modal images (PNG/JPEG/GIF), e.g.
  // https://assets.example.com on beta. Exactly that
  // origin — never a wildcard over the storage provider.
  const announcementImages = toOrigin(process.env.ANNOUNCEMENT_IMAGE_ORIGIN);

  const directives: Record<string, (string | null | false)[]> = {
    "default-src": ["'self'"],
    "script-src": [
      "'self'",
      `'nonce-${nonce}'`,
      "'strict-dynamic'",
      // Liveness runs TensorFlow on WebAssembly.
      "'wasm-unsafe-eval'",
      // React dev tooling evaluates code; never in production.
      isDev && "'unsafe-eval'",
    ],
    "style-src": ["'self'", "'unsafe-inline'"],
    // NOTE: the pre-existing `https:` already admits every https image host,
    // so `announcementImages` only starts to matter once `https:` is
    // narrowed to an explicit list.
    "img-src": ["'self'", "data:", "blob:", "https:", announcementImages],
    "font-src": ["'self'", "data:"],
    "media-src": ["'self'", "blob:"],
    "worker-src": ["'self'", "blob:"],
    "connect-src": [
      "'self'",
      // Legacy auth mode calls the API origin directly from the browser.
      api,
      posthog,
      posthogAssets,
      "https://*.google-analytics.com",
      "https://*.googletagmanager.com",
      // VPN exit-country probe (`lib/vpn/detect-vpn.ts`).
      "https://www.cloudflare.com",
      isDev && "ws:",
    ],
    "frame-src": [
      "'self'",
      "https://www.googletagmanager.com",
      // Animated banner on the auth pages.
      "https://my.spline.design",
    ],
    "frame-ancestors": frameAncestors(),
    "form-action": ["'self'"],
    "base-uri": ["'self'"],
    "object-src": ["'none'"],
  };

  return Object.entries(directives)
    .map(([name, sources]) =>
      [name, ...new Set(sources.filter(Boolean))].join(" ")
    )
    .join("; ");
}
