/**
 * Adds ellipsis in the middle of a string if it exceeds a threshold length.
 * Shows the first 6 and last 6 characters with "..." in between.
 *
 * @param {string} inputString - The string to process
 * @returns {string} The original string if length < 20, otherwise a truncated version with ellipsis
 * @example
 * addMiddleEllipsis('This is a very long string that needs truncation')
 * // Returns "This i...cation"
 * addMiddleEllipsis('Short') // Returns "Short"
 */
export const addMiddleEllipsis = (inputString: string): string => {
  const thresholdLength = 20;
  const ellipsis = "...";
  const visibleCharsCount = 6;

  if (inputString.length < thresholdLength) {
    return inputString;
  }

  const startSegment = inputString.slice(0, visibleCharsCount);
  const endSegment = inputString.slice(-visibleCharsCount);
  return `${startSegment}${ellipsis}${endSegment}`;
};
