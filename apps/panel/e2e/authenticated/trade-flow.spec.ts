import { test, expect } from "@playwright/test";
import { FLOW_ROUTES } from "../routes";
import { hasE2eCredentials } from "../utils/constants";
import {
  gotoAndMeasureTti,
  logFlowAnalytics,
  matchUserApi,
  measureApiSubmission,
} from "../utils/analytics";
import { expectPageFullyLoaded } from "../utils/helpers";

/**
 * Trade journey: select asset → amount → confirm → order placement.
 * Emits `[e2e-analytics]` lines for TTI + submit API duration.
 */
test.describe("trade flow", () => {
  test.beforeEach(() => {
    test.skip(
      !hasE2eCredentials(),
      "Set E2E_PHONE and E2E_PASSWORD in apps/panel/.env.e2e"
    );
  });

  test("select asset and place OTC order", async ({ page }) => {
    const route = FLOW_ROUTES.trade;
    const errorCodes: Array<string | number> = [];

    const ttiMs = await gotoAndMeasureTti(page, route.path, async () => {
      await expect(page).not.toHaveURL(/\/signin/, { timeout: 20_000 });
      await expect(
        page.getByRole("heading", { name: "معامله آنی" })
      ).toBeVisible({ timeout: 20_000 });
    });

    logFlowAnalytics({
      flow: "trade",
      page: route.path,
      ttiMs,
      outcome: "partial",
      detail: "trade page interactive",
    });

    // Buy mode + pick a receive (base) asset from the picker.
    await page.getByRole("tab", { name: "خرید" }).click();

    // Amounts card has pay + receive chips; in buy mode the 2nd chip opens base picker.
    const amountsCard = page
      .locator("div")
      .filter({ has: page.getByLabel("مبلغ پرداخت") })
      .filter({ has: page.getByLabel("مبلغ دریافت") })
      .first();
    const receiveChip = amountsCard.getByRole("button").nth(1);
    await expect(receiveChip).toBeEnabled({ timeout: 20_000 });
    await receiveChip.click();

    const listbox = page.getByRole("listbox");
    await expect(listbox).toBeVisible({ timeout: 15_000 });
    const options = listbox.getByRole("option");
    await expect(options.first()).toBeVisible({ timeout: 15_000 });

    // Prefer USDT when listed; otherwise first available row.
    const usdt = options.filter({ hasText: /USDT|تتر/i }).first();
    if ((await usdt.count()) > 0) {
      await usdt.click();
    } else {
      await options.first().click();
    }
    await expect(listbox).toBeHidden({ timeout: 10_000 });

    await expectPageFullyLoaded(page);

    // Wait until approximate rate label is painted (quote hydrated).
    await expect(page.getByText("قیمت تقریبی")).toBeVisible();
    await page
      .waitForResponse(
        (res) =>
          res.request().method() === "GET" &&
          res.url().includes("/otc/markets/") &&
          res.url().includes("/quote"),
        { timeout: 20_000 }
      )
      .catch(() => undefined);

    const payInput = page.getByLabel("مبلغ پرداخت");
    await expect(payInput).toBeVisible();

    // Seed a modest TMN pay amount; adjust if validation rejects it.
    await payInput.fill("50000");
    await payInput.blur();

    const balanceError = page.getByText("موجودی شما کافی نیست.");
    const minError = page.getByText(/مبلغ پرداخت کمتر از حداقل/);
    const buyCta = page.getByRole("button", { name: /^خرید / });
    await expect(buyCta).toBeVisible();

    if (await balanceError.isVisible().catch(() => false)) {
      errorCodes.push("INSUFFICIENT_BALANCE");
      logFlowAnalytics({
        flow: "trade",
        page: route.path,
        ttiMs,
        errorCodes,
        outcome: "blocked",
        detail: "insufficient trade balance — cannot place order",
      });
      test.info().annotations.push({
        type: "blocked",
        description: "E2E account lacks trade balance for order placement",
      });
      // Still assert the flow reached a valid interactive state.
      await expect(
        page.getByRole("heading", { name: "معامله آنی" })
      ).toBeVisible();
      return;
    }

    if (await minError.isVisible().catch(() => false)) {
      // Bump amount and retry once — wait until min error clears or CTA enables.
      await payInput.fill("500000");
      await payInput.blur();
      await expect(minError)
        .toBeHidden({ timeout: 10_000 })
        .catch(() => undefined);
    }

    await expect(buyCta).toBeEnabled({ timeout: 20_000 });
    await buyCta.click();

    await expect(
      page.getByRole("heading", { name: "تایید معامله" })
    ).toBeVisible({ timeout: 15_000 });

    const confirmBtn = page.getByRole("button", { name: "تایید و خرید" });
    await expect(confirmBtn).toBeEnabled({ timeout: 20_000 });

    const submit = await measureApiSubmission(
      page,
      matchUserApi("/otc/trades", "POST"),
      async () => {
        await confirmBtn.click();
      }
    );

    if (submit.errorCode !== undefined) {
      errorCodes.push(submit.errorCode);
    }
    if (!submit.status.toString().startsWith("2")) {
      errorCodes.push(submit.status);
    }

    if (submit.status === 201) {
      await expect(page).toHaveURL(/\/trade\/[0-9a-f-]{36}/i, {
        timeout: 30_000,
      });
      await expectPageFullyLoaded(page);
      await expect(
        page.getByRole("heading", { name: /خرید موفق|فروش موفق/ })
      ).toBeVisible({ timeout: 20_000 });

      logFlowAnalytics({
        flow: "trade",
        page: route.path,
        ttiMs,
        submitDurationMs: submit.durationMs,
        outcome: "success",
        detail: `order placed (${submit.status})`,
      });
      return;
    }

    // Graceful API failure — toast / modal error must surface; no crash.
    await expectPageFullyLoaded(page);
    const gracefulUi = page
      .getByText(/ثبت معامله انجام نشد|تایید قیمت ممکن نشد|موجودی|خطا/)
      .first();
    await expect(gracefulUi).toBeVisible({ timeout: 15_000 });

    logFlowAnalytics({
      flow: "trade",
      page: route.path,
      ttiMs,
      submitDurationMs: submit.durationMs,
      errorCodes,
      outcome: "graceful_failure",
      detail: `submit status ${submit.status}`,
    });
  });
});
