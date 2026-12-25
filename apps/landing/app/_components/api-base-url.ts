/**
 * Runtime API base URL, resolved on the server.
 *
 * API_URL is a plain (non-NEXT_PUBLIC_) env var, so it is NOT inlined at build
 * time — K8s can set it per environment on the same image without rebuilding.
 *
 * The root layout stamps the result onto <html data-api-base-url>, where
 * `getBaseUrl()` in @narbit/data reads it back. It used to ship as an inline
 * <script> assigning `window.__API_BASE_URL__`, but React cannot execute a
 * script it renders on the client, so every client render pass of the layout
 * (a soft navigation, or Fast Refresh in dev) logged:
 *
 *   Encountered a script tag while rendering React component.
 *
 * An attribute has no such problem, needs no `unsafe-inline` in a CSP, is
 * escaped by React instead of by hand-rolled JSON.stringify, and is readable
 * the moment the HTML parses rather than whenever its script happens to run.
 */
export function resolveApiBaseUrl(): string {
  return (
    process.env.API_URL?.replace(/\/$/, "") ||
    process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ||
    ""
  );
}
