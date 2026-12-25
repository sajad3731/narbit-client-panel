import { decimalize, formatIrt, getTickSizeDecimals } from "@narbit/utils";

export function formatFaNumber(
  value: number,
  maximumFractionDigits = 0
): string {
  return formatIrt(decimalize(value).toDP(maximumFractionDigits).toFixed(), {
    maximumFractionDigits,
  });
}

/**
 * Formats a USDT string as a Persian number with up to 2 decimal places.
 * Returns only the number string — append the currency label separately.
 * Decimal mark is ASCII `.` (not Persian ٫).
 */
export function formatUsdt(usdtString: string | null | undefined): string {
  return formatIrt(decimalize(usdtString).toDP(2).toFixed(), {
    maximumFractionDigits: 2,
  });
}

export function maskBalance(_value: string, label?: string): string {
  return label ? `*** ${label}` : "***";
}

/** Masks a percentage while the balance is hidden — same mask, no sign. */
export function maskPercent(): string {
  return maskBalance("");
}

export function formatSignedPercentString(
  value: string | null | undefined
): string {
  return formatSignedPercent(value);
}

export function formatSignedPercent(
  value: number | string | null | undefined
): string {
  const numeric =
    typeof value === "number" ? value : decimalize(value).toDP(2).toNumber();
  if (numeric == null) return "۰٪";
  const sign = numeric > 0 ? "+" : numeric < 0 ? "-" : "";
  return `${sign}${formatFaNumber(Math.abs(numeric), 1)}٪`;
}

export function formatCurrency(value: number, currencyLabel: string): string {
  return `${formatFaNumber(value)} ${currencyLabel}`;
}

/**
 * Formats an account `available` string as a Persian number using the currency
 * precision, then prepends the coin code (e.g. `TMN ۲۵۴٬۲۱۶٬۱۳۷`).
 * Decimal mark is ASCII `.` (not Persian ٫).
 */
export function formatBalanceWithCode(
  amount: string | null | undefined,
  currencyCode: string,
  precision: number | string | null | undefined = 8
): string {
  const maximumFractionDigits = getTickSizeDecimals(
    decimalize(precision).toFixed()
  );
  return `${formatIrt(amount, { maximumFractionDigits })} ${currencyCode}`;
}
