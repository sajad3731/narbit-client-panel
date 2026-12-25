/**
 * Checks if a string contains the currency code "IRR" (Iranian Rial).
 *
 * @param {string} value - The string to check
 * @returns {boolean} `true` if the string contains "IRR", `false` otherwise
 * @example
 * containsIRR('1000 IRR') // Returns true
 * containsIRR('1000 TMN') // Returns false
 */
export const containsIRR = (value: string): boolean => {
  return /IRR/.test(value);
};

/**
 * Checks if a string contains the currency code "TMN" (Toman).
 *
 * @param {string} value - The string to check
 * @returns {boolean} `true` if the string contains "TMN", `false` otherwise
 * @example
 * containsTMN('1000 TMN') // Returns true
 * containsTMN('1000 IRR') // Returns false
 */
export const containsTMN = (value: string): boolean => {
  return /TMN/.test(value);
};

/**
 * Replaces all occurrences of "TMN" with "IRR" in a string or array of strings.
 * Preserves the input type (string or string array).
 *
 * @template T - Either string or string[]
 * @param {T} value - The string or array of strings to process
 * @returns {T} The value with all "TMN" replaced with "IRR"
 * @example
 * replaceTMNWithIRR('1000 TMN') // Returns "1000 IRR"
 * replaceTMNWithIRR(['1000 TMN', '2000 TMN']) // Returns ["1000 IRR", "2000 IRR"]
 */
export const replaceTMNWithIRR = <T extends string | string[]>(value: T): T => {
  const replace = (str: string) => str.replace(/TMN/g, "IRR");
  if (Array.isArray(value)) {
    return value.map(replace) as T;
  } else {
    return replace(value) as T;
  }
};

/**
 * Replaces all occurrences of "IRR" with "TMN" in a string or array of strings.
 * Preserves the input type (string or string array).
 *
 * @template T - Either string or string[]
 * @param {T} value - The string or array of strings to process
 * @returns {T} The value with all "IRR" replaced with "TMN"
 * @example
 * replaceIRRWithTMN('1000 IRR') // Returns "1000 TMN"
 * replaceIRRWithTMN(['1000 IRR', '2000 IRR']) // Returns ["1000 TMN", "2000 TMN"]
 */
export const replaceIRRWithTMN = <T extends string | string[]>(value: T): T => {
  const replace = (str: string) => str.replace(/IRR/g, "TMN");
  if (Array.isArray(value)) {
    return value.map(replace) as T;
  } else {
    return replace(value) as T;
  }
};
