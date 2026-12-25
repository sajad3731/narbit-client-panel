import { test, expect, type BrowserContext, type Page } from "@playwright/test";

/**
 * PWA smoke coverage: manifest, offline fallback, retry, and the cache-content
 * assertion.
 *
 * The service worker only registers when the build was made with
 * NEXT_PUBLIC_ENABLE_SW=1, so the worker-dependent tests skip otherwise rather
 * than fail — a default local build legitimately has no worker.
 */

/**
 * Must match what the BUILD was made with, not just the test process — the flag
 * is inlined into the bundle at build time. Setting it here against a build made
 * without it makes these tests fail rather than skip, which is the intended
 * behaviour: a silent skip would hide a genuine registration regression.
 */
const SW_BUILD = process.env.NEXT_PUBLIC_ENABLE_SW === "1";

/**
 * Waits until a service worker is actually controlling the page.
 *
 * Registration happens in a mount effect, so the app has to hydrate first —
 * checking straight after `domcontentloaded` races the effect and reports a
 * false negative. Then `clients.claim()` in the worker's activate handler takes
 * over the existing page, which is a second async hop.
 */
async function waitForController(page: Page): Promise<boolean> {
  await page.waitForLoadState("networkidle");

  try {
    await page.waitForFunction(
      async () => {
        if (!("serviceWorker" in navigator)) return false;
        const registration = await navigator.serviceWorker.getRegistration();
        return Boolean(registration?.active);
      },
      undefined,
      { timeout: 20_000 }
    );
    await page.waitForFunction(
      () => navigator.serviceWorker.controller !== null,
      undefined,
      { timeout: 10_000 }
    );
    return true;
  } catch {
    return false;
  }
}

/**
 * Goes offline only once the page is interactive.
 *
 * Cutting the network at `domcontentloaded` stalls chunk loading, so React
 * never hydrates, no handler is bound, and a click on the retry button does
 * nothing — which looks like a product bug but is purely a harness race.
 * Waiting for the offline banner is both the hydration gate and a real
 * assertion: it only renders once `useOnlineStatus` has mounted its listeners.
 */
async function goOffline(page: Page, context: BrowserContext): Promise<void> {
  await page.waitForLoadState("networkidle");
  await context.setOffline(true);
  await expect(page.getByText(/اتصال اینترنت برقرار نیست/).first()).toBeVisible(
    {
      timeout: 15_000,
    }
  );
}

test.describe("pwa manifest", () => {
  test("serves a valid manifest with resolvable icons", async ({
    page,
    request,
  }) => {
    const response = await request.get("/manifest.webmanifest");
    expect(response.ok()).toBeTruthy();

    const manifest = await response.json();
    expect(manifest.name).toBeTruthy();
    expect(manifest.start_url).toBe("/");
    expect(manifest.display).toBe("standalone");
    expect(manifest.dir).toBe("rtl");
    expect(manifest.lang).toBe("fa");

    // A maskable icon that 404s is worse than none — the launcher falls back to
    // a generic glyph and the app looks unbranded on the home screen.
    const maskable = manifest.icons.filter(
      (icon: { purpose?: string }) => icon.purpose === "maskable"
    );
    expect(maskable.length).toBeGreaterThan(0);

    for (const icon of manifest.icons as Array<{ src: string }>) {
      const iconResponse = await request.get(icon.src);
      expect(iconResponse.status(), `${icon.src} should resolve`).toBe(200);
    }

    await page.goto("/signin", { waitUntil: "domcontentloaded" });
    await expect(page.locator('link[rel="manifest"]')).toHaveCount(1);
  });

  test("serves /sw.js uncached", async ({ request }) => {
    const response = await request.get("/sw.js");
    expect(response.ok()).toBeTruthy();

    // Update detection is a byte-diff of this file. A cached copy means the
    // diff is always empty and clients silently pin to an old build.
    const cacheControl = response.headers()["cache-control"] ?? "";
    expect(cacheControl).toContain("no-cache");

    expect(await response.text()).toContain("const VERSION =");
  });

  test("/api/health answers 204 and is never cached", async ({ request }) => {
    const response = await request.get("/api/health");
    expect(response.status()).toBe(204);
    expect(response.headers()["cache-control"] ?? "").toContain("no-store");
  });
});

test.describe("offline page", () => {
  test("renders directly with the retry control", async ({ page }) => {
    await page.goto("/offline", { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("heading").first()).toBeVisible();
    await expect(
      page.getByRole("button", { name: /تلاش دوباره/ })
    ).toBeVisible();
  });

  test("retry while still offline keeps the user on the page", async ({
    page,
    context,
  }) => {
    await page.goto("/offline", { waitUntil: "domcontentloaded" });
    await goOffline(page, context);

    await page.getByRole("button", { name: /تلاش دوباره/ }).click();

    // The probe fails, so it must neither navigate nor clear the message.
    await expect(page.getByText(/هنوز اتصال برقرار نیست/)).toBeVisible({
      timeout: 15_000,
    });
    expect(new URL(page.url()).pathname).toBe("/offline");

    await context.setOffline(false);
  });
});

test.describe("service worker", () => {
  test.skip(
    !SW_BUILD,
    "set NEXT_PUBLIC_ENABLE_SW=1 for BOTH the build and this run"
  );

  test("serves the offline fallback for a failed navigation", async ({
    page,
    context,
  }) => {
    await page.goto("/signin", { waitUntil: "domcontentloaded" });
    expect(await waitForController(page)).toBeTruthy();

    await context.setOffline(true);
    await page.goto("/wallet", { waitUntil: "domcontentloaded" });

    const retry = page.getByRole("button", { name: /تلاش دوباره/ });
    await expect(retry).toBeVisible({ timeout: 15_000 });

    // The shell paints immediately. Next then refetches the RSC payload and,
    // if that rejection is treated as an app error, replaces this page with
    // خطای 500 a few seconds later. It has to stay the offline page.
    await page.waitForTimeout(6_000);
    await expect(page.getByRole("heading", { name: "خطای 500" })).toHaveCount(
      0
    );
    await expect(retry).toBeVisible();

    await context.setOffline(false);
  });

  /**
   * The assertion that must never go red.
   *
   * If this fails, account data is sitting in Cache Storage where it survives
   * logout and is readable by any script on the origin. That is a security
   * regression, not a flaky test — do not retry it away, and do not relax it
   * without re-reading docs/PWA.md §1.
   */
  test("never stores API responses or cross-origin data", async ({ page }) => {
    await page.goto("/signin", { waitUntil: "domcontentloaded" });
    expect(await waitForController(page)).toBeTruthy();
    // Second load exercises the cache-first paths now that the worker controls.
    await page.reload({ waitUntil: "networkidle" });

    const offenders = await page.evaluate(async () => {
      const found: string[] = [];
      for (const name of await caches.keys()) {
        const cache = await caches.open(name);
        for (const request of await cache.keys()) {
          const url = new URL(request.url);
          if (url.origin !== location.origin) {
            found.push(`cross-origin in ${name}: ${request.url}`);
          }
          if (url.pathname.startsWith("/api/")) {
            found.push(`api path in ${name}: ${url.pathname}`);
          }
        }
      }
      return found;
    });

    expect(offenders, offenders.join("\n")).toEqual([]);
  });
});
