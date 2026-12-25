import {
  convertPersianNumberToEnglishNumber,
  decimalize,
} from "../convert/number";

/**
 * Removes locale grouping separators from a numeric string.
 *
 * Handles regular spaces, non-breaking/narrow/RTL marks, the ASCII comma,
 * the Persian thousands separator (`٬`), and the apostrophe grouping mark.
 *
 * @param {string} raw - The raw numeric string
 * @returns {string} The string with all grouping separators removed
 */
export function stripAmountGrouping(raw: string): string {
  return raw.replace(/[\s\u00A0\u202F\u200F]/g, "").replace(/[,٬']/g, "");
}

/**
 * Parses a formatted amount string into a plain decimal string suitable for
 * API payloads.
 *
 * Accepts grouped and Persian-formatted input: Persian digits are converted to
 * English, the Persian decimal mark (`٫`) becomes `.`, and grouping separators
 * are stripped. Returns the canonical decimal string via {@link decimalize}, or
 * `"0"` for blank or unparseable input.
 *
 * @param {string} raw - The formatted amount string
 * @returns {string} A normalized decimal string (e.g. `"1234.5"`), or `"0"`
 * @example
 * parseAmountInput('1,234.5') // Returns "1234.5"
 * parseAmountInput('۱۲۳٫۴۵')   // Returns "123.45"
 * parseAmountInput('۱٬۲۳۴')     // Returns "1234"
 * parseAmountInput('abc')      // Returns "0"
 * parseAmountInput('')         // Returns "0"
 */
export function parseAmountInput(raw: string): string {
  const normalized = stripAmountGrouping(
    convertPersianNumberToEnglishNumber(raw.replace(/٫/g, "."))
  ).trim();
  if (!normalized) return "0";
  try {
    return decimalize(normalized).toFixed();
  } catch {
    return "0";
  }
}
