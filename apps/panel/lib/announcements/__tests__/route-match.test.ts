import { describe, expect, it } from "vitest";
import {
  matchAnnouncementRoute,
  matchPathPattern,
  normalizePath,
} from "../route-match";

describe("normalizePath", () => {
  it.each([
    ["/wallet/", "/wallet"],
    ["/wallet", "/wallet"],
    ["//wallet//deposit/", "/wallet/deposit"],
    ["/wallet?tab=1", "/wallet"],
    ["/wallet#top", "/wallet"],
    ["", "/"],
    ["/", "/"],
  ])("%s → %s", (input, expected) => {
    expect(normalizePath(input)).toBe(expected);
  });
});

describe("matchPathPattern", () => {
  it.each([
    // exact
    ["/wallet", "/wallet", true],
    ["/wallet", "/wallet/", true],
    ["/wallet/", "/wallet", true],
    ["/wallet", "/wallet?currency=USDT", true],
    ["/wallet", "/wallets", false],
    ["/wallet", "/wallet/deposit", false],
    ["/", "/", true],
    ["/", "/wallet", false],
    // param segment
    ["/markets/:symbol", "/markets/btc", true],
    ["/markets/:symbol", "/markets/btc/", true],
    ["/markets/:symbol", "/markets", false],
    ["/markets/:symbol", "/markets/btc/chart", false],
    ["/trade/:uuid/details", "/trade/abc/details", true],
    ["/trade/:uuid/details", "/trade/abc/other", false],
    // trailing wildcard: any depth below, not the base itself
    ["/wallet/*", "/wallet/deposit", true],
    ["/wallet/*", "/wallet/deposit/crypto/usdt", true],
    ["/wallet/*", "/wallet", false],
    ["/wallet/*", "/walletx/deposit", false],
    ["/*", "/anything/at/all", true],
    ["/markets/:symbol/*", "/markets/btc/chart/1d", true],
    // malformed
    ["/wallet/*/deposit", "/wallet/x/deposit", false],
    ["/wal*", "/wallet", false],
    ["wallet", "/wallet", false],
    ["/markets/:", "/markets/btc", false],
  ])("%s vs %s → %s", (pattern, path, expected) => {
    expect(matchPathPattern(pattern, path)).toBe(expected);
  });
});

describe("matchAnnouncementRoute", () => {
  it("matches every page for route_scope_type ALL", () => {
    expect(
      matchAnnouncementRoute(
        { route_scope_type: "ALL", routes: [] },
        "/profile/info"
      )
    ).toEqual({ matched: true, route: null });
  });

  it("returns the first matching route row in backend order", () => {
    const routes = [
      {
        path_pattern: "/wallet",
        anchor_key: "a",
        placement_type: "BEFORE" as const,
      },
      {
        path_pattern: "/wallet/*",
        anchor_key: "b",
        placement_type: "AFTER" as const,
      },
      {
        path_pattern: "/wallet/deposit",
        anchor_key: "c",
        placement_type: "AFTER" as const,
      },
    ];
    const result = matchAnnouncementRoute(
      { route_scope_type: "SPECIFIC", routes },
      "/wallet/deposit"
    );
    expect(result).toEqual({ matched: true, route: routes[1] });
  });

  it("does not match SPECIFIC with no matching rows", () => {
    expect(
      matchAnnouncementRoute(
        { route_scope_type: "SPECIFIC", routes: [{ path_pattern: "/wallet" }] },
        "/markets"
      )
    ).toEqual({ matched: false });
  });
});
