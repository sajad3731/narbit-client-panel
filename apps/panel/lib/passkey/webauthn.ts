"use client";

/**
 * Passkey (WebAuthn) browser calls.
 *
 * WEB-ONLY. The only module that reaches `navigator.credentials` (through
 * `@simplewebauthn/browser`, which owns the base64url ↔ ArrayBuffer
 * conversion). The app WebView keeps the native biometric bridge instead, so
 * every passkey surface is also gated on `!isNativeApp()`.
 *
 * Results mirror `BiometricBridgeFailure`: `{ ok: true, value }` or
 * `{ ok: false, cancelled, code }`, and `cancelled` stays silent at the UI.
 * The server-side contract is in docs/PASSKEY_LOGIN.md.
 */

import {
  browserSupportsWebAuthn,
  platformAuthenticatorIsAvailable,
  startAuthentication,
  startRegistration,
  type AuthenticationResponseJSON,
  type PublicKeyCredentialCreationOptionsJSON,
  type PublicKeyCredentialRequestOptionsJSON,
  type RegistrationResponseJSON,
} from "@simplewebauthn/browser";
import {
  classifyWebAuthnError,
  isPasskeyCreationOptions,
  isPasskeyRequestOptions,
  type PasskeyCeremony,
  type PasskeyFailureCode,
} from "@narbit/utils";
import { isNativeApp } from "@/lib/native";
import { reportPasskeySecurityError } from "./telemetry";

export type { PasskeyFailureCode } from "@narbit/utils";

export type PasskeyResult<T> =
  | { ok: true; value: T }
  | { ok: false; cancelled: boolean; code: PasskeyFailureCode };

const UNSUPPORTED = {
  ok: false,
  cancelled: false,
  code: "unsupported",
} as const;

/** Thrown when the server's `options` are not WebAuthn options at all. */
export class PasskeyOptionsError extends Error {
  constructor(ceremony: PasskeyCeremony) {
    super(`Malformed passkey ${ceremony} options from the server`);
    this.name = "PasskeyOptionsError";
  }
}

/**
 * WebAuthn exists and the page is a secure context (HTTPS or localhost; a LAN
 * IP is not). Synchronous, so it is false during SSR — render passkey
 * surfaces after mount.
 */
export function isPasskeySupported(): boolean {
  return (
    typeof window !== "undefined" &&
    window.isSecureContext &&
    !isNativeApp() &&
    browserSupportsWebAuthn()
  );
}

/** A built-in authenticator (Face ID, Touch ID, Windows Hello, Android) exists. */
export async function isPlatformPasskeyAvailable(): Promise<boolean> {
  if (!isPasskeySupported()) return false;
  try {
    return await platformAuthenticatorIsAvailable();
  } catch {
    return false;
  }
}

/** Narrows the spec's free `object` once, at the boundary. */
export function toCreationOptions(
  options: unknown
): PublicKeyCredentialCreationOptionsJSON {
  if (!isPasskeyCreationOptions(options)) {
    throw new PasskeyOptionsError("create");
  }
  return options as unknown as PublicKeyCredentialCreationOptionsJSON;
}

/** Narrows the spec's free `object` once, at the boundary. */
export function toRequestOptions(
  options: unknown
): PublicKeyCredentialRequestOptionsJSON {
  if (!isPasskeyRequestOptions(options)) {
    throw new PasskeyOptionsError("get");
  }
  return options;
}

function failure(
  err: unknown,
  ceremony: PasskeyCeremony,
  rpId: string | undefined
): PasskeyResult<never> {
  const classified = classifyWebAuthnError(err, ceremony);
  if (classified.code === "security") reportPasskeySecurityError(err, rpId);
  return { ok: false, ...classified };
}

/** OS sheet to create a passkey. Returns the response `registration/finish` takes. */
export async function createPasskey(
  options: PublicKeyCredentialCreationOptionsJSON
): Promise<PasskeyResult<RegistrationResponseJSON>> {
  if (!isPasskeySupported()) return UNSUPPORTED;
  try {
    return {
      ok: true,
      value: await startRegistration({ optionsJSON: options }),
    };
  } catch (err) {
    return failure(err, "create", options.rp.id);
  }
}

/**
 * OS sheet to sign in with a passkey. `mediation: "conditional"` is the
 * autofill variant (phase 2); phase 1 always passes nothing.
 */
export async function getPasskeyAssertion(
  options: PublicKeyCredentialRequestOptionsJSON,
  mediation?: "conditional"
): Promise<PasskeyResult<AuthenticationResponseJSON>> {
  if (!isPasskeySupported()) return UNSUPPORTED;
  try {
    return {
      ok: true,
      value: await startAuthentication({
        optionsJSON: options,
        useBrowserAutofill: mediation === "conditional",
      }),
    };
  } catch (err) {
    return failure(err, "get", options.rpId);
  }
}

interface UnknownCredentialOptions {
  rpId: string;
  credentialId: string;
}

/** The WebAuthn Signal API (Chrome 132+); absent from lib.dom as of TS 5.x. */
type SignalCapablePublicKeyCredential = typeof PublicKeyCredential & {
  signalUnknownCredential?: (
    options: UnknownCredentialOptions
  ) => Promise<void>;
};

function signalApi(): SignalCapablePublicKeyCredential | null {
  if (typeof PublicKeyCredential === "undefined") return null;
  const ctor = PublicKeyCredential as SignalCapablePublicKeyCredential;
  return typeof ctor.signalUnknownCredential === "function" ? ctor : null;
}

/**
 * Whether this browser can tell the authenticator that a passkey is gone, so
 * the credential is removed from the device (or password manager) too. Only
 * ever true for a passkey created in this same browser: the signal reaches
 * the authenticator that holds it, nothing else.
 */
export function canSignalPasskeyRemoved(): boolean {
  return isPasskeySupported() && signalApi() !== null;
}

/**
 * After the server revoked a passkey, ask the authenticator to drop it. The
 * browser ignores an `rpId` that does not match the page, so this is a no-op
 * on the wrong host rather than an error. Resolves to whether the signal was
 * sent.
 */
export async function signalPasskeyRemoved(
  options: UnknownCredentialOptions
): Promise<boolean> {
  const api = signalApi();
  if (!api?.signalUnknownCredential) return false;
  try {
    await api.signalUnknownCredential(options);
    return true;
  } catch {
    return false;
  }
}
