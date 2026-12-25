import { test, expect, type Page } from "@playwright/test";
import { FLOW_ROUTES } from "../routes";
import { hasE2eCredentials } from "../utils/constants";
import {
  gotoAndMeasureTti,
  logFlowAnalytics,
  matchUserApi,
} from "../utils/analytics";
import { expectPageFullyLoaded, isKycGateVisible } from "../utils/helpers";

/**
 * Deposit journeys:
 *  - Crypto: currency → network → wallet address (draft controller)
 *  - Fiat: gateway → destination → awaiting / portal redirect
 */
test.describe("deposit flow", () => {
  test.beforeEach(() => {
    test.skip(
      !hasE2eCredentials(),
      "Set E2E_PHONE and E2E_PASSWORD in apps/panel/.env.e2e"
    );
  });

  test("crypto deposit starts at currency step", async ({ page }) => {
    const route = FLOW_ROUTES.depositCrypto;
    const errorCodes: Array<string | number> = [];

    const depositOptions = page
      .waitForResponse(matchUserApi("/wallet/deposit-options", "GET"), {
        timeout: 30_000,
      })
      .catch(() => null);

    const ttiMs = await gotoAndMeasureTti(page, route.path, async () => {
      await expect(page).not.toHaveURL(/\/signin/, { timeout: 20_000 });
      await expect(
        page.getByText("انتخاب رمز ارز دریافتی").first()
      ).toBeVisible({
        timeout: 20_000,
      });
    });

    // Default entry is step 1/3 (currency), not address — the three claims
    // docs/deposit-crypto-flow.md §11 says this test makes.
    await expect(
      page.getByText("انتخاب رمز ارز دریافتی").first()
    ).toBeVisible();
    await expect(page.getByText("1/3")).toBeVisible();
    await expect(page.getByRole("button", { name: /مرحله بعد/ })).toBeVisible();

    const optionsResponse = await depositOptions;
    if (optionsResponse && !optionsResponse.ok()) {
      errorCodes.push(optionsResponse.status());
      logFlowAnalytics({
        flow: "deposit",
        page: route.path,
        ttiMs,
        errorCodes,
        outcome: "graceful_failure",
        detail: "deposit-options API failed",
      });
      await expect(page.getByText(/خطا|تلاش مجدد|در دسترس نیست/)).toBeVisible();
      return;
    }

    await expectPageFullyLoaded(page);

    logFlowAnalytics({
      flow: "deposit",
      page: route.path,
      ttiMs,
      errorCodes: errorCodes.length ? errorCodes : undefined,
      outcome: "success",
      detail: "crypto currency step interactive",
    });
  });

  /**
   * Cache Components keeps the wizard in React Activity, so client state
   * survived "go elsewhere → open deposit again". A new visit must start
   * at step 1; refresh (next test) still restores from the URL.
   */
  test("client navigation back into crypto deposit starts at currency step", async ({
    page,
  }) => {
    const route = FLOW_ROUTES.depositCrypto;

    await gotoAndMeasureTti(page, route.path, async () => {
      await expect(page).not.toHaveURL(/\/signin/, { timeout: 20_000 });
      await expect(
        page.getByText("انتخاب رمز ارز دریافتی").first()
      ).toBeVisible({ timeout: 20_000 });
    });

    if (!(await selectFirstCurrencyAndAdvance(page))) {
      logFlowAnalytics({
        flow: "deposit",
        page: route.path,
        outcome: "blocked",
        detail: "no active currency to leave mid-flow",
      });
      return;
    }
    await expect(page.getByText("2/3")).toBeVisible();

    const dashboardLink = page.locator("#nav-header-nav-link-go-to-dashboard");
    const depositBtn = page.locator(
      "#nav-header-deposit-btn-open-deposit-methods"
    );
    if (!(await dashboardLink.isVisible()) || !(await depositBtn.isVisible())) {
      test.skip(true, "desktop header is required for this client-nav path");
      return;
    }

    await dashboardLink.click();
    await expect(page).not.toHaveURL(/\/deposit\/crypto/);

    await depositBtn.click();
    await page.locator("#deposit-type-modal-btn-start-crypto-deposit").click();

    await expect(page.getByText("1/3")).toBeVisible({ timeout: 20_000 });
    await expect(
      page.getByText("انتخاب رمز ارز دریافتی").first()
    ).toBeVisible();
  });

  test("refresh on crypto deposit network step restores that step", async ({
    page,
  }) => {
    const route = FLOW_ROUTES.depositCrypto;

    await gotoAndMeasureTti(page, route.path, async () => {
      await expect(page).not.toHaveURL(/\/signin/, { timeout: 20_000 });
      await expect(
        page.getByText("انتخاب رمز ارز دریافتی").first()
      ).toBeVisible({ timeout: 20_000 });
    });

    if (!(await selectFirstCurrencyAndAdvance(page))) {
      logFlowAnalytics({
        flow: "deposit",
        page: route.path,
        outcome: "blocked",
        detail: "no active currency to refresh mid-flow",
      });
      return;
    }
    await expect(page.getByText("2/3")).toBeVisible();

    await page.reload();
    await expect(page).not.toHaveURL(/\/signin/, { timeout: 20_000 });
    await expect(page.getByText("2/3")).toBeVisible({ timeout: 20_000 });
  });

  /**
   * Regression — bug 1: goNext fired the address mutation from inside the
   * setDraft updater, so StrictMode's double-invoke sent two
   * POST /wallet/get-address requests per network confirmation.
   */
  test("issues exactly one get-address request per network confirmation", async ({
    page,
  }) => {
    const route = FLOW_ROUTES.depositCrypto;
    let getAddressCalls = 0;

    page.on("request", (request) => {
      if (
        request.method() === "POST" &&
        request.url().includes("/wallet/get-address")
      ) {
        getAddressCalls += 1;
      }
    });

    await gotoAndMeasureTti(page, route.path, async () => {
      await expect(page).not.toHaveURL(/\/signin/, { timeout: 20_000 });
      await expect(
        page.getByText("انتخاب رمز ارز دریافتی").first()
      ).toBeVisible({ timeout: 20_000 });
    });

    const advanced = await advanceToAddressStep(page);
    if (!advanced) {
      logFlowAnalytics({
        flow: "deposit",
        page: route.path,
        outcome: "blocked",
        detail: "no active currency/network to confirm",
      });
      return;
    }

    // Let any duplicate land before asserting.
    await page.waitForTimeout(1_500);
    expect(getAddressCalls).toBe(1);
  });

  /**
   * Regression — bug 2: meta.address.status read the shared mutation, so a
   * rejected request for the network the user just left painted an error over
   * the address that had already resolved for the newly selected one.
   */
  test("a superseded address request cannot overwrite a newer address", async ({
    page,
  }) => {
    const route = FLOW_ROUTES.depositCrypto;
    let call = 0;

    await page.route("**/wallet/get-address", async (playwrightRoute) => {
      call += 1;
      if (call === 1) {
        // First selection: reject, but only after the second one has resolved.
        await new Promise((resolve) => setTimeout(resolve, 3_000));
        await playwrightRoute.fulfill({
          status: 500,
          contentType: "application/json",
          body: JSON.stringify({ message: "boom" }),
        });
        return;
      }
      await playwrightRoute.continue();
    });

    await gotoAndMeasureTti(page, route.path, async () => {
      await expect(page).not.toHaveURL(/\/signin/, { timeout: 20_000 });
      await expect(
        page.getByText("انتخاب رمز ارز دریافتی").first()
      ).toBeVisible({ timeout: 20_000 });
    });

    const advanced = await advanceToAddressStep(page);
    if (!advanced) {
      logFlowAnalytics({
        flow: "deposit",
        page: route.path,
        outcome: "blocked",
        detail: "no active currency/network to confirm",
      });
      return;
    }

    // Switch network from the wallet-step picker so a second request starts
    // while the first is still in flight.
    const networkPicker = page.locator(
      "#deposit-crypto-address-network-trigger-open-network-picker"
    );
    await networkPicker.click();
    const modalNetworks = page
      .getByRole("dialog")
      .locator("div.cursor-pointer");
    if ((await modalNetworks.count()) < 2) {
      logFlowAnalytics({
        flow: "deposit",
        page: route.path,
        outcome: "blocked",
        detail: "currency has a single network; cannot supersede",
      });
      return;
    }
    await modalNetworks.nth(1).click();

    // Wait past the first request's rejection.
    await page.waitForTimeout(4_000);
    await expect(
      page.getByText("دریافت آدرس واریز با خطا مواجه شد.")
    ).toBeHidden();
  });

  /**
   * Regression — bug 3: isLoading came from a query that stays `isPending`
   * forever while disabled, so the list could spin with nothing to wait for.
   */
  test("currency step settles instead of spinning forever", async ({
    page,
  }) => {
    const route = FLOW_ROUTES.depositCrypto;

    await gotoAndMeasureTti(page, route.path, async () => {
      await expect(page).not.toHaveURL(/\/signin/, { timeout: 20_000 });
    });

    await expect(page.locator("svg.animate-spin")).toHaveCount(0, {
      timeout: 30_000,
    });
    // Either the list, an error with a retry, or the profile notice — never
    // an indefinite spinner.
    await expect(
      page
        .getByText(
          /انتخاب رمز ارز دریافتی|تلاش مجدد|اطلاعات کاربری در دسترس نیست/
        )
        .first()
    ).toBeVisible();
  });

  /**
   * Regression — bug 4: selection compared on `chain` alone, so MAINNET and
   * TESTNET rows for the same chain highlighted together.
   */
  test("selecting a network highlights exactly one card", async ({ page }) => {
    const route = FLOW_ROUTES.depositCrypto;

    await gotoAndMeasureTti(page, route.path, async () => {
      await expect(page).not.toHaveURL(/\/signin/, { timeout: 20_000 });
      await expect(
        page.getByText("انتخاب رمز ارز دریافتی").first()
      ).toBeVisible({ timeout: 20_000 });
    });

    if (!(await selectFirstCurrencyAndAdvance(page))) return;

    const networkCards = enabledNetworkCards(page);
    if ((await networkCards.count()) === 0) return;
    await networkCards.first().click();

    await expect(page.locator('[class*="border-orange-600!"]')).toHaveCount(1);
  });

  /**
   * A deep link naming an unknown or inactive currency must say so rather than
   * dropping the user on step 1 with no explanation.
   */
  test("an unusable deep link surfaces a notice", async ({ page }) => {
    await gotoAndMeasureTti(
      page,
      `${FLOW_ROUTES.depositCrypto.path}?currency=NOT_A_CURRENCY`,
      async () => {
        await expect(page).not.toHaveURL(/\/signin/, { timeout: 20_000 });
      }
    );

    await expect(
      page.getByText(
        "رمزارز یا شبکه درخواستی در دسترس نیست؛ از ابتدا انتخاب کنید."
      )
    ).toBeVisible({ timeout: 20_000 });
    await expect(page.getByText("1/3")).toBeVisible();
  });

  test("fiat deposit gateway reaches destination or awaiting", async ({
    page,
  }) => {
    const route = FLOW_ROUTES.depositFiatCard;
    const errorCodes: Array<string | number> = [];

    const ttiMs = await gotoAndMeasureTti(page, route.path, async () => {
      await expect(page).not.toHaveURL(/\/signin/, { timeout: 20_000 });
    });

    if (await isKycGateVisible(page)) {
      errorCodes.push("KYC_REQUIRED");
      logFlowAnalytics({
        flow: "deposit",
        page: route.path,
        ttiMs,
        errorCodes,
        outcome: "blocked",
        detail: "KYC gate blocks fiat deposit",
      });
      await expect(page.getByText("نیاز به احراز هویت")).toBeVisible();
      return;
    }

    // Step 1 — source card / bank account.
    const selectHeading = page.getByText(/انتخاب کارت مبدا|انتخاب حساب مبدا/);
    await expect(selectHeading.first()).toBeVisible({ timeout: 20_000 });

    const emptyState = page.getByText("حسابی ثبت نشده است");
    if (await emptyState.isVisible().catch(() => false)) {
      errorCodes.push("NO_BANK_ACCOUNT");
      logFlowAnalytics({
        flow: "deposit",
        page: route.path,
        ttiMs,
        errorCodes,
        outcome: "blocked",
        detail: "no bank account registered",
      });
      await expect(
        page.getByRole("button", { name: /افزودن حساب جدید/ })
      ).toBeVisible();
      return;
    }

    // Pick first available source account card.
    const accountButton = page
      .locator("button")
      .filter({ hasText: /IR\d|\d{4}/ })
      .first();
    await expect(accountButton).toBeVisible({ timeout: 20_000 });

    const platformAccounts = page
      .waitForResponse(matchUserApi("/fiat/platform-bank-accounts", "GET"), {
        timeout: 30_000,
      })
      .catch(() => null);

    await accountButton.click();
    await platformAccounts;
    await expectPageFullyLoaded(page);

    // Step 2 — destination / gateway info.
    await expect(
      page.getByText(/واریز کارت به کارت|واریز به حساب/)
    ).toBeVisible({ timeout: 20_000 });

    const continueCta = page.getByRole("button", { name: "واریز کردم" });
    await expect(continueCta).toBeEnabled({ timeout: 20_000 });

    // Auto gateway → awaiting portal; manual → receipt step.
    await continueCta.click();
    await expectPageFullyLoaded(page);

    const onAwaiting = /\/deposit\/fiat\/awaiting/.test(page.url());
    const onReceipt = await page
      .getByText("ثبت واریز")
      .isVisible()
      .catch(() => false);

    expect(onAwaiting || onReceipt).toBe(true);

    if (onAwaiting) {
      await expect(page).toHaveURL(/\/deposit\/fiat\/awaiting/);
      logFlowAnalytics({
        flow: "deposit",
        page: FLOW_ROUTES.depositFiatAwaiting.path,
        ttiMs,
        outcome: "success",
        detail: "fiat auto gateway redirected to awaiting portal",
      });
      return;
    }

    // Manual receipt step — stop before uploading a real slip.
    await expect(page.locator("#deposit-amount")).toBeVisible();
    logFlowAnalytics({
      flow: "deposit",
      page: route.path,
      ttiMs,
      outcome: "partial",
      detail: "reached manual receipt step (no live submit)",
    });
  });

  test("fiat account-to-account gateway loads", async ({ page }) => {
    const route = FLOW_ROUTES.depositFiatAccount;
    const errorCodes: Array<string | number> = [];

    const ttiMs = await gotoAndMeasureTti(page, route.path, async () => {
      await expect(page).not.toHaveURL(/\/signin/, { timeout: 20_000 });
    });

    if (await isKycGateVisible(page)) {
      errorCodes.push("KYC_REQUIRED");
      logFlowAnalytics({
        flow: "deposit",
        page: route.path,
        ttiMs,
        errorCodes,
        outcome: "blocked",
        detail: "KYC gate blocks account-to-account deposit",
      });
      return;
    }

    await expect(page.getByText("انتخاب حساب مبدا")).toBeVisible({
      timeout: 20_000,
    });

    // Soft-measure bank-accounts resolve when the step mounts.
    const bankList = await page
      .waitForResponse(matchUserApi("/fiat/bank-accounts", "GET"), {
        timeout: 15_000,
      })
      .catch(() => null);

    if (bankList && !bankList.ok()) {
      errorCodes.push(bankList.status());
      logFlowAnalytics({
        flow: "deposit",
        page: route.path,
        ttiMs,
        errorCodes,
        outcome: "graceful_failure",
        detail: "bank-accounts API failed",
      });
      await expect(
        page.getByText(/خطا|تلاش مجدد|حسابی ثبت نشده/)
      ).toBeVisible();
      return;
    }

    logFlowAnalytics({
      flow: "deposit",
      page: route.path,
      ttiMs,
      submitDurationMs: undefined,
      errorCodes: errorCodes.length ? errorCodes : undefined,
      outcome: "success",
      detail: "account-to-account source step interactive",
    });
  });
});

