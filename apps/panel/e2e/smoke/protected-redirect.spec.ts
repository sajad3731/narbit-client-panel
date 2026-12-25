import { test } from "@playwright/test";
import { PROTECTED_ROUTES } from "../routes";
import { expectRedirectToSignin } from "../utils/helpers";

test.describe("protected pages redirect guests to sign-in", () => {
  for (const route of PROTECTED_ROUTES) {
    test(`${route.name} → signin`, async ({ page }) => {
      await page.goto(route.path, {
        waitUntil: "domcontentloaded",
      });
      await expectRedirectToSignin(page);
    });
  }
});
