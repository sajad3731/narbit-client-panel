import path from "node:path";
import {
  test,
  expect,
  type Browser,
  type BrowserContext,
  type Page,
  type TestInfo,
} from "@playwright/test";
import { hasE2eCredentials } from "../utils/constants";
import {
  PASSKEY_RP_ID,
  addVirtualAuthenticator,
  apiError,
  base64url,
  countCredentials,
  fulfillJson,
  passkeyCopy,
  passkeyOrigin,
  randomChallenge,
  storageStateForPasskeyOrigin,
} from "../utils/passkey";

/**
 * Passkey management (/profile/security/passkeys) on a real signed-in
 * session. The features response is patched so PROFILE_PASSKEY is VISIBLE,
 * and the passkey endpoints are mocked so `rp.id` can be `localhost`
 * (see `utils/passkey.ts`); the authenticator is Chromium's virtual one.
 */

const ORIGIN = passkeyOrigin();
const AUTH_FILE = path.join(__dirname, "..", ".auth", "user.json");
const PAGE_PATH = "/profile/security/passkeys";
const PASSWORD = "E2e-passkey-1";
const DEVICE_NAME = "E2E device";

interface MockCredential {
  auth_credential_uuid: string;
  credential_type: "PASSKEY";
  device_name: string | null;
  status_type: "ACTIVE";
  created_at: string;
  last_used_at: string | null;
}

interface PasskeyApiMock {
  credentials: MockCredential[];
  calls: { begin: number; finish: number };
  finishBody: Record<string, unknown> | null;
  revokeBody: Record<string, unknown> | null;
}

function credential(uuid: string, deviceName: string): MockCredential {
  return {
    auth_credential_uuid: uuid,
    credential_type: "PASSKEY",
    device_name: deviceName,
    status_type: "ACTIVE",
    created_at: "2026-10-01T10:00:00Z",
    last_used_at: null,
  };
}

async function mockPasskeyApi(
  page: Page,
  initial: MockCredential[] = []
): Promise<PasskeyApiMock> {
  const mock: PasskeyApiMock = {
    credentials: [...initial],
    calls: { begin: 0, finish: 0 },
    finishBody: null,
    revokeBody: null,
  };

  await page.route(/\/api\/v1\/users\/[^/]+\/features(\?|$)/, async (route) => {
    const response = await route.fetch();
    // The body is the features dict itself, keyed by feature key.
    const json = (await response.json()) as Record<string, unknown>;
    json.PROFILE_PASSKEY = {
      name: "PROFILE_PASSKEY",
      display_type: "VISIBLE",
    };
    await route.fulfill({ response, json });
  });

  await page.route(/\/api\/v1\/users\/[^/]+\/verify-password$/, (route) => {
    if (route.request().method() !== "POST") {
      return fulfillJson(route, 204, null);
    }
    const body = route.request().postDataJSON() as { password?: string };
    return body.password === PASSWORD
      ? fulfillJson(route, 200, { signature: "e2e-signature", expires_in: 300 })
      : fulfillJson(route, 400, apiError(400, "INVALID_CURRENT_PASSWORD"));
  });

  await page.route(/\/credentials\/passkey\/registration\/begin$/, (route) => {
    if (route.request().method() === "POST") mock.calls.begin += 1;
    return fulfillJson(route, 200, {
      options: {
        challenge: randomChallenge(),
        rp: { id: PASSKEY_RP_ID, name: "Narbit" },
        user: {
          id: base64url(Buffer.from("e2e-user")),
          name: "e2e",
          displayName: "e2e",
        },
        pubKeyCredParams: [
          { type: "public-key", alg: -7 },
          { type: "public-key", alg: -257 },
        ],
        authenticatorSelection: {
          authenticatorAttachment: "platform",
          residentKey: "required",
          userVerification: "required",
        },
        excludeCredentials: [],
        timeout: 60_000,
      },
      temp_token: "e2e-temp-token",
    });
  });

  await page.route(/\/credentials\/passkey\/registration\/finish$/, (route) => {
    if (route.request().method() !== "POST") {
      return fulfillJson(route, 204, null);
    }
    mock.calls.finish += 1;
    mock.finishBody = route.request().postDataJSON() as Record<string, unknown>;
    const added = credential(
      `e2e-credential-${mock.calls.finish}`,
      String(mock.finishBody.device_name ?? "")
    );
    mock.credentials.push(added);
    return fulfillJson(route, 200, added);
  });

  // List (GET …/credentials?…) and revoke (DELETE …/credentials/{uuid}).
  await page.route(
    /\/api\/v1\/users\/[^/]+\/credentials(\/[^/?]+)?(\?|$)/,
    (route) => {
      const request = route.request();
      if (request.method() === "DELETE") {
        const uuid = new URL(request.url()).pathname.split("/").pop();
        mock.revokeBody = request.postDataJSON() as Record<string, unknown>;
        mock.credentials = mock.credentials.filter(
          (item) => item.auth_credential_uuid !== uuid
        );
        return fulfillJson(route, 200, {});
      }
      return fulfillJson(route, 200, {
        items: mock.credentials,
        total: mock.credentials.length,
      });
    }
  );

  return mock;
}

const openContexts: BrowserContext[] = [];

