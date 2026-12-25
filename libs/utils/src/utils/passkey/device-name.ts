const FALLBACK_DEVICE_NAME = "Web browser";

/** Order matters: iPad/iPhone UAs also say "Mac OS X", Android ones say "Linux". */
const OS_RULES: ReadonlyArray<readonly [RegExp, string]> = [
  [/iPhone/, "iPhone"],
  [/iPad/, "iPad"],
  [/Android/, "Android"],
  [/CrOS/, "ChromeOS"],
  [/Windows/, "Windows"],
  [/Macintosh|Mac OS X/, "macOS"],
  [/Linux/, "Linux"],
];

/** Order matters: Edge, Opera and Samsung UAs also say "Chrome" and "Safari". */
const BROWSER_RULES: ReadonlyArray<readonly [RegExp, string]> = [
  [/EdgiOS|EdgA|Edg\//, "Edge"],
  [/OPR\/|OPiOS/, "Opera"],
  [/SamsungBrowser/, "Samsung Internet"],
  [/Firefox|FxiOS/, "Firefox"],
  [/Chrome|CriOS|Chromium/, "Chrome"],
  [/Safari/, "Safari"],
];

function match(
  userAgent: string,
  rules: ReadonlyArray<readonly [RegExp, string]>
): string | null {
  for (const [pattern, label] of rules) {
    if (pattern.test(userAgent)) return label;
  }
  return null;
}

/**
 * Default label for a new passkey, derived from the user agent. The user can
 * edit it before saving; the server stores it and the passkey list shows it.
 * Never returns an empty string.
 *
 * @example
 * ```ts
 * passkeyDeviceName("Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1")
 * // "iPhone · Safari"
 * passkeyDeviceName("") // "Web browser"
 * ```
 */
export function passkeyDeviceName(
  userAgent: string | null | undefined
): string {
  const ua = userAgent ?? "";
  const os = match(ua, OS_RULES);
  const browser = match(ua, BROWSER_RULES);
  if (os && browser) return `${os} · ${browser}`;
  return os ?? browser ?? FALLBACK_DEVICE_NAME;
}
