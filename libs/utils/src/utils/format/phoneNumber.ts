import { digitsOnly } from "../convert/number";

/**
 * Formats a phone number to Iranian international format (+98XXXXXXXXXX).
 * Automatically handles numbers starting with '0' or missing country code.
 * Accepts Persian/Arabic-Indic digits.
 *
 * @param {string} phoneNumber - The phone number to format (can include non-numeric characters)
 * @returns {string} Formatted phone number in format +98XXXXXXXXXX
 * @throws {Error} If the resulting phone number is invalid (not 10 digits after +98)
 * @example
 * formatPhoneNumber('09123456789') // Returns "+989123456789"
 * formatPhoneNumber('9123456789')  // Returns "+989123456789"
 * formatPhoneNumber('00989123456789') // Returns "+989123456789"
 */
export const formatPhoneNumber = (phoneNumber: string): string => {
  if (phoneNumber === "") {
    return "";
  }

  let cleanedNumber = digitsOnly(phoneNumber);

  // Ensure the number starts with '98', handling '0' or missing prefix
  if (cleanedNumber.startsWith("0")) {
    cleanedNumber = cleanedNumber.substring(1);
  }
  if (!cleanedNumber.startsWith("98")) {
    cleanedNumber = "98" + cleanedNumber;
  }

  cleanedNumber = `+${cleanedNumber}`;

  if (!/^\+98\d{10}$/.test(cleanedNumber)) {
    return "";
  }

  return cleanedNumber;
};

export const formatPhoneNumberForDisplay = (phoneNumber: string): string => {
  return formatPhoneNumber(phoneNumber).replace("+98", "0");
};
