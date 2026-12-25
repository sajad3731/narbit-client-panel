"use client";

/**
 * Biometric login — native bridge calls and Persian copy.
 *
 * APP-ONLY. The sensor, the private key, and the stored credential id live in
 * the React Native shell. This module never touches biometric data itself: it
 * asks the bridge to sign server challenges. Whether a credential is still
 * accepted is the backend's decision (`search` / `login/finish`); the device
 * record is only a cache of "this install has a key".
 *
 * Two ids, never the same value:
 * - `credentialId` = standard base64 of SHA-256 over the raw public-key bytes.
 *   Login finish sends it as `credential_id`.
 * - `credentialUuid` = server `auth_credential_uuid`. Revoke and credential
 *   search use it.
 *
 * Wire shapes (camelCase, matching `getBiometricInfo`): see docs/BIOMETRIC_LOGIN.md.
 */

import {
  getNativeBridge,
  hasBiometricKeyMethods,
  isNativeApp,
  waitForNativeBridge,
  type BiometricCredentialQuery,
  type BiometricCredentialRef,
  type BiometricKeyRegistrationRequest,
  type BiometricSignRequest,
  type NativeBridge,
} from "./native-app";

/** Sensor kind reported by the shell (`Narbit-App/src/services/biometric.ts`). */
export type BiometryKind = "fingerprint" | "face" | "iris" | "none";

export interface BiometricCapability {
  hasHardware: boolean;
  isEnrolled: boolean;
  kind: BiometryKind;
  /** Hardware present, a biometric enrolled, and the kind is known. */
  isAvailable: boolean;
  /**
   * Stable per-install id from the shell. Null on older shells that only
   * report the sensor.
   */
  deviceUuid: string | null;
  /** Shell implements key registration / signing, not just a pass/fail prompt. */
  supportsKeys: boolean;
}

export const BIOMETRIC_UNAVAILABLE: BiometricCapability = {
  hasHardware: false,
  isEnrolled: false,
  kind: "none",
  isAvailable: false,
  deviceUuid: null,
  supportsKeys: false,
};

function toKind(value: unknown): BiometryKind {
  return value === "fingerprint" || value === "face" || value === "iris"
    ? value
    : "none";
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object") return null;
  return value as Record<string, unknown>;
}

function readString(
  record: Record<string, unknown>,
  key: string
): string | null {
  const value = record[key];
  return typeof value === "string" && value.length > 0 ? value : null;
}

/**
 * Ask the shell what the device supports. Resolves to
 * `BIOMETRIC_UNAVAILABLE` in a browser, on an older shell without the
 * `getBiometricInfo` method, or on any bridge error.
 */
export async function getBiometricCapability(): Promise<BiometricCapability> {
  if (!isNativeApp()) return BIOMETRIC_UNAVAILABLE;

  const bridge = await waitForNativeBridge();
  if (!bridge?.getBiometricInfo) return BIOMETRIC_UNAVAILABLE;

  try {
    const raw = asRecord(await bridge.getBiometricInfo());
    if (!raw) return BIOMETRIC_UNAVAILABLE;

    const kind = toKind(raw.kind);
    const hasHardware = Boolean(raw.hasHardware);
    const isEnrolled = Boolean(raw.isEnrolled);
    return {
      hasHardware,
      isEnrolled,
      kind,
      isAvailable: hasHardware && isEnrolled && kind !== "none",
      deviceUuid: readString(raw, "deviceUuid"),
      supportsKeys: hasBiometricKeyMethods(bridge),
    };
  } catch {
    return BIOMETRIC_UNAVAILABLE;
  }
}

/* -------------------------------------------------------------------------- */
/* Key operations                                                             */
/* -------------------------------------------------------------------------- */

/**
 * Why a key operation failed. `user_cancel` is silent at the UI. `no_credential`
 * and `key_invalidated` mean the device record should be dropped.
 */
export type BiometricBridgeCode =
  | "user_cancel"
  | "not_enrolled"
  | "no_credential"
  | "key_invalidated"
  | "unknown";

export interface BiometricBridgeFailure {
  ok: false;
  /** User dismissed the prompt — callers stay quiet. */
  cancelled: boolean;
  code: BiometricBridgeCode;
  message: string;
}

const PROMPT_FAILED = "احراز هویت انجام نشد. دوباره تلاش کنید.";

