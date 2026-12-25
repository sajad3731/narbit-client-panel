import { test, expect } from "@playwright/test";
import { PUBLIC_ROUTES } from "../routes";
import { expectPageFullyLoaded } from "../utils/helpers";

test.describe("public pages (guest)", () => {
  for (const route of PUBLIC_ROUTES) {
    test(`${route.name} loads`, async ({ page }) => {
      const response = await page.goto(route.path, {
        waitUntil: "domcontentloaded",
      });
      expect(response?.ok() ?? false).toBeTruthy();
      await expectPageFullyLoaded(page);
      if (route.expectText) {
        await expect(page.getByText(route.expectText).first()).toBeVisible({
          timeout: 15_000,
        });
      }
    });
  }
});
