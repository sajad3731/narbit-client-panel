import { type Page, expect } from "@playwright/test";
import { hasE2eCredentials } from "./constants";

const LOADING_TEXT = "در حال بارگذاری...";

/**
 * Definition of Done: spinner gone, network settled, body painted.
 */
export async function expectPageFullyLoaded(page: Page): Promise<void> {
  await page.waitForLoadState("domcontentloaded");

  const loading = page.getByText(LOADING_TEXT);
  if ((await loading.count()) > 0) {
    await expect(loading).toBeHidden({ timeout: 30_000 });
  }

  await page.waitForLoadState("load");
  await page
    .waitForLoadState("networkidle", { timeout: 20_000 })
    .catch(() => undefined);

  // Guard against a late remount back into the auth spinner.
  if ((await loading.count()) > 0) {
    await expect(loading).toBeHidden({ timeout: 10_000 });
  }

  await expect(page.locator("body")).toBeVisible({ timeout: 15_000 });
  const text = (await page.locator("body").innerText()).trim();
  expect(text.length).toBeGreaterThan(0);
  expect(text).not.toBe(LOADING_TEXT);
}

/** Current `window.scrollY` (integer pixels). */
export async function getWindowScrollY(page: Page): Promise<number> {
  return page.evaluate(() => Math.round(window.scrollY));
}

/**
 * Scroll the document so `window.scrollY` is at least `minY`.
 * Uses window scrolling (markets list is not nested-scroll).
 */
export async function scrollWindowTo(
  page: Page,
  minY: number
): Promise<number> {
  await page.evaluate((y) => {
    window.scrollTo({ top: y, behavior: "instant" });
  }, minY);
  // Layout may clamp if content is shorter — re-read actual offset.
  await page
    .waitForFunction(
      (target) =>
        Math.round(window.scrollY) >=
        Math.min(
          target,
          document.documentElement.scrollHeight - window.innerHeight - 1
        ),
      minY,
      { timeout: 5_000 }
    )
    .catch(() => undefined);
  return getWindowScrollY(page);
}

/**
 * True when the KYC gate sheet/modal is blocking the flow.
 */
export async function isKycGateVisible(page: Page): Promise<boolean> {
  const gate = page.getByText("نیاز به احراز هویت");
  return (await gate.count()) > 0 && (await gate.first().isVisible());
}

/** Click a button by accessible name when it is currently visible. */
export async function dismissIfPresent(
  page: Page,
  name: string | RegExp
): Promise<void> {
  const btn = page.getByRole("button", { name });
  if ((await btn.count()) > 0 && (await btn.first().isVisible())) {
    await btn
      .first()
      .click()
      .catch(() => undefined);
  }
}

/**
 * Wait until AuthGuard finishes init and redirects guests to sign-in,
 * then require the sign-in shell to be fully loaded.
 */
export async function expectRedirectToSignin(page: Page): Promise<void> {
  await expect(page).toHaveURL(/\/signin\/?$/, { timeout: 20_000 });
  await expectPageFullyLoaded(page);
  await expect(page.getByText("ورود").first()).toBeVisible();
}

/**
 * Sign in through the real `/signin` form using `E2E_PHONE` + `E2E_PASSWORD`.
 * Optional `E2E_2FA_CODE` (6 digits) when the account has TOTP enabled.
 */
export async function loginWithCredentials(page: Page): Promise<void> {
  if (!hasE2eCredentials()) {
    throw new Error("Set E2E_PHONE and E2E_PASSWORD in apps/panel/.env.e2e");
  }

  const phone = process.env.E2E_PHONE!;
  const password = process.env.E2E_PASSWORD!;
  const totp = process.env.E2E_2FA_CODE;

  await page.goto("/signin", { waitUntil: "domcontentloaded" });
  await expectPageFullyLoaded(page);

  // FormControl may put id on a wrapper div — only target real <input>s.
  const phoneInput = page
    .locator('input[name="phoneNumber"], input[type="tel"]')
    .first();
  const passwordInput = page
    .locator(
      '#password input, input[name="password"], input[type="password"], input[placeholder*="رمز عبور"]'
    )
    .first();

  await expect(phoneInput).toBeVisible();
  await expect(passwordInput).toBeVisible();
  await phoneInput.fill(phone);
  await passwordInput.fill(password);
  await page.getByRole("button", { name: "ورود", exact: true }).click();

  const twoFaHeading = page.getByText("ورود دو مرحله‌ای");
  const loginError = page.getByText("خطای ورود");

  const outcome = await Promise.race([
    page
      .waitForURL((url) => !url.pathname.endsWith("/signin"), {
        timeout: 45_000,
      })
      .then(() => "navigated" as const),
    twoFaHeading
      .waitFor({ state: "visible", timeout: 45_000 })
      .then(() => "2fa" as const),
    loginError
      .waitFor({ state: "visible", timeout: 45_000 })
      .then(() => "error" as const),
  ]).catch(() => "timeout" as const);

  if (outcome === "error") {
    const detail = await page
      .locator('[role="alert"]')
      .innerText()
      .catch(() => "");
    throw new Error(`Login failed (form alert). ${detail}`.trim());
  }

  if (outcome === "2fa") {
    if (!totp || !/^\d{6}$/.test(totp)) {
      throw new Error(
        "Account requires 2FA — set E2E_2FA_CODE to a fresh 6-digit TOTP in .env.e2e"
      );
    }
    const otpRoot = page.locator("[data-input-otp], input[name='otp']").first();
    await otpRoot.click({ force: true }).catch(() => undefined);
    await page.keyboard.type(totp);
    const confirm = page.getByRole("button", { name: "تایید و ورود" });
    await expect(confirm).toBeEnabled({ timeout: 10_000 });
    await confirm.click();
    await expect(page).not.toHaveURL(/\/signin\/?$/, { timeout: 45_000 });
  } else if (outcome === "timeout") {
    throw new Error(
      "Login did not leave /signin — check E2E_PHONE / E2E_PASSWORD or API"
    );
  }

  // Post-login may land on verification and immediately redirect away.
  await expectPageFullyLoaded(page);
  await expect(page).not.toHaveURL(/\/signin\/?$/);
}