/** A context on `passkeyOrigin()` carrying the project's device and session. */
async function openPasskeyPage(
  browser: Browser,
  testInfo: TestInfo
): Promise<Page> {
  const { viewport, userAgent, deviceScaleFactor, isMobile, hasTouch, locale } =
    testInfo.project.use;
  const context = await browser.newContext({
    viewport,
    userAgent,
    deviceScaleFactor,
    isMobile,
    hasTouch,
    locale,
    baseURL: ORIGIN,
    storageState: storageStateForPasskeyOrigin(AUTH_FILE),
  });
  openContexts.push(context);
  return context.newPage();
}

test.describe("passkey management", () => {
  test.beforeEach(({ browserName }) => {
    test.skip(
      !hasE2eCredentials(),
      "Set E2E_PHONE and E2E_PASSWORD in apps/panel/.env.e2e"
    );
    test.skip(
      browserName !== "chromium",
      "Virtual authenticator is Chromium-only (CDP)"
    );
  });

  test.afterEach(async () => {
    await Promise.all(openContexts.splice(0).map((context) => context.close()));
  });

  test("enrolls a passkey and lists it", async ({ browser }, testInfo) => {
    const page = await openPasskeyPage(browser, testInfo);
    const authenticator = await addVirtualAuthenticator(page);
    const mock = await mockPasskeyApi(page);

    await page.goto(PAGE_PATH);
    await page.locator("#profile-security-passkey-btn-open-enroll").click();
    await page
      .locator("#profile-security-passkey-enroll-input-enter-password")
      .fill(PASSWORD);
    await page
      .locator("#profile-security-passkey-enroll-btn-edit-device-name")
      .click();
    await page
      .locator("#profile-security-passkey-enroll-input-device-name")
      .fill(DEVICE_NAME);
    await page.locator("#profile-security-passkey-enroll-btn-submit").click();

    await expect(page.getByText(passkeyCopy.enroll.successTitle)).toBeVisible();
    await page.locator("#profile-security-passkey-enroll-btn-done").click();
    await expect(page.getByText(DEVICE_NAME)).toBeVisible();
    await expect(
      page.getByText(passkeyCopy.thisDevice as string)
    ).toBeVisible();
    expect(await countCredentials(authenticator)).toBe(1);
    expect(mock.finishBody).toMatchObject({
      temp_token: "e2e-temp-token",
      device_name: DEVICE_NAME,
      credential_response: {
        type: "public-key",
        response: {
          clientDataJSON: expect.any(String),
          attestationObject: expect.any(String),
        },
      },
    });
  });

  test("rejects a wrong password before starting the ceremony", async ({
    browser,
  }, testInfo) => {
    const page = await openPasskeyPage(browser, testInfo);
    await addVirtualAuthenticator(page);
    const mock = await mockPasskeyApi(page);

    await page.goto(PAGE_PATH);
    await page.locator("#profile-security-passkey-btn-open-enroll").click();
    await page
      .locator("#profile-security-passkey-enroll-input-enter-password")
      .fill("wrong-password");
    await page.locator("#profile-security-passkey-enroll-btn-submit").click();

    // The mock's message_fa is the code itself, which the UI shows verbatim.
    await expect(page.getByText("INVALID_CURRENT_PASSWORD")).toBeVisible();
    expect(mock.calls.begin).toBe(0);
  });

  test("says so and keeps the form when the OS sheet is dismissed", async ({
    browser,
  }, testInfo) => {
    const page = await openPasskeyPage(browser, testInfo);
    await addVirtualAuthenticator(page, { isUserVerified: false });
    const mock = await mockPasskeyApi(page);

    await page.goto(PAGE_PATH);
    await page.locator("#profile-security-passkey-btn-open-enroll").click();
    await page
      .locator("#profile-security-passkey-enroll-input-enter-password")
      .fill(PASSWORD);
    const submit = page.locator("#profile-security-passkey-enroll-btn-submit");
    await submit.click();

    await expect(page.getByText(passkeyCopy.enroll.cancelled)).toBeVisible();
    await expect(submit).toBeEnabled();
    await expect(submit).toHaveText(passkeyCopy.enroll.retry);
    await expect(page.getByText(passkeyCopy.enroll.failed)).toHaveCount(0);
    expect(mock.calls.begin).toBe(1);
    expect(mock.calls.finish).toBe(0);
  });

  test("revokes a passkey with the password signature", async ({
    browser,
  }, testInfo) => {
    const page = await openPasskeyPage(browser, testInfo);
    await addVirtualAuthenticator(page);
    const mock = await mockPasskeyApi(page, [
      credential("e2e-existing", "Old laptop"),
    ]);

    await page.goto(PAGE_PATH);
    await expect(page.getByText("Old laptop")).toBeVisible();
    await page
      .locator("#profile-security-passkey-list-btn-open-revoke-e2e-existing")
      .click();
    await page
      .locator("#profile-security-passkey-revoke-input-enter-password")
      .fill(PASSWORD);
    await page.locator("#profile-security-passkey-revoke-btn-confirm").click();

    await expect(page.getByText(passkeyCopy.revoke.success)).toBeVisible();
    await expect(page.getByText("Old laptop")).toHaveCount(0);
    expect(mock.revokeBody).toEqual({ signature: "e2e-signature" });
  });
});
