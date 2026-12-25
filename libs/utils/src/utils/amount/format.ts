/**
 * Formats a numeric amount for display using fa-IR digit grouping.
 *
 * The value is rendered with Persian locale thousands separators and up to 18
 * fractional digits (no forced trailing zeros). Non-finite values and strings
 * that cannot be coerced to a number return an empty string.
 *
 * Note: formatting goes through a JavaScript `number`, so values beyond
 * `Number.MAX_SAFE_INTEGER` may lose precision — pass a pre-rounded decimal
 * string for very large amounts.
 *
 * @param {string | number} d - The amount to format
 * @returns {string} The grouped fa-IR string, or an empty string when not finite
 * @example
 * formatAmountDisplay(1234567)   // Returns "۱٬۲۳۴٬۵۶۷"
 * formatAmountDisplay('1234.5')  // Returns "۱٬۲۳۴.۵"
 * formatAmountDisplay('abc')     // Returns ""
 */
export function formatAmountDisplay(d: string | number): string {
  const n = typeof d === "string" ? Number(d) : d;
  if (!Number.isFinite(n)) return "";
  // fa-IR uses U+066B (٫); normalize to ASCII period. Keep Persian digits/٬.
  return new Intl.NumberFormat("fa-IR", { maximumFractionDigits: 18 })
    .format(n)
    .replace(/\u066B/g, ".");
}
