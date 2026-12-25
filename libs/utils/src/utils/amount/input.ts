import type Decimal from "decimal.js";
import {
  convertPersianNumberToEnglishNumber,
  decimalize,
} from "../convert/number";
import { parseAmountInput } from "./parse";

/**
 * Normalizes a raw amount string typed by the user into a clean numeric
 * string, capped to a maximum number of decimal places.
 *
 * The function:
 * - Converts Persian digits to English and the Persian decimal mark (`٫`) to `.`
 * - Strips grouping separators and any non-numeric characters
 * - Removes redundant leading zeros (keeping a single `0` before a decimal point)
 * - Caps the fractional part to `maxDecimals` digits
 * - Preserves a trailing dot mid-typing (e.g. `"12."`) when decimals are allowed
 *
 * Intended for `onChange` handlers of amount inputs so the displayed value
 * always stays valid while the user is typing.
 *
 * @param {string} raw - The raw input value
 * @param {number} maxDecimals - Maximum allowed fractional digits (0 = integer only)
 * @returns {string} The normalized numeric string (empty string when no digits remain)
 * @example
 * normalizeAmountInput('۱۲۳٫۴۵', 2) // Returns "123.45"
 * normalizeAmountInput('1,234.5678', 2) // Returns "1234.56"
 * normalizeAmountInput('00012', 2) // Returns "12"
 * normalizeAmountInput('12.', 2) // Returns "12." (mid-typing)
 * normalizeAmountInput('12.5', 0) // Returns "12" (no decimals allowed)
 */
export function normalizeAmountInput(raw: string, maxDecimals: number): string {
  const normalized = convertPersianNumberToEnglishNumber(raw)
    .replace(/[٫]/g, ".")
    .replace(/,/g, "")
    .replace(/[^\d.]/g, "");
  if (!normalized) return "";

  const hasTrailingDot = normalized.endsWith(".");
  const [intRaw = "", ...fractionParts] = normalized.split(".");
  const intPart = intRaw.replace(/^0+(?=\d)/, "");

  if (!fractionParts.length) {
    return hasTrailingDot && maxDecimals > 0 ? `${intPart || "0"}.` : intPart;
  }
  if (maxDecimals <= 0) {
    return intPart;
  }

  const fraction = fractionParts.join("").slice(0, maxDecimals);
  if (!fraction) {
    return hasTrailingDot ? `${intPart || "0"}.` : intPart;
  }

  return `${intPart || "0"}.${fraction}`;
}

/**
 * Parses a user-entered amount string into a positive {@link Decimal}, or
 * `null` when the value is not a usable positive number yet.
 *
 * Accepts grouped and Persian-formatted input. Returns `null` for blank input,
 * an incomplete decimal still being typed (trailing dot), unparseable values,
 * or any amount less than or equal to zero — making it convenient for guarding
 * validation and submit logic.
 *
 * @param {string} raw - The raw amount string
 * @returns {Decimal | null} A positive Decimal, or null when not yet valid
 * @example
 * parsePositiveAmount('1,234.5') // Returns Decimal(1234.5)
 * parsePositiveAmount('۱۲۳')     // Returns Decimal(123)
 * parsePositiveAmount('12.')     // Returns null (incomplete)
 * parsePositiveAmount('0')       // Returns null (not positive)
 * parsePositiveAmount('')        // Returns null
 */
export function parsePositiveAmount(raw: string): Decimal | null {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.endsWith(".")) {
    return null;
  }

  try {
    const amount = decimalize(parseAmountInput(trimmed));
    if (amount.lte(0)) {
      return null;
    }
    return amount;
  } catch {
    return null;
  }
}
