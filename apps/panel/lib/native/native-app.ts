"use client";

/**
 * Native-shell detection and bridge access.
 *
 * The panel is served both as a plain website and inside the Narbit React
 * Native WebView shell (`Narbit-App`). Features that need device hardware —
 * biometric login above all — exist ONLY inside that shell, so every such
 * surface must be gated on `isNativeApp()`.
 *
 * Wire contract (kept in lockstep with
 * `Narbit-App/src/features/webview/data/injectedScripts.ts`):
 *   - `window.isNarbitMobileApp`  → boolean marker, set before content loads
 *   - `window.NarbitNative`       → { isApp, platform, appVersion }
 *   - `window.NargoldBridge`      → promise-returning native methods
 *     (biometric key methods are optional; older shells omit them)
 *   - `window.ReactNativeWebView` → raw react-native-webview transport
 *   - `NargoldBridgeReady` (document) / `narbit-native-ready` (window) events
 *
 * The injected script runs in `injectedJavaScriptBeforeContentLoaded`, so the
 * globals are normally present at first paint. The ready events exist for the
 * race where a navigation re-injects after hydration.
 */

export type NativePlatform = "ios" | "android" | "unknown";

export interface NativeAppInfo {
  isApp: boolean;
  platform: NativePlatform;
  appVersion: string;
}

/** Arguments for `registerBiometricKey` (OS prompt + new key pair). */
export interface BiometricKeyRegistrationRequest {
  challenge: string;
  userUuid: string;
}

/**
 * Both ids stored next to the device key after registration.
 *
 * `credentialId` is `base64(SHA256(public_key_bytes))` — the value
 * `login/finish` sends as `credential_id`.
 * `credentialUuid` is the server `auth_credential_uuid` — revoke and the
 * credentials list use it. They are not interchangeable.
 */
export interface BiometricCredentialRef {
  userUuid: string;
  credentialId: string;
  credentialUuid: string;
}

/** Arguments for `signBiometricChallenge`. `userUuid` limits which key is used. */
export interface BiometricSignRequest {
  challenge: string;
  userUuid?: string;
}

/**
 * Lookup/removal filter. Omit `userUuid` to address the single credential
 * stored on this install (the login screen does not know the account yet).
 */
export interface BiometricCredentialQuery {
  userUuid?: string;
}

/**
 * Native methods exposed on `window.NargoldBridge` by the RN shell.
 *
 * The five `*Biometric*` key methods are optional: shells that only implement
 * `getBiometricInfo` / `validateFingerprint` still load, and the panel hides
 * biometric login until `hasBiometricKeyMethods` is true.
 */
export interface NativeBridge {
  validateFingerprint: () => Promise<unknown>;
  getBiometricInfo: () => Promise<unknown>;
  registerBiometricKey: (
    request: BiometricKeyRegistrationRequest
  ) => Promise<unknown>;
  saveBiometricCredential: (
    request: BiometricCredentialRef
  ) => Promise<unknown>;
  signBiometricChallenge: (request: BiometricSignRequest) => Promise<unknown>;
  getBiometricCredential: (
    request?: BiometricCredentialQuery
  ) => Promise<unknown>;
  removeBiometricCredential: (
    request?: BiometricCredentialQuery
  ) => Promise<unknown>;
  callSupport: (phoneNumber: string) => Promise<unknown>;
  mailSupport: (email: string) => Promise<unknown>;
  redirectUrl: (url: string) => Promise<unknown>;
  shareReferralLink: (link: string) => Promise<unknown>;
  pasteClipboard: () => Promise<unknown>;
  setTheme: (theme: "LIGHT" | "DARK") => Promise<unknown>;
}

/**
 * True when this shell can create, sign with, and delete a biometric key.
 * Older shells expose only the pass/fail prompt and must not show the feature.
 */
export function hasBiometricKeyMethods(
  bridge: Partial<NativeBridge> | null
): boolean {
  return Boolean(
    bridge?.registerBiometricKey &&
    bridge?.saveBiometricCredential &&
    bridge?.signBiometricChallenge &&
    bridge?.getBiometricCredential &&
    bridge?.removeBiometricCredential
  );
}

interface NativeWindow {
  isNarbitMobileApp?: boolean;
  NarbitNative?: { isApp?: boolean; platform?: string; appVersion?: string };
  NargoldBridge?: Partial<NativeBridge>;
  ReactNativeWebView?: { postMessage?: (msg: string) => void };
}

function nativeWindow(): NativeWindow | null {
  if (typeof window === "undefined") return null;
  return window as unknown as NativeWindow;
}

/**
 * True when the panel is rendered inside the Narbit app WebView.
 *
 * Reads several independent signals because each can be missing on its own:
 * the explicit marker is the contract, `NargoldBridge` proves the bridge is
 * installed, and `ReactNativeWebView` is react-native-webview's own global
 * (present even if our injection failed). Browser-only visitors match none.
 *
 * Never call during server render — it always returns false there, which would
 * hydrate a browser-shaped tree into a WebView. Gate on `useIsClient()` (or use
 * `useIsNativeApp()`, which does it for you).
 */
export function isNativeApp(): boolean {
  const w = nativeWindow();
  if (!w) return false;
  return Boolean(
    w.isNarbitMobileApp ||
    w.NarbitNative?.isApp ||
    w.NargoldBridge ||
    w.ReactNativeWebView?.postMessage
  );
}

/** Shell identity, or a browser-shaped default outside the app. */
export function getNativeAppInfo(): NativeAppInfo {
  const w = nativeWindow();
  if (!w || !isNativeApp()) {
    return { isApp: false, platform: "unknown", appVersion: "" };
  }
  const raw = w.NarbitNative?.platform;
  const platform: NativePlatform =
    raw === "ios" || raw === "android" ? raw : "unknown";
  return {
    isApp: true,
    platform,
    appVersion: w.NarbitNative?.appVersion ?? "",
  };
}

/** The injected bridge, or null when running in a plain browser. */
export function getNativeBridge(): Partial<NativeBridge> | null {
  return nativeWindow()?.NargoldBridge ?? null;
}

/**
 * Resolve once the bridge is installed, or `null` after `timeoutMs`.
 * Resolves immediately when the bridge is already there (the common case).
 */
export function waitForNativeBridge(
  timeoutMs = 3000
): Promise<Partial<NativeBridge> | null> {
  const existing = getNativeBridge();
  if (existing) return Promise.resolve(existing);
  if (typeof window === "undefined" || !isNativeApp()) {
    return Promise.resolve(null);
  }

  return new Promise((resolve) => {
    let settled = false;
    const finish = (value: Partial<NativeBridge> | null) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      document.removeEventListener("NargoldBridgeReady", onReady);
      window.removeEventListener("narbit-native-ready", onReady);
      resolve(value);
    };
    const onReady = () => finish(getNativeBridge());
    const timer = setTimeout(() => finish(getNativeBridge()), timeoutMs);

    document.addEventListener("NargoldBridgeReady", onReady);
    window.addEventListener("narbit-native-ready", onReady);
  });
}
