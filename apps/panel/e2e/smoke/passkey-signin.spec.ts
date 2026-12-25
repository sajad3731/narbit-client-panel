import { test, expect, type Page } from "@playwright/test";
import {
  PASSKEY_HINTS_KEY,
  PASSKEY_RP_ID,
  addResidentPasskey,
  addVirtualAuthenticator,
  apiError,
  fulfillJson,
  passkeyCopy,
  passkeyOrigin,
  randomChallenge,
} from "../utils/passkey";

/**
 * Sign in with a passkey on /signin. login/begin and login/finish are mocked
 * (see `utils/passkey.ts`); the OS sheet is Chromium's virtual authenticator.
 * The public features endpoint is mocked too, so `PROFILE_PASSKEY` is visible
 * unless a test says otherwise.
 *
 * Without a hint in localStorage the button opens an explainer instead of a
 * ceremony (nothing is enrolled on this browser), so every test that expects
 * a ceremony seeds one first.
 */

const ORIGIN = passkeyOrigin();
const BEGIN = "**/api/v1/auth/credentials/login/begin";
const FINISH = "**/api/v1/auth/credentials/login/finish";
const PUBLIC_FEATURES = "**/api/v1/features";
const BUTTON = "#auth-signin-passkey-btn-login";
const NO_HINT_CONTINUE = "#auth-signin-passkey-nohint-btn-continue";

/** The body is the features dict itself, keyed by feature key. */
async function mockPublicFeatures(
  page: Page,
  features: Record<string, unknown>
): Promise<void> {
  await page.route(PUBLIC_FEATURES, (route) =>
    fulfillJson(route, 200, features)
  );
}

function passkeyToggle(displayType: string): Record<string, unknown> {
  return {
    PROFILE_PASSKEY: { name: "PROFILE_PASSKEY", display_type: displayType },
  };
}

async function mockBegin(page: Page): Promise<void> {
  await page.route(BEGIN, (route) =>
    fulfillJson(route, 200, {
      options: {
        challenge: randomChallenge(),
        rpId: PASSKEY_RP_ID,
        allowCredentials: [],
        userVerification: "required",
        timeout: 60_000,
      },
      challenge: "unused-by-passkeys",
      temp_token: "e2e-temp-token",
    })
  );
}

async function seedHint(page: Page): Promise<void> {
  await page.addInitScript((key) => {
    window.localStorage.setItem(
      key,
      JSON.stringify({
        state: {
          hints: {
            "e2e-user": {
              credentialUuid: "e2e-credential",
              deviceName: "macOS · Chrome",
              enrolledAt: 0,
            },
          },
        },
        version: 0,
      })
    );
  }, PASSKEY_HINTS_KEY);
}

