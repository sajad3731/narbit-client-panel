import { generateKeyPairSync, randomBytes } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type {
  BrowserContextOptions,
  CDPSession,
  Page,
  Route,
} from "@playwright/test";
import { PANEL_ORIGIN } from "./constants";

/**
 * Passkey E2E helpers — Chromium only (CDP `WebAuthn` domain).
 *
 * The passkey endpoints are mocked. Server-side verification is the
 * backend's job; what these specs cover is the panel's half of the ceremony:
 * options in, the browser call, the right body out, and the UI per outcome.
 * Mocking also lets `rp.id` equal the page's hostname, which a shared
 * backend's RP ID never does for a local run.
 */

/** Key the Zustand store persists under (`lib/passkey/passkey-store.ts`). */
export const PASSKEY_HINTS_KEY = "narbit-passkey-hints";

/**
 * WebAuthn rejects IP addresses as RP IDs, so passkey specs browse the panel
 * on `localhost` instead of the default `127.0.0.1` origin (same server).
 */
export function passkeyOrigin(): string {
  const url = new URL(PANEL_ORIGIN);
  if (url.hostname === "127.0.0.1") url.hostname = "localhost";
  return url.origin;
}

export const PASSKEY_RP_ID = new URL(passkeyOrigin()).hostname;

/** The fa strings the UI renders (`profile.json` → `passkey`). */
export const passkeyCopy = (
  JSON.parse(
    fs.readFileSync(
      path.join(
        __dirname,
        "../../../../libs/i18n/locales/fa/panel/profile.json"
      ),
      "utf8"
    )
  ) as {
    passkey: {
      enroll: Record<string, string>;
      revoke: Record<string, string>;
      login: Record<string, string>;
    } & Record<string, unknown>;
  }
).passkey;

export function base64url(bytes: Buffer): string {
  return bytes.toString("base64url");
}

export function randomChallenge(): string {
  return base64url(randomBytes(32));
}

export interface VirtualAuthenticator {
  cdp: CDPSession;
  authenticatorId: string;
}

/**
 * A platform authenticator with resident keys and user verification, so
 * `platformAuthenticatorIsAvailable()` is true. `isUserVerified: false` makes
 * every ceremony fail with `NotAllowedError` — the "user cancelled" path.
 */
export async function addVirtualAuthenticator(
  page: Page,
  options: { isUserVerified?: boolean } = {}
): Promise<VirtualAuthenticator> {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("WebAuthn.enable");
  const { authenticatorId } = await cdp.send(
    "WebAuthn.addVirtualAuthenticator",
    {
      options: {
        protocol: "ctap2",
        transport: "internal",
        hasResidentKey: true,
        hasUserVerification: true,
        isUserVerified: options.isUserVerified ?? true,
        automaticPresenceSimulation: true,
      },
    }
  );
  return { cdp, authenticatorId };
}

/**
 * Plant a discoverable passkey for `PASSKEY_RP_ID`, as if enrolled earlier.
 * Returns its base64url credential id.
 */
export async function addResidentPasskey(
  { cdp, authenticatorId }: VirtualAuthenticator,
  userHandle = "e2e-user"
): Promise<string> {
  const { privateKey } = generateKeyPairSync("ec", { namedCurve: "P-256" });
  const credentialId = randomBytes(16);
  await cdp.send("WebAuthn.addCredential", {
    authenticatorId,
    credential: {
      credentialId: credentialId.toString("base64"),
      isResidentCredential: true,
      rpId: PASSKEY_RP_ID,
      privateKey: privateKey
        .export({ format: "der", type: "pkcs8" })
        .toString("base64"),
      userHandle: Buffer.from(userHandle).toString("base64"),
      signCount: 0,
    },
  });
  return base64url(credentialId);
}

export async function countCredentials({
  cdp,
  authenticatorId,
}: VirtualAuthenticator): Promise<number> {
  const { credentials } = await cdp.send("WebAuthn.getCredentials", {
    authenticatorId,
  });
  return credentials.length;
}

/** The API host is another origin: answer preflights and allow the panel. */
function corsHeaders(route: Route): Record<string, string> {
  const origin = route.request().headers()["origin"] ?? passkeyOrigin();
  return {
    "access-control-allow-origin": origin,
    "access-control-allow-credentials": "true",
    "access-control-allow-headers": "*",
    "access-control-allow-methods": "GET,POST,DELETE,OPTIONS",
  };
}

/** Fulfil a mocked API call (or its preflight) with a JSON body. */
export async function fulfillJson(
  route: Route,
  status: number,
  body: unknown
): Promise<void> {
  if (route.request().method() === "OPTIONS") {
    await route.fulfill({ status: 204, headers: corsHeaders(route) });
    return;
  }
  await route.fulfill({
    status,
    headers: corsHeaders(route),
    contentType: "application/json",
    body: JSON.stringify(body),
  });
}

/** Backend error envelope (`docs/API_ERRORS.md`). */
export function apiError(status: number, code: string) {
  return {
    error: code,
    detail: {
      code,
      message_en: code,
      message_fa: code,
      http_status: status,
    },
  };
}

/**
 * Re-key a saved `storageState` from the default `127.0.0.1` origin to
 * `passkeyOrigin()`, so the authenticated session (tokens in localStorage)
 * carries over to the hostname WebAuthn accepts.
 */
export function storageStateForPasskeyOrigin(
  storageStatePath: string
): BrowserContextOptions["storageState"] {
  const from = new URL(PANEL_ORIGIN);
  const to = new URL(passkeyOrigin());
  const state = JSON.parse(fs.readFileSync(storageStatePath, "utf8")) as {
    cookies: Array<{ domain: string }>;
    origins: Array<{ origin: string }>;
  };
  return {
    cookies: state.cookies.map((cookie) =>
      cookie.domain === from.hostname
        ? { ...cookie, domain: to.hostname }
        : cookie
    ),
    origins: state.origins.map((entry) =>
      entry.origin === from.origin ? { ...entry, origin: to.origin } : entry
    ),
  } as BrowserContextOptions["storageState"];
}
