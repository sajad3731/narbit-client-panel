const PERSIAN_INT_FORMATTER = new Intl.NumberFormat("fa-IR", {
  maximumFractionDigits: 0,
});

const PERSIAN_PERCENT_FORMATTER = new Intl.NumberFormat("fa-IR", {
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

const PERSIAN_USDT_FORMATTER = new Intl.NumberFormat("fa-IR", {
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

export function parseNumericString(
  value: string | null | undefined
): number | null {
  if (value == null || value.trim() === "") {
    return null;
  }
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

export function formatIrtAmount(
  value: string | null | undefined,
  fallback = "۰"
): string {
  const numeric = parseNumericString(value);
  if (numeric == null) {
    return fallback;
  }
  return PERSIAN_INT_FORMATTER.format(Math.abs(numeric));
}

export function formatSignedIrtAmount(
  value: string | null | undefined
): string {
  const numeric = parseNumericString(value);
  if (numeric == null || numeric === 0) {
    return "۰";
  }
  const sign = numeric > 0 ? "+ " : "- ";
  return `${sign}${PERSIAN_INT_FORMATTER.format(Math.abs(numeric))}`;
}

/** Replace Persian decimal separator (U+066B) with ASCII period; keep digits/٪. */
function normalizeFaDecimal(formatted: string): string {
  return formatted.replace(/\u066B/g, ".");
}

export function formatSignedPercent(value: string | null | undefined): string {
  const numeric = parseNumericString(value);
  if (numeric == null || numeric === 0) {
    return "۰٪";
  }
  const sign = numeric > 0 ? "+" : "-";
  return `${sign}${normalizeFaDecimal(PERSIAN_PERCENT_FORMATTER.format(Math.abs(numeric)))}٪`;
}

export function formatUsdtAmount(
  value: string | null | undefined,
  fallback = "۰"
): string {
  const numeric = parseNumericString(value);
  if (numeric == null) {
    return fallback;
  }
  return normalizeFaDecimal(PERSIAN_USDT_FORMATTER.format(Math.abs(numeric)));
}
