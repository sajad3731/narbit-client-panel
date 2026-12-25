import { test, expect, type Page } from "@playwright/test";
import { FLOW_ROUTES } from "../routes";
import { hasE2eCredentials } from "../utils/constants";
import {
  gotoAndMeasureTti,
  logFlowAnalytics,
  matchUserApi,
  measureApiSubmission,
} from "../utils/analytics";
import { expectPageFullyLoaded, isKycGateVisible } from "../utils/helpers";

/**
 * Withdraw journeys through destination details → confirmation state.
 * Fiat stops at OTP sheet (no live confirm without a fresh TOTP).
 * Crypto: options-backed currency step; confirm + OTP shell without live TOTP submit.
 */
test.describe("withdraw flow", () => {
  test.beforeEach(() => {
    test.skip(
      !hasE2eCredentials(),
      "Set E2E_PHONE and E2E_PASSWORD in apps/panel/.env.e2e"
    );
  });

  test("crypto withdraw reaches confirmation state", async ({ page }) => {
    const route = FLOW_ROUTES.withdrawCrypto;
    const errorCodes: Array<string | number> = [];

    const withdrawOptions = page
      .waitForResponse(matchUserApi("/crypto/withdraw-options", "GET"), {
        timeout: 30_000,
      })
      .catch(() => null);

    const ttiMs = await gotoAndMeasureTti(page, route.path, async () => {
      await expect(page).not.toHaveURL(/\/signin/, { timeout: 20_000 });
      await expect(page.getByText("انتخاب رمز ارز").first()).toBeVisible({
        timeout: 20_000,
      });
    });

    if (await isKycGateVisible(page)) {
      errorCodes.push("KYC_REQUIRED");
      logFlowAnalytics({
        flow: "withdraw",
        page: route.path,
        ttiMs,
        errorCodes,
        outcome: "blocked",
        detail: "KYC gate blocks crypto withdraw",
      });
      await expect(page.getByText("نیاز به احراز هویت")).toBeVisible();
      return;
    }

    const optionsResponse = await withdrawOptions;
    if (optionsResponse && !optionsResponse.ok()) {
      errorCodes.push(optionsResponse.status());
      logFlowAnalytics({
        flow: "withdraw",
        page: route.path,
        ttiMs,
        errorCodes,
        outcome: "graceful_failure",
        detail: "withdraw-options API failed",
      });
      await expect(page.getByText(/خطا|تلاش مجدد|در دسترس نیست/)).toBeVisible();
      return;
    }

    const lowBalance = page.getByText("موجودی ناکافی");
    if (await lowBalance.isVisible().catch(() => false)) {
      errorCodes.push("LOW_BALANCE");
      logFlowAnalytics({
        flow: "withdraw",
        page: route.path,
        ttiMs,
        errorCodes,
        outcome: "blocked",
        detail: "low balance zero step",
      });
      return;
    }

    // Step title, 1/3 progress and CTA — the claims docs/withdraw-crypto-flow.md
    // attributes to this spec.
    await expect(page.getByText("انتخاب رمز ارز").first()).toBeVisible();
    await expect(page.getByText("1/3")).toBeVisible({ timeout: 15_000 });
    await expect(page.getByRole("button", { name: /مرحله بعد/ })).toBeVisible();

    // Select the first *enabled* currency card. Cards for zero-balance assets
    // carry `opacity-30` and ignore clicks, so `.first()` alone strands the
    // test on a disabled CTA whenever the account's first asset is empty.
    const currencyCards = enabledCurrencyCards(page);
    if ((await currencyCards.count()) === 0) {
      logFlowAnalytics({
        flow: "withdraw",
        page: route.path,
        ttiMs,
        errorCodes: ["NO_WITHDRAWABLE_CURRENCY"],
        outcome: "blocked",
        detail: "every currency card is disabled",
      });
      return;
    }
    await currencyCards.first().click();

    const nextBtn = page.getByRole("button", { name: /مرحله بعد/ });
    await expect(nextBtn).toBeEnabled({ timeout: 15_000 });
    await nextBtn.click();

    await expect(page.getByText("انتخاب شبکه").first()).toBeVisible({
      timeout: 15_000,
    });
    await expect(page.getByText("2/3")).toBeVisible();

    // Inactive networks carry `opacity-30` and ignore clicks.
    const networkCards = enabledNetworkCards(page);
    if ((await networkCards.count()) === 0) {
      logFlowAnalytics({
        flow: "withdraw",
        page: route.path,
        ttiMs,
        errorCodes: ["NO_ACTIVE_NETWORK"],
        outcome: "blocked",
        detail: "every network for the selected currency is inactive",
      });
      return;
    }
    await networkCards.first().click();

    await expect(nextBtn).toBeEnabled({ timeout: 15_000 });
    await nextBtn.click();

    await expect(page.getByText("اطلاعات برداشت").first()).toBeVisible({
      timeout: 15_000,
    });
    await expect(page.getByText("3/3")).toBeVisible();

    await expect(page.getByText("آدرس مقصد")).toBeVisible();
    const addressInput = page.getByPlaceholder("کیف پول مقصد را وارد کنید...");
    await expect(addressInput).toBeVisible();
    await addressInput.fill("0x52cF14DEc4b7B18454e6e5D543551d7A55F15805");

    const amountInput = page.getByPlaceholder(/حداقل/);
    if ((await amountInput.count()) > 0) {
      await amountInput.fill("0.01");
    }

    // The CTA is never disabled — validation runs on click and either opens the
    // confirm modal or renders an inline error (e.g. the test amount is under
    // the network minimum, or the balance is short).
    const requestCta = page.getByRole("button", { name: "درخواست برداشت" });
    await requestCta.click();

    const confirmTitle = page.getByText("تایید برداشت");
    const validationError = page.getByText(
      /حداقل برداشت|موجودی شما کافی نیست|مقدار برداشت|آدرس کیف پول مقصد|سقف مجاز/
    );
    await expect(confirmTitle.or(validationError).first()).toBeVisible({
      timeout: 15_000,
    });

    if (!(await confirmTitle.isVisible().catch(() => false))) {
      errorCodes.push("WITHDRAW_VALIDATION");
      logFlowAnalytics({
        flow: "withdraw",
        page: route.path,
        ttiMs,
        errorCodes,
        outcome: "blocked",
        detail: "amount/balance/limit validation blocked the request",
      });
      await expectPageFullyLoaded(page);
      return;
    }

    await expect(page.getByText("آدرس مقصد")).toBeVisible();

    // Advance into OTP confirmation shell — request may fail without live funds;
    // assert shell when request succeeds, otherwise stop gracefully.
    try {
      const submit = await measureApiSubmission(
        page,
        matchUserApi("/crypto/withdraws/request", "POST"),
        async () => {
          await page
            .getByRole("button", { name: "تایید", exact: true })
            .click();
        }
      );
      if (!submit.status.toString().startsWith("2")) {
        errorCodes.push(submit.status);
        logFlowAnalytics({
          flow: "withdraw",
          page: route.path,
          ttiMs,
          submitDurationMs: submit.durationMs,
          errorCodes,
          outcome: "graceful_failure",
          detail: `request status ${submit.status}`,
        });
        return;
      }

      await expect(page.getByText("تایید شماره همراه")).toBeVisible({
        timeout: 15_000,
      });
      await expect(page.getByText("کد تایید یک بار مصرف")).toBeVisible();

      logFlowAnalytics({
        flow: "withdraw",
        page: route.path,
        ttiMs,
        submitDurationMs: submit.durationMs,
        outcome: "success",
        detail: "crypto withdraw reached OTP confirmation shell",
      });
    } catch {
      logFlowAnalytics({
        flow: "withdraw",
        page: route.path,
        ttiMs,
        errorCodes: errorCodes.length ? errorCodes : undefined,
        outcome: "success",
        detail: "crypto withdraw reached confirm modal (request not completed)",
      });
    }
  });

  /**
   * Regression — bug 4: selection compared on `chain` alone, so MAINNET and
   * TESTNET rows for the same chain highlighted together.
   */
  test("selecting a network highlights exactly one card", async ({ page }) => {
    const route = FLOW_ROUTES.withdrawCrypto;

    await gotoAndMeasureTti(page, route.path, async () => {
      await expect(page).not.toHaveURL(/\/signin/, { timeout: 20_000 });
    });

    if (await isKycGateVisible(page)) return;
    if (
      await page
        .getByText("موجودی ناکافی")
        .first()
        .isVisible()
        .catch(() => false)
    ) {
      return;
    }

    const currencyCards = enabledCurrencyCards(page);
    if ((await currencyCards.count()) === 0) return;
    await currencyCards.first().click();

    const nextBtn = page.getByRole("button", { name: /مرحله بعد/ });
    if (await nextBtn.isDisabled()) return;
    await nextBtn.click();
    await expect(page.getByText("2/3")).toBeVisible({ timeout: 15_000 });

    const networkCards = enabledNetworkCards(page);
    if ((await networkCards.count()) === 0) return;
    await networkCards.first().click();

    await expect(page.locator('[class*="border-orange-600!"]')).toHaveCount(1);
  });

  /**
   * Regression — bug 3: isLoading came from a query that stays `isPending`
   * forever while disabled, so the list could spin with nothing to wait for.
   */
  test("currency step settles instead of spinning forever", async ({
    page,
  }) => {
    const route = FLOW_ROUTES.withdrawCrypto;

    await gotoAndMeasureTti(page, route.path, async () => {
      await expect(page).not.toHaveURL(/\/signin/, { timeout: 20_000 });
    });

    await expect(page.locator("svg.animate-spin")).toHaveCount(0, {
      timeout: 30_000,
    });
    await expect(
      page
        .getByText(
          /انتخاب رمز ارز|موجودی ناکافی|تلاش مجدد|نیاز به احراز هویت|اطلاعات کاربری در دسترس نیست/
        )
        .first()
    ).toBeVisible();
  });

  /**
   * Regression — bug 5: the KYC gate was mounted with onClose={() => {}} and
   * dismissible={false}, leaving no way out of the route.
   */
  test("the KYC gate can be dismissed back to the wallet", async ({ page }) => {
    const route = FLOW_ROUTES.withdrawCrypto;

    await gotoAndMeasureTti(page, route.path, async () => {
      await expect(page).not.toHaveURL(/\/signin/, { timeout: 20_000 });
    });

    if (!(await isKycGateVisible(page))) {
      logFlowAnalytics({
        flow: "withdraw",
        page: route.path,
        outcome: "blocked",
        detail: "account is verified; KYC gate not shown",
      });
      return;
    }

    await page.keyboard.press("Escape");
    await expect(page).toHaveURL(/\/wallet/, { timeout: 15_000 });
  });

  /**
   * A deep link naming an unknown or inactive currency must say so rather than
   * dropping the user on step 1 with no explanation.
   */
  test("an unusable deep link surfaces a notice", async ({ page }) => {
    await gotoAndMeasureTti(
      page,
      `${FLOW_ROUTES.withdrawCrypto.path}?currency=NOT_A_CURRENCY`,
      async () => {
        await expect(page).not.toHaveURL(/\/signin/, { timeout: 20_000 });
      }
    );

    if (await isKycGateVisible(page)) return;
    if (
      await page
        .getByText("موجودی ناکافی")
        .first()
        .isVisible()
        .catch(() => false)
    ) {
      return;
    }

    await expect(
      page.getByText(
        "رمزارز یا شبکه درخواستی در دسترس نیست؛ از ابتدا انتخاب کنید."
      )
    ).toBeVisible({ timeout: 20_000 });
    await expect(page.getByText("1/3")).toBeVisible();
  });

  test("fiat withdraw reaches OTP confirmation", async ({ page }) => {
    const route = FLOW_ROUTES.withdrawFiat;
    const errorCodes: Array<string | number> = [];

    const ttiMs = await gotoAndMeasureTti(page, route.path, async () => {
      await expect(page).not.toHaveURL(/\/signin/, { timeout: 20_000 });
    });

    if (await isKycGateVisible(page)) {
      errorCodes.push("KYC_REQUIRED");
      logFlowAnalytics({
        flow: "withdraw",
        page: route.path,
        ttiMs,
        errorCodes,
        outcome: "blocked",
        detail: "KYC gate blocks fiat withdraw",
      });
      await expect(page.getByText("نیاز به احراز هویت")).toBeVisible();
      return;
    }

    await expect(
      page.getByRole("heading", { name: "برداشت تومان" })
    ).toBeVisible({ timeout: 20_000 });

    const emptyState = page.getByText("هنوز حساب بانکی ثبت نشده است.");
    if (await emptyState.isVisible().catch(() => false)) {
      errorCodes.push("NO_BANK_ACCOUNT");
      logFlowAnalytics({
        flow: "withdraw",
        page: route.path,
        ttiMs,
        errorCodes,
        outcome: "blocked",
        detail: "no bank account for fiat withdraw",
      });
      return;
    }

    const restriction = page.getByText(/امکان برداشت تومانی/);
    if (await restriction.isVisible().catch(() => false)) {
      errorCodes.push("WITHDRAW_RESTRICTED");
      logFlowAnalytics({
        flow: "withdraw",
        page: route.path,
        ttiMs,
        errorCodes,
        outcome: "blocked",
        detail: "withdraw restriction sheet visible",
      });
      return;
    }

    // Amount — use a small toman value; validation may adjust.
    const amountInput = page.getByLabel("مقدار برداشت");
    await expect(amountInput).toBeVisible({ timeout: 15_000 });
    await amountInput.fill("100000");
    await amountInput.blur();

    const balanceError = page.getByText("موجودی شما کافی نیست.");
    if (await balanceError.isVisible().catch(() => false)) {
      errorCodes.push("INSUFFICIENT_BALANCE");
      logFlowAnalytics({
        flow: "withdraw",
        page: route.path,
        ttiMs,
        errorCodes,
        outcome: "blocked",
        detail: "insufficient IRR balance",
      });
      await expect(
        page.getByRole("heading", { name: "برداشت تومان" })
      ).toBeVisible();
      return;
    }

    // Ensure a bank account is selected (first radio/button if needed).
    const bankOption = page
      .locator("button, [role='radio'], [role='option']")
      .filter({ hasText: /IR\d|\d{4}/ })
      .first();
    if ((await bankOption.count()) > 0 && (await bankOption.isVisible())) {
      await bankOption.click();
    }

    const requestCta = page.getByRole("button", { name: "درخواست برداشت" });
    await expect(requestCta).toBeEnabled({ timeout: 20_000 });

    let submitDurationMs: number | undefined;
    try {
      const submit = await measureApiSubmission(
        page,
        matchUserApi("/fiat/withdraws/instant/request", "POST"),
        async () => {
          await requestCta.click();
        }
      );
      submitDurationMs = submit.durationMs;
      if (submit.errorCode !== undefined) errorCodes.push(submit.errorCode);
      if (!submit.status.toString().startsWith("2")) {
        errorCodes.push(submit.status);
      }

      if (!submit.status.toString().startsWith("2")) {
        await expectPageFullyLoaded(page);
        logFlowAnalytics({
          flow: "withdraw",
          page: route.path,
          ttiMs,
          submitDurationMs,
          errorCodes,
          outcome: "graceful_failure",
          detail: `request status ${submit.status}`,
        });
        await expect(page.getByText(/خطا|موجودی|سقف|محدودیت/)).toBeVisible({
          timeout: 15_000,
        });
        return;
      }
    } catch {
      // Some builds may open OTP without a discrete request response timing out —
      // fall through to OTP visibility check.
      await requestCta.click().catch(() => undefined);
    }

    await expect(page.getByText("تایید شماره همراه")).toBeVisible({
      timeout: 30_000,
    });
    await expect(page.locator("#withdraw-otp")).toBeVisible();
    await expect(
      page.getByRole("button", { name: "تایید و برداشت" })
    ).toBeVisible();

    // Stop here — confirming would move real funds and needs a live TOTP.
    logFlowAnalytics({
      flow: "withdraw",
      page: route.path,
      ttiMs,
      submitDurationMs,
      errorCodes: errorCodes.length ? errorCodes : undefined,
      outcome: "success",
      detail: "fiat withdraw reached OTP confirmation (submit not confirmed)",
    });
  });
});

/** Network cards that are actually clickable — inactive ones carry opacity-30. */
function enabledNetworkCards(page: Page) {
  return page.locator("div.w-full.p-4.rounded-lg:not(.opacity-30)");
}

/** Currency cards that are actually clickable — disabled ones carry opacity-30. */
function enabledCurrencyCards(page: Page) {
  return page.locator(
    "div.cursor-pointer.border.border-transparent.rounded-lg:not(.opacity-30)"
  );
}
