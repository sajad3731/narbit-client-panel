import { test, expect, devices, type Page } from "@playwright/test";

/**
 * The iOS add-to-home-screen guide opens on the first auth-page visit in iOS
 * Safari. Nothing may hold focus in an input while it is open — on a real
 * iPhone that raises the keyboard behind the drawer and breaks the layout.
 *
 * Emulates iPhone Safari (UA + viewport + touch) in every engine that supports
 * mobile emulation, with a fresh context so the "seen" flag is unset.
 */
const iPhone = devices["iPhone 13"];

test.use({
  userAgent: iPhone.userAgent,
  viewport: iPhone.viewport,
  deviceScaleFactor: iPhone.deviceScaleFactor,
  isMobile: iPhone.isMobile,
  hasTouch: iPhone.hasTouch,
});

const GUIDE_TITLE = "وب اپلیکیشن ناربیت";
const GUIDE_CLOSE = "متوجه شدم";

async function focusedTag(page: Page): Promise<string | null> {
  return page.evaluate(() => {
    const active = document.activeElement;
    return active && active !== document.body
      ? active.tagName.toLowerCase()
      : null;
  });
}

async function expectGuideWithoutFocusedInput(page: Page, path: string) {
  await page.goto(path, { waitUntil: "domcontentloaded" });
  await expect(page.getByText(GUIDE_TITLE)).toBeVisible();
  // Give mount effects and the drawer's open animation time to steal focus.
  await page.waitForTimeout(1_000);
  expect(["input", "textarea"]).not.toContain(await focusedTag(page));
}

test.describe("PWA install guide keeps the keyboard closed", () => {
  test.skip(
    ({ browserName }) => browserName === "firefox",
    "Firefox has no mobile emulation"
  );

  test("signin: no focused input while open, phone focused after close", async ({
    page,
  }) => {
    await expectGuideWithoutFocusedInput(page, "/signin");

    await page.getByRole("button", { name: GUIDE_CLOSE }).click();
    await expect(page.getByText(GUIDE_TITLE)).toBeHidden();
    await expect(page.locator("input:focus")).toHaveCount(1);
  });

  test("signup: no focused input while open", async ({ page }) => {
    await expectGuideWithoutFocusedInput(page, "/signup");
  });

  test("forgot-password: no focused input while open", async ({ page }) => {
    await expectGuideWithoutFocusedInput(page, "/forgot-password");
  });

  test("guide is shown once per browser", async ({ page }) => {
    await expectGuideWithoutFocusedInput(page, "/signin");
    await page.reload({ waitUntil: "domcontentloaded" });
    await expect(page.locator("input:focus")).toHaveCount(1);
    await expect(page.getByText(GUIDE_TITLE)).toBeHidden();
  });
});
