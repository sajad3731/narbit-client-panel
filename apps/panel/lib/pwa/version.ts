/**
 * The build identity of this client bundle.
 *
 * Baked from `NEXT_PUBLIC_APP_VERSION`, which CI sets to `CI_COMMIT_TAG`
 * (see .gitlab-ci.yml `build:panel` and the Dockerfile ARG block). The same
 * value is stamped into `public/sw.js` by `scripts/build-sw.mjs`, so the page
 * and its service worker always agree on what build they are.
 *
 * Two consumers:
 *  - `use-app-update.ts` sends it to `GetStartupConfig?version=…` so the backend
 *    can answer FORCE_UPDATE / OPTIONAL_UPDATE / LATEST_UPDATE.
 *  - Diagnostics (Sentry/PostHog) benefit from a stable release marker.
 */
export const APP_VERSION = (() => {
  const raw =
    process.env.NEXT_PUBLIC_APP_VERSION &&
    typeof process.env.NEXT_PUBLIC_APP_VERSION === "string"
      ? process.env.NEXT_PUBLIC_APP_VERSION
      : "0.1.0";
  // Remove possible "-prod", "-beta", "-dev" suffixes
  const cleaned = raw.replace(/-(prod|beta|dev)/gi, "");
  // Extract and return the x.x.x version part only
  const match = cleaned.match(/\d+\.\d+\.\d+/);
  return match ? match[0] : "0.1.0";
})();

/**
 * Service worker master switch.
 *
 * Off by default — including in `next dev`, where a worker caching
 * `/_next/static` fights HMR. CI turns it on for real images only. Flipping it
 * to anything but "1" makes `use-service-worker.ts` actively unregister every
 * worker and drop every `narbit-*` cache, so a bad worker can be pulled with
 * one env var and one deploy rather than a code change.
 */
export const SW_ENABLED = process.env.NEXT_PUBLIC_ENABLE_SW === "1";

/** Path of the generated worker. Scope is the origin root. */
export const SW_URL = "/sw.js";
