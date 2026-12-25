/**
 * Normalizes a search string for case-insensitive matching:
 * trim, lowercase, and unify Arabic/Persian Yeh & Kaf variants.
 */
export function normalizeSearchText(input: string): string {
  return (
    input
      .trim()
      .toLowerCase()
      // Arabic Yeh (ي) → Persian Yeh (ی)
      .replace(/\u064A/g, "\u06CC")
      // Arabic Kaf (ك) → Persian Kaf (ک)
      .replace(/\u0643/g, "\u06A9")
  );
}

/** Canonical codes treated as the Toman / Rial fiat balance. */
const TOMAN_CURRENCY_CODES = ["tmn", "irr"] as const;

/**
 * Search aliases that should match Toman (TMN) / Rial (IRR) assets.
 * Keys must already be normalizeSearchText'd.
 */
const TOMAN_SEARCH_ALIASES = new Set(
  ["tmn", "toman", "tomans", "تومان", "تومن", "irr", "irt", "rial", "ریال"].map(
    normalizeSearchText
  )
);

export type CurrencySearchFields = {
  code: string;
  persian_name?: string | null;
  english_name?: string | null;
};

function isTomanCurrencyCode(normalizedCode: string): boolean {
  return (TOMAN_CURRENCY_CODES as readonly string[]).includes(normalizedCode);
}

/**
 * Returns true when `query` should match the given currency meta.
 * Handles case-insensitive + Persian character normalization, and maps
 * toman/tmn/تومان (and related IRR aliases) onto TMN/IRR assets.
 */
export function matchesCurrencySearch(
  currency: CurrencySearchFields,
  query: string
): boolean {
  const q = normalizeSearchText(query);
  if (!q) return true;

  const code = normalizeSearchText(currency.code);
  const persianName = normalizeSearchText(currency.persian_name ?? "");
  const englishName = normalizeSearchText(currency.english_name ?? "");

  if (code.includes(q) || persianName.includes(q) || englishName.includes(q)) {
    return true;
  }

  if (isTomanCurrencyCode(code)) {
    if (TOMAN_SEARCH_ALIASES.has(q)) {
      return true;
    }
  }
  return false;
}
