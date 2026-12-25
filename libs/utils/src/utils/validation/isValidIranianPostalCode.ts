import { digitsOnly } from "../convert/number";

/**
 * Iranian postal code (کد پستی) format validation.
 * Pattern: 10 digits, no 4 consecutive identical digits; specific digit rules per position.
 * Accepts Persian/Arabic-Indic digits (converted before validation).
 *
 * @param input - The 10-digit postal code to validate
 * @returns `true` if the postal code format is valid, `false` otherwise
 */
export function isValidIranianPostalCode(input: string): boolean {
  const normalized = digitsOnly(input);
  if (!/^\d{10}$/.test(normalized)) return false;
  return /^(?!(\d)\1{3})[13-9]{4}[1346-9][013-9]{5}$/.test(normalized);
}
