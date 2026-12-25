/**
 * Wallet QR payloads are rarely a bare address.
 *
 * Exchanges and wallets encode payment URIs — BIP21 (`bitcoin:…?amount=`),
 * EIP-681 (`ethereum:0x…@1/transfer?address=0x…&uint256=…`), TRON and others
 * follow the same `scheme:target?query` shape. Pull the address out, and the
 * destination tag when the URI carries one, so a scan fills the form the way
 * the user expects.
 */

export interface ParsedQrAddress {
  address: string;
  /** Present when the payload carried a memo/tag/destination-tag parameter. */
  tag: string | null;
}

/** Query keys different chains use for a destination tag / memo. */
const TAG_KEYS = ["dt", "tag", "memo", "memoid", "destination_tag"];

export function parseQrPayload(raw: string): ParsedQrAddress | null {
  const value = raw.trim();
  if (!value) return null;

  const schemeIndex = value.indexOf(":");
  const queryIndex = value.indexOf("?");
  // A ':' after the '?' belongs to the query, not to a scheme.
  const hasScheme =
    schemeIndex > 0 && (queryIndex === -1 || schemeIndex < queryIndex);

  if (!hasScheme) {
    return { address: stripPath(value), tag: null };
  }

  const rest = value.slice(schemeIndex + 1);
  const [targetPart, queryPart = ""] = splitOnce(rest, "?");
  const params = new URLSearchParams(queryPart);

  // EIP-681 puts the recipient in `address` when the target is a contract call.
  const fromParams = params.get("address")?.trim();
  const address = fromParams || stripPath(targetPart);
  if (!address) return null;

  const tagKey = TAG_KEYS.find((key) => params.get(key)?.trim());
  return { address, tag: tagKey ? params.get(tagKey)!.trim() : null };
}

function splitOnce(value: string, separator: string): [string, string?] {
  const index = value.indexOf(separator);
  if (index === -1) return [value];
  return [value.slice(0, index), value.slice(index + 1)];
}

/** Drops an EIP-681 chain suffix (`@1`) and function path (`/transfer`). */
function stripPath(value: string): string {
  return value.split("/")[0].split("@")[0].trim();
}
