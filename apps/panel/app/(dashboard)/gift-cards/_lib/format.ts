import { decimalize } from "@narbit/utils";

/**
 * Face value in its own currency, always Latin digits + symbol, LTR:
 * `$25`, `€50`, `¥3,000`, `₺500` (narrow symbols). Gift cards are bought by face value, so this
 * matches what the user sees in the store they redeem at.
 */
export function formatFaceValue(
  value: string | number,
  currency: string
): string {
  const n = decimalize(value).toNumber();
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      currencyDisplay: "narrowSymbol",
      maximumFractionDigits: Number.isInteger(n) ? 0 : 2,
      minimumFractionDigits: 0,
    }).format(n);
  } catch {
    return `${n} ${currency}`;
  }
}

/**
 * The key `GiftCardVisual` art is looked up by: the brand's `slug`, which a
 * rename in admin does not change. Orders placed before brands had one fall
 * back to a slug made from the name. An unknown key gets the visual's fallback
 * design, so an admin can add a brand without a design.
 */
export function giftCardArtId(
  slug: string | null | undefined,
  brandName: string
): string {
  return (
    slug ||
    brandName
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
  );
}

/**
 * The admin-written redemption instructions as Markdown. The admin owns the
 * formatting (step numbers, bold, links), so nothing is numbered here. A
 * single newline becomes a hard break, so instructions written as plain lines
 * (or numbered with Persian digits, which Markdown does not read as a list)
 * keep one step per line instead of merging into one paragraph.
 */
export function redeemMarkdown(instructions: string | null | undefined) {
  return (
    (instructions ?? "")
      .replace(/\r\n?/g, "\n")
      .trim()
      // Keep the admin's own step numbers as text: escaping `1.` stops Markdown
      // from turning it into a list that the browser numbers again.
      .replace(/^(\s*)(\d+)([.)])(?=\s)/gm, "$1$2\\$3")
      .replace(/([^\n])\n(?!\n)/g, "$1  \n")
  );
}

/**
 * USDT with Latin digits and cents, as the design prints money: `1,025.75`.
 * Render it inside `.gc-latin`; the panel's Persian-digit font would otherwise
 * redraw the digits.
 */
export function formatUsdtAmount(value: string | number): string {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(decimalize(value).toDP(2).toNumber());
}

/**
 * A price quoted as a starting point, without padded cents: `3.5`, `10`,
 * `1,025.75`. Amounts that are charged use `formatUsdtAmount`.
 */
export function formatUsdtFrom(value: string | number): string {
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 2,
  }).format(decimalize(value).toDP(2).toNumber());
}

/**
 * "هزینه صدور": the fee and its tax shown to the user as one amount, with no
 * rate. `tax` is optional because older orders carry none.
 */
export function issuanceCostUsdt(
  fee: string | number,
  tax?: string | number | null
): string {
  return decimalize(fee)
    .add(decimalize(tax ?? 0))
    .toFixed();
}

/** `0.03` → `3`, for rate labels such as "تخفیف (3٪)". */
export function formatRatePercent(rate: string | number): string {
  return decimalize(rate).mul(100).toDP(2).toFixed();
}
