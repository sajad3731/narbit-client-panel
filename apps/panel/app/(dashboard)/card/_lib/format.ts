import { decimalize, formatAmountDisplay } from "@narbit/utils";

/** `1234.5` → `۱٬۲۳۴.۵۰` (always 2 decimals; card money is cents-precise). */
export function formatUsd(value: string | number): string {
  return formatAmountDisplay(decimalize(value).toFixed(2));
}

/** USD with a leading sign for transaction rows: `+۲۵.۰۰` / `−۱۰.۹۹`. */
export function formatSignedUsd(value: string): string {
  const d = decimalize(value);
  if (d.isZero()) return formatUsd(0);
  return `${d.isNegative() ? "−" : "+"}${formatUsd(d.abs().toFixed())}`;
}

export function formatUsdt(value: string | number): string {
  return formatAmountDisplay(decimalize(value).toDP(2).toFixed());
}

/** Groups a PAN into 4-digit blocks, always LTR. */
export function formatPan(pan: string): string {
  return pan.replace(/\s+/g, "").replace(/(\d{4})(?=\d)/g, "$1 ");
}
