/**
 * Runtime guards for the WebAuthn `options` the backend returns. The API spec
 * types them as a free `object`; these check the fields `@simplewebauthn/browser`
 * dereferences before the browser call, so a malformed payload fails here
 * with a typed result instead of deep inside the ceremony.
 *
 * The shapes below are the minimum checked, not the full
 * `PublicKeyCredential{Creation,Request}OptionsJSON`; callers cast to the
 * library type once, after the guard passes.
 */

export interface PasskeyCreationOptionsShape {
  challenge: string;
  rp: { id: string; name: string };
  user: { id: string; name: string; displayName: string };
  pubKeyCredParams: unknown[];
}

export interface PasskeyRequestOptionsShape {
  challenge: string;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.length > 0;
}

/** Every entry must carry a base64url `id`, or the browser call throws. */
function hasValidCredentialList(value: unknown): boolean {
  if (value === undefined || value === null) return true;
  if (!Array.isArray(value)) return false;
  return value.every((entry) => isNonEmptyString(asRecord(entry)?.id));
}

/**
 * @example
 * ```ts
 * isPasskeyCreationOptions({ challenge: "abc", rp: { id: "example.com", name: "Narbit" }, user: { id: "dXNlcg", name: "0912", displayName: "0912" }, pubKeyCredParams: [] }) // true
 * isPasskeyCreationOptions({ rp: { id: "example.com" } }) // false
 * ```
 */
export function isPasskeyCreationOptions(
  value: unknown
): value is PasskeyCreationOptionsShape {
  const options = asRecord(value);
  if (!options || !isNonEmptyString(options.challenge)) return false;

  const rp = asRecord(options.rp);
  if (!rp || !isNonEmptyString(rp.id) || typeof rp.name !== "string") {
    return false;
  }

  const user = asRecord(options.user);
  if (
    !user ||
    !isNonEmptyString(user.id) ||
    typeof user.name !== "string" ||
    typeof user.displayName !== "string"
  ) {
    return false;
  }

  return (
    Array.isArray(options.pubKeyCredParams) &&
    hasValidCredentialList(options.excludeCredentials)
  );
}

/**
 * @example
 * ```ts
 * isPasskeyRequestOptions({ challenge: "abc" }) // true
 * isPasskeyRequestOptions({ challenge: "" }) // false
 * ```
 */
export function isPasskeyRequestOptions(
  value: unknown
): value is PasskeyRequestOptionsShape {
  const options = asRecord(value);
  if (!options || !isNonEmptyString(options.challenge)) return false;
  return hasValidCredentialList(options.allowCredentials);
}