function toCode(value: unknown): BiometricBridgeCode {
  switch (value) {
    case "user_cancel":
    case "not_enrolled":
    case "no_credential":
    case "key_invalidated":
    case "unknown":
      return value;
    default:
      return "unknown";
  }
}

function failure(raw: unknown): BiometricBridgeFailure {
  const record = asRecord(raw);
  // No payload, or a "success" that is missing required fields, is a real
  // failure — never a silent dismissal.
  if (!record || record.status === "success") {
    return {
      ok: false,
      cancelled: false,
      code: "unknown",
      message: PROMPT_FAILED,
    };
  }
  const message = readString(record, "message") ?? "";
  const code = toCode(record.code);
  // A dismissal is `user_cancel`, or the empty message older prompts send
  // when they have no code. A named code (no_credential, …) is never silent.
  const cancelled =
    code === "user_cancel" || (message === "" && code === "unknown");
  return {
    ok: false,
    cancelled,
    code: cancelled && code === "unknown" ? "user_cancel" : code,
    message: message || PROMPT_FAILED,
  };
}

function isSuccess(raw: unknown): Record<string, unknown> | null {
  const record = asRecord(raw);
  if (!record || record.status !== "success") return null;
  return record;
}

async function bridgeOrNull(): Promise<Partial<NativeBridge> | null> {
  return getNativeBridge() ?? (await waitForNativeBridge());
}

export type BiometricKeyResult =
  | {
      ok: true;
      publicKey: string;
      signature: string;
      algorithm: string;
      deviceUuid: string;
    }
  | BiometricBridgeFailure;

/**
 * OS prompt, then create a biometric-bound key and sign `challenge` with it.
 * The key is not a login credential until `saveBiometricCredential` stores the
 * server id — and the shell must not keep a key when the user cancels.
 */
export async function registerBiometricKey(
  request: BiometricKeyRegistrationRequest
): Promise<BiometricKeyResult> {
  const bridge = await bridgeOrNull();
  if (!bridge?.registerBiometricKey) return failure(null);

  try {
    const raw = await bridge.registerBiometricKey(request);
    const record = isSuccess(raw);
    if (!record) return failure(raw);
    const publicKey = readString(record, "publicKey");
    const signature = readString(record, "signature");
    const deviceUuid = readString(record, "deviceUuid");
    if (!publicKey || !signature || !deviceUuid) return failure(raw);
    return {
      ok: true,
      publicKey,
      signature,
      algorithm: readString(record, "algorithm") ?? "",
      deviceUuid,
    };
  } catch {
    return failure(null);
  }
}

export type BiometricSignResult =
  | {
      ok: true;
      signature: string;
      /** `base64(SHA256(public_key_bytes))`, not the server uuid. */
      credentialId: string;
      deviceUuid: string;
      algorithm: string;
    }
  | BiometricBridgeFailure;

/** OS prompt, then sign `challenge` with the key already on this device. */
export async function signBiometricChallenge(
  request: BiometricSignRequest
): Promise<BiometricSignResult> {
  const bridge = await bridgeOrNull();
  if (!bridge?.signBiometricChallenge) return failure(null);

  try {
    const raw = await bridge.signBiometricChallenge(request);
    const record = isSuccess(raw);
    if (!record) return failure(raw);
    const signature = readString(record, "signature");
    const credentialId = readString(record, "credentialId");
    if (!signature || !credentialId) return failure(raw);
    return {
      ok: true,
      signature,
      credentialId,
      deviceUuid: readString(record, "deviceUuid") ?? "",
      algorithm: readString(record, "algorithm") ?? "",
    };
  } catch {
    return failure(null);
  }
}

/** Both ids cached on the device after a successful registration. */
export interface StoredBiometricCredential {
  userUuid: string;
  /** `base64(SHA256(public_key_bytes))`. */
  credentialId: string;
  /** Server `auth_credential_uuid`. */
  credentialUuid: string;
  deviceUuid: string;
  algorithm: string;
  createdAt: number | null;
}

/**
 * Login's `credential_id`: standard base64 of SHA-256 over the raw public-key
 * bytes. `publicKey` is itself standard base64 of those bytes (Ed25519: the
 * raw 32-byte key, not SPKI).
 *
 * Hashed locally. `crypto.subtle` is absent when the dev shell loads the panel
 * over plain HTTP (`10.0.2.2`, a LAN address), so SubtleCrypto throws here
 * and registration never stores a credential id.
 */
