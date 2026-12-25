import { digitsOnly } from "../convert/number";

/**
 * Formats a bank card number by grouping digits into sets of 4 with a separator.
 * Converts Persian/Arabic-Indic digits, then removes remaining non-digit characters.
 *
 * @param {string} cardNumber - The card number to format (can include non-digit characters)
 * @param {string} [separator=' '] - The separator to use between groups (default: space)
 * @returns {string} Formatted card number with separator every 4 digits
 * @example
 * formatBankCardNumber('1234567890123456') // Returns "1234 5678 9012 3456"
 * formatBankCardNumber('1234-5678-9012-3456', '-') // Returns "1234-5678-9012-3456"
 * formatBankCardNumber('1234 5678 9012 3456') // Returns "1234 5678 9012 3456"
 */
export const formatBankCardNumber = (
  cardNumber: string,
  separator: string = " "
): string => {
  const cleanedCardNumber = digitsOnly(cardNumber);

  // Create a regular expression to match every 4 digits
  const regex = new RegExp(`(\\d{4})(?=\\d)`, "g");

  // Insert the separator after every 4 digits
  return cleanedCardNumber.replace(regex, `$1${separator}`);
};
