/**
 * Passkey (WebAuthn) module — web and PWA only.
 *
 * `webauthn.ts` is the only caller of `navigator.credentials`. Every passkey
 * surface renders only when the `PROFILE_PASSKEY` toggle (public signed out,
 * private signed in) is visible and `usePasskeySupport()` says so; the app
 * WebView keeps the native biometric flow in `lib/native`.
 */

export {
  createPasskey,
  getPasskeyAssertion,
  isPasskeySupported,
  isPlatformPasskeyAvailable,
  toCreationOptions,
  toRequestOptions,
  canSignalPasskeyRemoved,
  signalPasskeyRemoved,
  PasskeyOptionsError,
} from "./webauthn";
export type { PasskeyFailureCode, PasskeyResult } from "./webauthn";

export { usePasskeySupport } from "./use-passkey-support";
export type { PasskeySupport } from "./use-passkey-support";

export { usePasskeys } from "./use-passkeys";
export type {
  PasskeyEnrollFailure,
  PasskeyEnrollOutcome,
  PasskeyEnrollPhase,
  PasskeyRevokeFailure,
  PasskeyRevokeOutcome,
} from "./use-passkeys";

export {
  usePasskeyStore,
  useHasPasskeyHint,
  useLatestPasskeyHint,
} from "./passkey-store";
export type { PasskeyHint } from "./passkey-store";

export { trackPasskey } from "./telemetry";

export {
  markPasskeyNudgePending,
  shouldShowPasskeyNudge,
  markPasskeyNudgeSeen,
} from "./nudge";
export { usePasskeyNudge, dismissPasskeyNudge } from "./use-passkey-nudge";
export type { PasskeyEvent } from "./telemetry";

export { passkeyDeviceName } from "@narbit/utils";
export { PasskeyDeviceIcon } from "./device-icon";

export { usePasskeyAvailability } from "./use-passkey-availability";
export type { PasskeyAvailability } from "./use-passkey-availability";

export { passkeyMessages } from "./messages";
export type { PasskeyMessages } from "./messages";