export function credentialIdFromPublicKey(publicKey: string): string {
  return encodeStandardBase64(sha256(decodeStandardBase64(publicKey)));
}

function decodeStandardBase64(value: string): Uint8Array<ArrayBuffer> {
  const stripped = value
    .replace(/\s/g, "")
    .replace(/-/g, "+")
    .replace(/_/g, "/");
  const padding = "=".repeat((4 - (stripped.length % 4)) % 4);
  const binary = atob(stripped + padding);
  // Explicit ArrayBuffer: `new Uint8Array(length)` is ArrayBufferLike and is
  // not a BufferSource.
  const bytes = new Uint8Array(new ArrayBuffer(binary.length));
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function encodeStandardBase64(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i] ?? 0);
  }
  return btoa(binary);
}

function rotr(value: number, bits: number): number {
  return (value >>> bits) | (value << (32 - bits));
}

/** SHA-256, independent of SubtleCrypto. Output is 32 bytes. */
function sha256(data: Uint8Array): Uint8Array<ArrayBuffer> {
  const K = new Uint32Array([
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1,
    0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3,
    0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786,
    0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147,
    0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13,
    0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b,
    0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a,
    0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208,
    0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ]);

  const bitLength = data.length * 8;
  const paddedLength = ((data.length + 9 + 63) >> 6) << 6;
  const padded = new Uint8Array(new ArrayBuffer(paddedLength));
  padded.set(data);
  padded[data.length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(paddedLength - 4, bitLength >>> 0, false);

  let h0 = 0x6a09e667;
  let h1 = 0xbb67ae85;
  let h2 = 0x3c6ef372;
  let h3 = 0xa54ff53a;
  let h4 = 0x510e527f;
  let h5 = 0x9b05688c;
  let h6 = 0x1f83d9ab;
  let h7 = 0x5be0cd19;
  const w = new Uint32Array(64);

  for (let offset = 0; offset < paddedLength; offset += 64) {
    for (let i = 0; i < 16; i += 1) {
      w[i] = view.getUint32(offset + i * 4, false);
    }
    for (let i = 16; i < 64; i += 1) {
      const w15 = w[i - 15] ?? 0;
      const w2 = w[i - 2] ?? 0;
      const s0 = rotr(w15, 7) ^ rotr(w15, 18) ^ (w15 >>> 3);
      const s1 = rotr(w2, 17) ^ rotr(w2, 19) ^ (w2 >>> 10);
      w[i] = ((w[i - 16] ?? 0) + s0 + (w[i - 7] ?? 0) + s1) >>> 0;
    }

    let a = h0;
    let b = h1;
    let c = h2;
    let d = h3;
    let e = h4;
    let f = h5;
    let g = h6;
    let h = h7;
    for (let i = 0; i < 64; i += 1) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + (K[i] ?? 0) + (w[i] ?? 0)) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;
      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }

    h0 = (h0 + a) >>> 0;
    h1 = (h1 + b) >>> 0;
    h2 = (h2 + c) >>> 0;
    h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0;
    h5 = (h5 + f) >>> 0;
    h6 = (h6 + g) >>> 0;
    h7 = (h7 + h) >>> 0;
  }

  const out = new Uint8Array(new ArrayBuffer(32));
  const outView = new DataView(out.buffer);
  outView.setUint32(0, h0, false);
  outView.setUint32(4, h1, false);
  outView.setUint32(8, h2, false);
  outView.setUint32(12, h3, false);
  outView.setUint32(16, h4, false);
  outView.setUint32(20, h5, false);
  outView.setUint32(24, h6, false);
  outView.setUint32(28, h7, false);
  return out;
}

/**
 * The device-side record, or null when this install has no credential (or the
 * `userUuid` filter does not match the one that was registered).
 */
export async function getStoredBiometricCredential(
  query?: BiometricCredentialQuery
): Promise<StoredBiometricCredential | null> {
  const bridge = await bridgeOrNull();
  if (!bridge?.getBiometricCredential) return null;

  try {
    const record = isSuccess(await bridge.getBiometricCredential(query));
    if (!record) return null;
    const userUuid = readString(record, "userUuid");
    const credentialId = readString(record, "credentialId");
    const credentialUuid = readString(record, "credentialUuid");
    if (!userUuid || !credentialId || !credentialUuid) return null;
    const createdAt = record.createdAt;
    return {
      userUuid,
      credentialId,
      credentialUuid,
      deviceUuid: readString(record, "deviceUuid") ?? "",
      algorithm: readString(record, "algorithm") ?? "",
      createdAt: typeof createdAt === "number" ? createdAt : null,
    };
  } catch {
    return null;
  }
}

