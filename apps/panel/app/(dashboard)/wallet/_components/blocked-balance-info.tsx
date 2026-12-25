"use client";

import React from "react";
import { Info, Lock } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger, cn } from "@narbit/uikit";
import { decimalize, getTickSizeDecimals } from "@narbit/utils";
import { formatBalanceWithCode, maskBalance } from "./formatters";

export const BLOCKED_BALANCE_HINT =
  "این مقدار به‌خاطر سفارش‌ها یا تراکنش‌هایی که هنوز انجام نشده‌اند موقتاً مسدود شده است. پس از انجام یا لغو آن‌ها، به موجودی قابل استفاده برمی‌گردد.";

/**
 * True when something is blocked. With the currency `precision`, only when it
 * survives the cut to the digits the UI shows — dust such as `3.5E-7` USDT
 * would otherwise render as "۰ USDT مسدود".
 */
export function hasBlockedBalance(
  blocked: string | null | undefined,
  precision?: number | string | null
): boolean {
  const amount = decimalize(blocked);
  if (precision == null) return amount.gt(0);
  return amount
    .toDP(getTickSizeDecimals(decimalize(precision).toFixed()))
    .gt(0);
}

/**
 * Info icon that explains the blocked balance.
 *
 * Popover rather than Tooltip: Radix tooltips never open on touch, and most
 * wallet traffic is mobile. Mouse users still get hover-to-open. The trigger
 * stops propagation because it sits inside clickable asset rows.
 */
export function BlockedBalanceHint({
  assetCode,
  className,
}: {
  assetCode: string;
  className?: string;
}) {
  const [open, setOpen] = React.useState(false);

  function handlePointer(next: boolean) {
    return (e: React.PointerEvent) => {
      if (e.pointerType === "mouse") setOpen(next);
    };
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label="درباره موجودی مسدود"
          className={cn(
            "inline-flex shrink-0 items-center text-muted-foreground transition-colors hover:text-foreground",
            className
          )}
          onClick={(e) => e.stopPropagation()}
          onPointerEnter={handlePointer(true)}
          onPointerLeave={handlePointer(false)}
          data-attr="wallet-blocked-balance-btn-open-hint"
          id={`wallet-blocked-balance-btn-open-hint-${assetCode.toLowerCase()}`}
          data-ph-capture-attribute-asset={assetCode}
        >
          <Info className="size-3.5" />
        </button>
      </PopoverTrigger>
      <PopoverContent
        side="top"
        dir="rtl"
        className="z-110 w-64 p-3 text-xs leading-5 text-muted-foreground"
        onClick={(e) => e.stopPropagation()}
        onOpenAutoFocus={(e) => e.preventDefault()}
      >
        {BLOCKED_BALANCE_HINT}
      </PopoverContent>
    </Popover>
  );
}

/**
 * Compact "🔒 ۰.۵ BTC مسدود ⓘ" line for asset rows. Renders nothing when the
 * account has no blocked balance.
 *
 * Stays on one line and never grows past its container: only the amount
 * shrinks (with an ellipsis), while the lock, "مسدود" and the info icon keep
 * their size. Letting the text wrap instead left the icon hanging past the
 * column edge, over the next column in the desktop table.
 */
export function BlockedBalanceLine({
  blocked,
  currencyCode,
  precision,
  isBalanceVisible,
  className,
}: {
  blocked: string | null | undefined;
  currencyCode: string;
  precision: number | string | null | undefined;
  isBalanceVisible: boolean;
  className?: string;
}) {
  if (!hasBlockedBalance(blocked, precision)) return null;

  const amount = isBalanceVisible
    ? formatBalanceWithCode(blocked, currencyCode, precision)
    : maskBalance("", currencyCode);

  return (
    <span
      className={cn(
        "inline-flex max-w-full items-center gap-1 text-xs whitespace-nowrap text-muted-foreground",
        className
      )}
    >
      <Lock className="size-3 shrink-0" />
      <span className="min-w-0 truncate" title={amount}>
        {amount}
      </span>
      <span className="shrink-0">مسدود</span>
      <BlockedBalanceHint assetCode={currencyCode} />
    </span>
  );
}
