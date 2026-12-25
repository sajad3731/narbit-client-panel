import { decimalize } from "../convert/number";

/**
 * Fallback number of decimal places used when a tick size is missing,
 * blank, or cannot be parsed. Matches the maximum precision supported by
 * the amount inputs across the app.
 *
 * @type {number}
 */
export const INPUT_DECIMAL_FALLBACK = 18;

/**
 * Derives the number of decimal places allowed for an amount from a market
 * tick size string.
 *
 * - A tick size of `1` or greater means whole units only (0 decimals).
 * - A fractional tick size (e.g. `"0.001"`) yields the count of significant
 *   fractional digits (trailing zeros are ignored, so `"0.0010"` → 3).
 * - Missing, empty, or unparseable values fall back to
 *   {@link INPUT_DECIMAL_FALLBACK}.
 *
 * @param {string} [tickSize] - The market tick size as a decimal string
 * @returns {number} The number of decimal places the amount input should allow
 * @example
 * getTickSizeDecimals('0.01')   // Returns 2
 * getTickSizeDecimals('0.0010') // Returns 3
 * getTickSizeDecimals('1')      // Returns 0
 * getTickSizeDecimals('5')      // Returns 0
 * getTickSizeDecimals(undefined) // Returns 18 (INPUT_DECIMAL_FALLBACK)
 */
export function getTickSizeDecimals(tickSize?: string): number {
  if (!tickSize) return INPUT_DECIMAL_FALLBACK;
  const trimmed = tickSize.trim();
  if (!trimmed) return INPUT_DECIMAL_FALLBACK;

  try {
    const tick = decimalize(trimmed);
    if (tick.gte(1)) return 0;
    return tick.dp();
  } catch {
    return INPUT_DECIMAL_FALLBACK;
  }
}