function acknowledged(raw: unknown): boolean {
  if (raw === true) return true;
  const record = asRecord(raw);
  if (!record) return false;
  return record.status === "success" || record.ok === true;
}

/** Attach `credentialId` and `credentialUuid` to the key from `registerBiometricKey`. */
export async function saveBiometricCredential(
  request: BiometricCredentialRef
): Promise<boolean> {
  const bridge = await bridgeOrNull();
  if (!bridge?.saveBiometricCredential) return false;
  try {
    return acknowledged(await bridge.saveBiometricCredential(request));
  } catch {
    return false;
  }
}

/** Delete the device key and its credential id. Missing record is success. */
export async function removeBiometricCredential(
  query?: BiometricCredentialQuery
): Promise<boolean> {
  const bridge = await bridgeOrNull();
  if (!bridge?.removeBiometricCredential) return false;
  try {
    return acknowledged(await bridge.removeBiometricCredential(query));
  } catch {
    return false;
  }
}

/* -------------------------------------------------------------------------- */
/* Copy                                                                       */
/* -------------------------------------------------------------------------- */

export interface BiometricCopy {
  /** Row label in the security menu, and the login-button caption. */
  menuTitle: string;
  /** Enable page heading. */
  enableTitle: string;
  /** Enable page hint under the heading. */
  enableHint: string;
  /** Shown while the OS prompt is up. */
  scanningTitle: string;
  /** Disable sheet, step 1 heading. */
  activeTitle: string;
  /** Disable sheet, step 1 question. */
  activeQuestion: string;
  /** Disable sheet, step 2 heading. */
  disableTitle: string;
  /** Toast after a successful enable. */
  enabledToast: string;
  /** Toast after a successful disable. */
  disabledToast: string;
  /**
   * Login failed because the server no longer accepts this device's key.
   * Shown after the device record is deleted; the user signs in with password.
   */
  credentialInvalid: string;
}

const FACE_COPY: BiometricCopy = {
  menuTitle: "ورود با اسکن چهره",
  enableTitle: "فعال‌سازی ورود با اسکن چهره",
  enableHint: "برای فعال‌سازی رمز عبور خود را وارد کنید.",
  scanningTitle: "در حال اسکن چهره...",
  activeTitle: "ورود با اسکن چهره فعال است.",
  activeQuestion: "آیا میخواهید ورود با اسکن چهره را غیر فعال کنید؟",
  disableTitle: "غیرفعال سازی ورود با اسکن چهره",
  enabledToast: "ورود با اسکن چهره فعال شد.",
  disabledToast: "ورود با اسکن چهره غیرفعال شد.",
  credentialInvalid:
    "ورود با اسکن چهره دیگر معتبر نیست. پس از ورود، آن را دوباره فعال کنید.",
};

const FINGERPRINT_COPY: BiometricCopy = {
  menuTitle: "ورود با اثر انگشت",
  enableTitle: "فعال‌سازی ورود با اثر انگشت",
  enableHint: "برای فعال‌سازی رمز عبور خود را وارد کنید.",
  scanningTitle: "اثر انگشت خود را روی سنسور قرار دهید.",
  activeTitle: "ورود با اثر انگشت فعال است.",
  activeQuestion: "آیا میخواهید ورود با اثر انگشت را غیر فعال کنید؟",
  disableTitle: "غیرفعال سازی ورود با اثر انگشت",
  enabledToast: "ورود با اثر انگشت فعال شد.",
  disabledToast: "ورود با اثر انگشت غیرفعال شد.",
  credentialInvalid:
    "ورود با اثر انگشت دیگر معتبر نیست. پس از ورود، آن را دوباره فعال کنید.",
};

/** Iris devices get the fingerprint wording — there is no iris design. */
export function getBiometricCopy(kind: BiometryKind): BiometricCopy {
  return kind === "face" ? FACE_COPY : FINGERPRINT_COPY;
}
