import { test, expect } from "@playwright/test";
import { FLOW_ROUTES } from "../routes";
import { hasE2eCredentials } from "../utils/constants";
import { gotoAndMeasureTti, logFlowAnalytics } from "../utils/analytics";
import {
  expectPageFullyLoaded,
  getWindowScrollY,
  scrollWindowTo,
} from "../utils/helpers";

/**
 * Regression: switching market category tabs must NOT reset window scroll to top.
 * Coin list tabs are Next `<Link scroll={false}>` — scrollY must stay put.
 */
test.describe("markets tab scroll regression", () => {
  test.beforeEach(() => {
    test.skip(
      !hasE2eCredentials(),
      "Set E2E_PHONE and E2E_PASSWORD in apps/panel/.env.e2e"
    );
  });

  test("category tab switch keeps window scroll Y", async ({ page }) => {
    const route = FLOW_ROUTES.markets;

    const ttiMs = await gotoAndMeasureTti(page, route.path, async () => {
      await expect(page).not.toHaveURL(/\/signin/, { timeout: 20_000 });
      await expect(
        page.getByRole("heading", { name: "بازار لحظه‌ای ارزهای دیجیتال" })
      ).toBeVisible({ timeout: 20_000 });
      await expect(
        page.getByRole("heading", { name: "لیست همه ارزها" })
      ).toBeVisible({ timeout: 20_000 });
    });

    // Wait for category chips (beyond the default «همه»).
    const allTab = page.getByRole("link", { name: "همه", exact: true });
    await expect(allTab).toBeVisible({ timeout: 20_000 });

    const categoryTabs = page.locator("a[href*='category=']");
    await expect(categoryTabs.first()).toBeVisible({ timeout: 20_000 });

    // Scroll so the coin list / tabs sit mid-viewport (not already at top).
    const listHeading = page.getByRole("heading", { name: "لیست همه ارزها" });
    await listHeading.scrollIntoViewIfNeeded();
    const headingBox = await listHeading.boundingBox();
    const targetY = Math.max(
      200,
      Math.round((headingBox?.y ?? 400) + (await getWindowScrollY(page)) - 80)
    );
    const beforeScrollY = await scrollWindowTo(page, targetY);

    // If the page is too short to scroll, soft-pass with annotation.
    if (beforeScrollY < 80) {
      logFlowAnalytics({
        flow: "markets",
        page: route.path,
        ttiMs,
        outcome: "partial",
        detail: `page too short to assert scroll retention (scrollY=${beforeScrollY})`,
      });
      test.info().annotations.push({
        type: "note",
        description: "Viewport/content too short for meaningful scrollY assert",
      });
      // Still exercise a tab switch for smoke coverage.
      await categoryTabs.first().click();
      await expectPageFullyLoaded(page);
      return;
    }

    expect(beforeScrollY).toBeGreaterThanOrEqual(80);

    // Switch to first non-«همه» category.
    await categoryTabs.first().click();
    await expect(page).toHaveURL(/category=/, { timeout: 15_000 });
    await expectPageFullyLoaded(page);

    // Allow list refetch / skeleton → content without requiring exact paint.
    await page
      .waitForLoadState("networkidle", { timeout: 15_000 })
      .catch(() => undefined);

    const afterFirstSwitch = await getWindowScrollY(page);

    // Primary regression assert: must not jump back to the top.
    expect(
      afterFirstSwitch,
      `scrollY jumped to top after category switch (was ${beforeScrollY}, now ${afterFirstSwitch})`
    ).toBeGreaterThanOrEqual(beforeScrollY - 50);

    expect(
      Math.abs(afterFirstSwitch - beforeScrollY),
      `scrollY drifted too far after category switch (was ${beforeScrollY}, now ${afterFirstSwitch})`
    ).toBeLessThanOrEqual(80);

    // Switch back to «همه» and re-assert retention.
    const midScrollY = await getWindowScrollY(page);
    await allTab.click();
    await expect(page).toHaveURL(/\/markets\/?(\?.*)?$/, { timeout: 15_000 });
    await expect(page).not.toHaveURL(/category=/);
    await expectPageFullyLoaded(page);
    await page
      .waitForLoadState("networkidle", { timeout: 15_000 })
      .catch(() => undefined);

    const afterAllTab = await getWindowScrollY(page);
    expect(
      afterAllTab,
      `scrollY jumped to top after «همه» tab (was ${midScrollY}, now ${afterAllTab})`
    ).toBeGreaterThanOrEqual(midScrollY - 50);
    expect(Math.abs(afterAllTab - midScrollY)).toBeLessThanOrEqual(80);

    logFlowAnalytics({
      flow: "markets",
      page: route.path,
      ttiMs,
      outcome: "success",
      detail: `scroll retained: before=${beforeScrollY}, afterCategory=${afterFirstSwitch}, afterAll=${afterAllTab}`,
    });
  });

  test("mobile markets keeps bottom nav + safe-area while switching tabs", async ({
    page,
  }, testInfo) => {
    test.skip(
      !testInfo.project.name.includes("mobile"),
      "mobile viewport projects only"
    );

    await page.goto(FLOW_ROUTES.markets.path, {
      waitUntil: "domcontentloaded",
    });
    await expect(page).not.toHaveURL(/\/signin/, { timeout: 20_000 });
    await expectPageFullyLoaded(page);

    const bottomNav = page.getByRole("navigation", { name: "ناوبری اصلی" });
    await expect(bottomNav).toBeVisible({ timeout: 15_000 });
    await expect(bottomNav).toHaveClass(/safe-area-inset-bottom/);

    const categoryTabs = page.locator("a[href*='category=']");
    if ((await categoryTabs.count()) > 0) {
      await categoryTabs.first().click();
      await expectPageFullyLoaded(page);
      await expect(bottomNav).toBeVisible();
      await expect(bottomNav).toHaveClass(/safe-area-inset-bottom/);
    }
  });
});
