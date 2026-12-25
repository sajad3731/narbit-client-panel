/**
 * Client-side VPN probe — a HEURISTIC, not a verdict.
 *
 * `GET /network/vpn-status` alone misses the most common setup here: VPN
 * clients split-tunnel `.ir` domains, so requests to our API leave from the
 * user's real Iranian IP and the backend sees no VPN at all. The browser's
 * other traffic still exits abroad, so ask Cloudflare's trace endpoint
 * (`/cdn-cgi/trace`, served with `access-control-allow-origin: *`) which
 * country this request appears to come from and treat "exit ≠ IR" as
 * "probably on a VPN".
 *
 * It errs on the side of silence. Any failure — timeout, network error,
 * non-OK response, missing `loc` — resolves to `false`, so a broken probe can
 * never produce a warning.
 */
import { timeoutSignal } from "@/lib/pwa/reachability";

const TRACE_URL = "https://www.cloudflare.com/cdn-cgi/trace";
const TRACE_TIMEOUT_MS = 3000;
const HOME_COUNTRY = "IR";

/** Parse Cloudflare's `key=value` line format into a map. */
function parseTrace(body: string): Map<string, string> {
  const entries = new Map<string, string>();
  for (const line of body.split("\n")) {
    const eq = line.indexOf("=");
    if (eq <= 0) continue;
    entries.set(line.slice(0, eq).trim(), line.slice(eq + 1).trim());
  }
  return entries;
}

/** `true` only when the probe answered and its exit country is not Iran. */
export async function detectVpnExit(): Promise<boolean> {
  // Portfolio demo: visitors come from anywhere, so never warn about a VPN.
  if (process.env.NEXT_PUBLIC_DEMO_MODE === "true") return false;
  try {
    const response = await fetch(TRACE_URL, {
      cache: "no-store",
      signal: timeoutSignal(TRACE_TIMEOUT_MS),
    });
    if (!response.ok) return false;
    const loc = parseTrace(await response.text()).get("loc");
    return loc !== undefined && loc !== "" && loc !== HOME_COUNTRY;
  } catch {
    return false;
  }
}
