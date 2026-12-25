import type { Announcement, AnnouncementRoute } from "./types";

/**
 * Route matching for announcements (`announcement-feature-spec.md` §6).
 *
 * Patterns are matched against `location.pathname` — the query string never
 * takes part — and both sides are normalised (single leading slash, no
 * trailing slash, no repeated slashes) so `/wallet/` matches `/wallet`.
 *
 * - exact:             `/wallet`
 * - param segment:     `/markets/:symbol` (exactly one non-empty segment)
 * - trailing wildcard: `/wallet/*` (one or more segments below `/wallet`)
 *
 * `*` anywhere but the last segment never matches; the backend rejects such
 * patterns, and refusing them here keeps a bad row from matching everything.
 */

export function normalizePath(path: string): string {
  const withoutQuery = path.split(/[?#]/, 1)[0] ?? "";
  const segments = withoutQuery.split("/").filter(Boolean);
  return segments.length ? `/${segments.join("/")}` : "/";
}

function splitSegments(path: string): string[] {
  return normalizePath(path).split("/").filter(Boolean);
}

export function matchPathPattern(pattern: string, pathname: string): boolean {
  if (!pattern.startsWith("/")) return false;
  const patternSegments = splitSegments(pattern);
  const pathSegments = splitSegments(pathname);

  const last = patternSegments.length - 1;
  for (let i = 0; i < patternSegments.length; i++) {
    const segment = patternSegments[i];
    if (segment === "*") {
      // Trailing wildcard: needs at least one segment at this depth.
      return i === last && pathSegments.length > i;
    }
    if (segment.includes("*")) return false;
    const actual = pathSegments[i];
    if (actual === undefined) return false;
    if (segment.startsWith(":")) {
      if (segment.length === 1) return false;
      continue;
    }
    if (segment !== actual) return false;
  }
  return patternSegments.length === pathSegments.length;
}

export type RouteMatch =
  | { matched: false }
  /** `route` is null for `route_scope_type = ALL`. */
  | { matched: true; route: AnnouncementRoute | null };

/** First matching route row, in the order the backend sent (`display_order`). */
export function matchAnnouncementRoute(
  announcement: Pick<Announcement, "route_scope_type" | "routes">,
  pathname: string
): RouteMatch {
  if (announcement.route_scope_type === "ALL") {
    return { matched: true, route: null };
  }
  const route = announcement.routes?.find((row) =>
    matchPathPattern(row.path_pattern, pathname)
  );
  return route ? { matched: true, route } : { matched: false };
}
