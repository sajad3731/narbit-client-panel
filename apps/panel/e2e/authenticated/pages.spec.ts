import { test, expect } from "@playwright/test";
import { PROTECTED_ROUTES } from "../routes";
import { hasE2eCredentials } from "../utils/constants";
import { expectPageFullyLoaded } from "../utils/helpers";

function pathMatches(urlPath: string, routePath: string): boolean {
  const clean = urlPath.replace(/\/$/, "") || "/";
  const target = routePath.replace(/\/$/, "") || "/";
  return clean === target || clean.endsWith(target);
}

test.describe("authenticated page smoke", () => {
  test.beforeEach(() => {
    test.skip(
      !hasE2eCredentials(),
      "Set E2E_PHONE and E2E_PASSWORD in apps/panel/.env.e2e"
    );
  });

  for (const route of PROTECTED_ROUTES) {
    test(`${route.name} fully loads (or allowed redirect)`, async ({
      page,
    }) => {
      const response = await page.goto(route.path, {
        waitUntil: "domcontentloaded",
      });

      expect(response?.status() ?? 0).toBeLessThan(500);
      await expect(page).not.toHaveURL(/\/signin/, { timeout: 20_000 });
      await expectPageFullyLoaded(page);

      if (!route.mayRedirectAway) {
        expect(
          pathMatches(new URL(page.url()).pathname, route.path),
          `expected to stay on ${route.path}, got ${page.url()}`
        ).toBe(true);
      }
      // mayRedirectAway: verification flows may send verified users to
      // /profile/info or dashboard — still must be fully loaded and signed in.
    });
  }
});
