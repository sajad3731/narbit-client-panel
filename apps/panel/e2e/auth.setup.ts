import { test as setup, expect } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { hasE2eCredentials } from "./utils/constants";
import { loginWithCredentials } from "./utils/helpers";

const authFile = path.join(__dirname, ".auth", "user.json");

/**
 * Real phone/password login → Playwright storageState for all auth projects.
 */
setup("login with E2E_PHONE / E2E_PASSWORD", async ({ page }) => {
  setup.skip(
    !hasE2eCredentials(),
    "Set E2E_PHONE and E2E_PASSWORD in apps/panel/.env.e2e"
  );

  fs.mkdirSync(path.dirname(authFile), { recursive: true });
  await loginWithCredentials(page);
  await expect(page).not.toHaveURL(/\/signin\/?$/);
  await page.context().storageState({ path: authFile });
});