/** Network cards that are actually clickable — inactive ones carry opacity-30. */
function enabledNetworkCards(page: Page) {
  return page.locator("div.w-full.p-4.flex.items-center:not(.opacity-30)");
}

/** Picks the first enabled currency card and confirms it. Returns false when
 *  the account has nothing selectable. */
async function selectFirstCurrencyAndAdvance(page: Page): Promise<boolean> {
  // Disabled cards carry `opacity-30` and ignore clicks.
  const currencyCards = page.locator(
    "div.flex.flex-col.items-center.cursor-pointer:not(.opacity-30)"
  );
  if ((await currencyCards.count()) === 0) return false;
  await currencyCards.first().click();

  const nextBtn = page.getByRole("button", { name: /مرحله بعد/ });
  if (await nextBtn.isDisabled()) return false;
  await nextBtn.click();
  await expect(page.getByText("2/3")).toBeVisible({ timeout: 15_000 });
  return true;
}

/** Currency → network → wallet address. Returns false when blocked earlier. */
async function advanceToAddressStep(page: Page): Promise<boolean> {
  if (!(await selectFirstCurrencyAndAdvance(page))) return false;

  const networkCards = enabledNetworkCards(page);
  if ((await networkCards.count()) === 0) return false;
  await networkCards.first().click();

  const nextBtn = page.getByRole("button", { name: /مرحله بعد/ });
  if (await nextBtn.isDisabled()) return false;
  await nextBtn.click();
  await expect(page.getByText("3/3")).toBeVisible({ timeout: 15_000 });
  return true;
}
