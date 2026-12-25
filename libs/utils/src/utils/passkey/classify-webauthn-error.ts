/**
 * Why a passkey ceremony failed, as the UI needs to know it.
 *
 * - `user_cancel` — the OS sheet was dismissed or timed out. Stay silent.
 * - `unsupported` — no WebAuthn, or not a secure context.
 * - `already_registered` — this authenticator already holds a passkey for the
 *   account (`excludeCredentials` matched).
 * - `security` — RP ID does not match the page's domain. A deployment bug.
 * - `unknown` — anything else.
 */
export type PasskeyFailureCode =
  | "user_cancel"
  | "unsupported"
  | "already_registered"
  | "security"
  | "unknown";

export interface PasskeyFailure {
  code: PasskeyFailureCode;
  /** User dismissed the prompt — callers stay quiet. */
  cancelled: boolean;
}

export type PasskeyCeremony = "create" | "get";

const CANCEL_NAMES: ReadonlySet<string> = new Set([
  "NotAllowedError",
  "AbortError",
]);

const SECURITY_CODES: ReadonlySet<string> = new Set([
  "ERROR_INVALID_RP_ID",
  "ERROR_INVALID_DOMAIN",
]);

function readString(value: unknown, key: string): string | undefined {
  if (!value || typeof value !== "object") return undefined;
  const field = (value as Record<string, unknown>)[key];
  return typeof field === "string" ? field : undefined;
}

/**
 * Maps a thrown value from `@simplewebauthn/browser` (a `WebAuthnError` with a
 * `code`, whose `name` is the underlying `DOMException` name) or a raw
 * `DOMException` to a {@link PasskeyFailure}.
 *
 * `NotAllowedError` covers dismissal and the OS sheet's own timeout, so it is
 * always a cancel. `InvalidStateError` means "already registered" only on
 * `create`; on `get` it has no such meaning.
 *
 * @example
 * ```ts
 * classifyWebAuthnError({ name: "NotAllowedError", code: "ERROR_PASSTHROUGH_SEE_CAUSE_PROPERTY" })
 * // { code: "user_cancel", cancelled: true }
 * classifyWebAuthnError({ name: "SecurityError", code: "ERROR_INVALID_RP_ID" })
 * // { code: "security", cancelled: false }
 * ```
 */
export function classifyWebAuthnError(
  error: unknown,
  ceremony: PasskeyCeremony = "create"
): PasskeyFailure {
  const code = readString(error, "code");
  const name = readString(error, "name");

  if (code === "ERROR_CEREMONY_ABORTED" || (name && CANCEL_NAMES.has(name))) {
    return { code: "user_cancel", cancelled: true };
  }
  if (
    code === "ERROR_AUTHENTICATOR_PREVIOUSLY_REGISTERED" ||
    (ceremony === "create" && name === "InvalidStateError")
  ) {
    return { code: "already_registered", cancelled: false };
  }
  if ((code && SECURITY_CODES.has(code)) || name === "SecurityError") {
    return { code: "security", cancelled: false };
  }
  return { code: "unknown", cancelled: false };
}
