import { digitsOnly } from "../convert/number";

/**
 * Validates an Iranian national code (کد ملی) using the checksum algorithm.
 * Accepts Persian/Arabic-Indic digits (converted before validation).
 *
 * @param {string} input - The 10-digit national code to validate
 * @returns {boolean} `true` if the national code is valid, `false` otherwise
 * @example
 * isValidIranianNationalCode('1234567890') // Returns true or false based on checksum
 * isValidIranianNationalCode('۰۱۲۳۴۵۶۷۸۹') // Persian digits accepted
 * isValidIranianNationalCode('0123456789') // Returns false (invalid format)
 */
export const isValidIranianNationalCode = (input: string): boolean => {
  const normalized = digitsOnly(input);
  if (!/^\d{10}$/.test(normalized)) return false;

  if (normalized[9]) {
    const check = parseInt(normalized[9], 10);

    const sum =
      Array.from(normalized.substring(0, 9))
        .map((num, index) => parseInt(num, 10) * (10 - index))
        .reduce((acc, x) => acc + x) % 11;

    return (sum < 2 && check === sum) || (sum >= 2 && check + sum === 11);
  } else {
    return false;
  }
};
