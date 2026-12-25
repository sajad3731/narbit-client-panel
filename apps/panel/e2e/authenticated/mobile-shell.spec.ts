import { test, expect } from "@playwright/test";
import { MOBILE_SHELL_ROUTES } from "../routes";
import { hasE2eCredentials } from "../utils/constants";
import { expectPageFullyLoaded } from "../utils/helpers";

/**
 * Mobile shell: native top header + bottom nav (safe-area padding).
 * Runs only on mobile-* Playwright projects.
 */
test.describe("mobile shell (header + bottom nav)", () => {
  test.beforeEach(({ viewport }, testInfo) => {
    test.skip(
      !hasE2eCredentials(),
      "Set E2E_PHONE and E2E_PASSWORD in apps/panel/.env.e2e"
    );
    test.skip(
      !testInfo.project.name.includes("mobile"),
      "mobile viewport projects only"
    );
    test.skip(
      (viewport?.width ?? 1280) >= 1024,
      "requires mobile width (< lg / 1024px)"
    );
  });

  for (const route of MOBILE_SHELL_ROUTES) {
    test(`${route.name} shows bottom nav + safe-area shell`, async ({
      page,
    }) => {
      await page.goto(route.path, {
        waitUntil: "domcontentloaded",
      });
      await expect(page).not.toHaveURL(/\/signin/, { timeout: 20_000 });
      await expectPageFullyLoaded(page);

      const bottomNav = page.getByRole("navigation", { name: "ناوبری اصلی" });
      await expect(bottomNav).toBeVisible({ timeout: 15_000 });

      // Safe-area inset class used for iOS home-indicator clearance.
      await expect(bottomNav).toHaveClass(/safe-area-inset-bottom/);

      // Fixed bar must sit in the layout (not collapsed to 0 height).
      const box = await bottomNav.boundingBox();
      expect(box).toBeTruthy();
      expect(box!.height).toBeGreaterThan(40);
      expect(box!.y + box!.height).toBeGreaterThan(500);

      // Authorized header chrome (menu / logo area) should be present on mobile.
      const header = page.locator("header").first();
      if ((await header.count()) > 0) {
        await expect(header).toBeVisible();
      }
    });
  }
});
