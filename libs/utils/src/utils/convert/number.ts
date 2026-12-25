import Decimal from "decimal.js";

/**
 * A pre-configured Decimal instance with custom settings:
 * - Rounding mode: ROUND_DOWN (always rounds down)
 * - Minimum exponent: -18
 *
 * @type {Decimal}
 */
export const CustomDecimal = Decimal.clone({
  rounding: Decimal.ROUND_DOWN,
  toExpNeg: -18,
});

/**
 * Converts a value to a Decimal instance with optional decimal places.
 * Uses CustomDecimal configuration (rounds down, min exponent -18).
 * Treats null/undefined as 0.
 *
 * @param {string | number | null | undefined} value - The value to convert to Decimal
 * @param {number} [dp] - Optional number of decimal places to round to
 * @returns {Decimal} A Decimal instance representing the value
 * @example
 * decimalize(123.456) // Returns Decimal(123.456)
 * decimalize('123.456', 2) // Returns Decimal(123.45) - rounded down
 * decimalize(null) // Returns Decimal(0)
 */
export const decimalize = (
  value: string | number | null | undefined,
  dp?: number
): Decimal => {
  if (dp) {
    return new CustomDecimal(value || 0).toDP(dp);
  }

  return new CustomDecimal(value || 0);
};

/**
 * Array of Persian (Farsi) digits from 0 to 9 (U+06F0–U+06F9).
 *
 * @type {string[]}
 */
export const persianNumbers = [
  "۰",
  "۱",
  "۲",
  "۳",
  "۴",
  "۵",
  "۶",
  "۷",
  "۸",
  "۹",
];

/**
 * Array of Arabic-Indic digits from 0 to 9 (U+0660–U+0669).
 *
 * @type {string[]}
 */
export const arabicNumbers = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];

const DIGIT_MAP: Record<string, string> = Object.fromEntries([
  ...persianNumbers.map((digit, index) => [digit, String(index)] as const),
  ...arabicNumbers.map((digit, index) => [digit, String(index)] as const),
]);

/**
 * Converts Persian (U+06F0–U+06F9) and Arabic-Indic (U+0660–U+0669) digits
 * to English digits (0-9). Non-digit characters are left unchanged.
 *
 * @param {string} input - The string containing Persian and/or Arabic-Indic digits
 * @returns {string} The string with localized digits converted to English digits
 * @example
 * convertPersianNumberToEnglishNumber('۱۲۳۴۵') // Returns "12345"
 * convertPersianNumberToEnglishNumber('٠١٢٣٤') // Returns "01234"
 * convertPersianNumberToEnglishNumber('تعداد: ۱۲۳') // Returns "تعداد: 123"
 */
export const convertPersianNumberToEnglishNumber = (input: string): string => {
  if (typeof input !== "string") {
    return String(input ?? "");
  }
  if (input.length === 0) {
    return input;
  }

  return input.replace(/[۰-۹٠-٩]/g, (char) => DIGIT_MAP[char] ?? char);
};

/**
 * Converts Persian/Arabic-Indic digits to English, then strips all non-digit characters.
 *
 * Prefer this for numeric input handlers instead of calling `.replace(/\D/g, '')`
 * on raw user input (which would wipe Persian/Arabic digits).
 *
 * @param {string} input - Raw user input
 * @returns {string} ASCII digits only
 * @example
 * digitsOnly('۰۹۱۲-۳۴۵') // Returns "0912345"
 * digitsOnly('٠٩١٢') // Returns "0912"
 */
export const digitsOnly = (input: string): string => {
  return convertPersianNumberToEnglishNumber(input).replace(/\D/g, "");
};

/**
 * Regex pattern for `input-otp` that accepts English, Persian, and Arabic-Indic digits.
 * Pair with {@link digitsOnly} (or {@link convertPersianNumberToEnglishNumber}) in `onChange`.
 */
export const REGEXP_LOCALIZED_DIGITS = "^[0-9۰-۹٠-٩]+$";

export function toPersianDigits(value: string | number): string {
  return String(value).replace(/[0-9]/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[+d]);
}
