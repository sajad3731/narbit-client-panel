/**
 * Formats a number by adding comma separators for thousands.
 * Preserves decimal places if present.
 *
 * @param {string | number} value - The number to format (as string or number)
 * @returns {string} The formatted number with comma separators
 * @example
 * formatNumberWithCommas(1000000) // Returns "1,000,000"
 * formatNumberWithCommas(1234.56) // Returns "1,234.56"
 * formatNumberWithCommas('5000') // Returns "5,000"
 */
export const formatNumberWithCommas = (value: string | number): string => {
  // Convert the input to a string and split into integer and decimal parts
  const [integerPart, fractionalPart] = value.toString().split(".");

  // Add commas to the integer part
  const formattedIntegerPart = integerPart.replace(
    /\B(?=(\d{3})+(?!\d))/g,
    ","
  );

  // Return the formatted integer part and the fractional part if it exists
  return fractionalPart !== undefined
    ? `${formattedIntegerPart}.${fractionalPart}`
    : formattedIntegerPart;
};