test.describe("passkey sign-in", () => {
  test.beforeEach(async ({ browserName, page }) => {
    test.skip(
      browserName !== "chromium",
      "Virtual authenticator is Chromium-only (CDP)"
    );
    // The VPN warning's overlay would sit on top of the button when this runs
    // from a connection outside Iran. Both probes fail to "no VPN".
    await page.route("**/network/vpn-status", (route) => route.abort());
    await page.route("**/cdn-cgi/trace", (route) => route.abort());
    await mockPublicFeatures(page, passkeyToggle("VISIBLE"));
  });

  test("explains instead of prompting when this browser has no hint", async ({
    page,
  }) => {
    await addVirtualAuthenticator(page);
    let beginCalls = 0;
    await page.route(BEGIN, async (route) => {
      beginCalls += 1;
      await route.abort();
    });

    await page.goto(`${ORIGIN}/signin`);
    await page.locator(BUTTON).click();

    await expect(page.getByText(passkeyCopy.login.noHintTitle)).toBeVisible();
    await page.locator(NO_HINT_CONTINUE).click();
    await expect(page.getByText(passkeyCopy.login.noHintTitle)).toHaveCount(0);
    await expect(page.locator('input[type="tel"]')).toBeFocused();
    expect(beginCalls).toBe(0);
  });

  test("signs in with a discoverable passkey", async ({ page }) => {
    const authenticator = await addVirtualAuthenticator(page);
    const credentialId = await addResidentPasskey(authenticator);
    await seedHint(page);
    await mockBegin(page);

    let finishBody: Record<string, unknown> | null = null;
    await page.route(FINISH, async (route) => {
      if (route.request().method() === "POST") {
        finishBody = route.request().postDataJSON() as Record<string, unknown>;
      }
      await fulfillJson(route, 200, {
        access_token: "e2e-access",
        refresh_token: "e2e-refresh",
        user_uuid: "e2e-user",
        requires_2fa: false,
      });
    });

    await page.goto(`${ORIGIN}/signin`);
    await page.locator(BUTTON).click();
    await page.waitForURL((url) => !url.pathname.startsWith("/signin"));

    expect(finishBody).toMatchObject({
      temp_token: "e2e-temp-token",
      credential_response: {
        id: credentialId,
        type: "public-key",
        response: {
          clientDataJSON: expect.any(String),
          authenticatorData: expect.any(String),
          signature: expect.any(String),
        },
      },
    });
    expect(finishBody).not.toHaveProperty("credential_id");
  });

  test("stays silent when the OS sheet is dismissed", async ({ page }) => {
    await addVirtualAuthenticator(page, { isUserVerified: false });
    await seedHint(page);
    await mockBegin(page);
    let finishCalls = 0;
    await page.route(FINISH, async (route) => {
      finishCalls += 1;
      await route.abort();
    });

    await page.goto(`${ORIGIN}/signin`);
    const button = page.locator(BUTTON);
    await button.click();

    await expect(button).toBeEnabled();
    await expect(page.getByText(passkeyCopy.login.failed)).toHaveCount(0);
    expect(finishCalls).toBe(0);
  });

  test("clears the hint when the server rejects the passkey", async ({
    page,
  }) => {
    const authenticator = await addVirtualAuthenticator(page);
    await addResidentPasskey(authenticator);
    await seedHint(page);
    await mockBegin(page);
    await page.route(FINISH, (route) =>
      fulfillJson(route, 401, apiError(401, "INVALID_CREDENTIALS"))
    );

    await page.goto(`${ORIGIN}/signin`);
    await page.locator(BUTTON).click();

    await expect(page.getByText(passkeyCopy.login.invalid)).toBeVisible();
    const stored = await page.evaluate(
      (key) => window.localStorage.getItem(key),
      PASSKEY_HINTS_KEY
    );
    expect(JSON.parse(stored ?? "{}").state?.hints ?? {}).toEqual({});
  });

  for (const [name, features] of [
    ["hidden", passkeyToggle("HIDDEN")],
    ["disabled", passkeyToggle("DISABLED")],
    ["missing", {}],
  ] as const) {
    test(`hides the button when the public toggle is ${name}`, async ({
      page,
    }) => {
      await addVirtualAuthenticator(page);
      await seedHint(page);
      await mockPublicFeatures(page, features);

      const featuresLoaded = page.waitForResponse((response) =>
        new URL(response.url()).pathname.endsWith("/api/v1/features")
      );
      await page.goto(`${ORIGIN}/signin`);
      await featuresLoaded;

      await expect(page.locator('input[type="tel"]')).toBeVisible();
      await expect(page.locator(BUTTON)).toHaveCount(0);
    });
  }

  test("hides the button when the server kill switch is on", async ({
    page,
  }) => {
    await addVirtualAuthenticator(page);
    await seedHint(page);
    await page.route(BEGIN, (route) =>
      fulfillJson(route, 403, apiError(403, "PASSKEY_DISABLED"))
    );

    await page.goto(`${ORIGIN}/signin`);
    await page.locator(BUTTON).click();

    await expect(page.getByText(passkeyCopy.login.disabled)).toBeVisible();
    await expect(page.locator(BUTTON)).toHaveCount(0);
  });
});
