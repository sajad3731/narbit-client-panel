"use client";

import React, { useId } from "react";
import Link from "next/link";
import { cn, Skeleton } from "@narbit/uikit";
import { ArrowDownToLine } from "lucide-react";
import { decimalize, normalizeAmountInput } from "@narbit/utils";
import type { CardProduct, CardTopUpQuote } from "@narbit/data/card";
import { useBalanceVisibility } from "@/lib/balance-visibility";
import { formatUsd, formatUsdt } from "../_lib/format";

const QUICK_AMOUNTS = ["25", "50", "100", "250", "500"];

export type AmountIssue = "below-min" | "above-max" | "insufficient" | null;

/** Validates a USD top-up against fee config and the USDT wallet. */
export function getAmountIssue(
  amountUsd: string,
  fees: CardProduct | undefined,
  totalUsdt: string | undefined,
  availableUsdt: string
): AmountIssue {
  if (!fees || !amountUsd) return null;
  const amount = decimalize(amountUsd);
  if (amount.isZero()) return null;
  if (amount.lt(fees.minTopUpUsd)) return "below-min";
  if (amount.gt(fees.maxTopUpUsd)) return "above-max";
  if (totalUsdt && decimalize(totalUsdt).gt(availableUsdt))
    return "insufficient";
  return null;
}

interface UsdAmountFieldProps {
  value: string;
  onChange: (value: string) => void;
  fees: CardProduct | undefined;
  quote: CardTopUpQuote | null | undefined;
  isQuoting?: boolean;
  availableUsdt: string;
  /** Extra USDT added on top of the top-up total (issue fee in the issue flow). */
  extraUsdt?: string;
  issue: AmountIssue;
  label?: string;
}

export function UsdAmountField({
  value,
  onChange,
  fees,
  quote,
  isQuoting,
  availableUsdt,
  extraUsdt = "0",
  issue,
  label = "مبلغ شارژ",
}: UsdAmountFieldProps) {
  const id = useId();
  const isVisible = useBalanceVisibility((s) => s.isBalanceVisible);

  // Max USD that fits the wallet after the % fee and any extra USDT.
  const maxAffordable = fees
    ? decimalize(availableUsdt)
        .sub(extraUsdt)
        .div(decimalize(1).add(decimalize(fees.topUpFeePercent).div(100)))
        .mul(fees.usdtUsdRate)
        .toDP(2, 1)
    : decimalize(0);
  const maxUsd = fees
    ? decimalize(fees.maxTopUpUsd).lt(maxAffordable)
      ? decimalize(fees.maxTopUpUsd)
      : maxAffordable
    : decimalize(0);

  const message =
    issue === "below-min"
      ? `حداقل مبلغ شارژ ${formatUsd(fees!.minTopUpUsd)} دلار است.`
      : issue === "above-max"
        ? `حداکثر مبلغ شارژ ${formatUsd(fees!.maxTopUpUsd)} دلار است.`
        : issue === "insufficient"
          ? "موجودی تتر کیف پول کافی نیست."
          : null;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-4 rounded-2xl bg-primary-foreground p-5">
        <div className="flex items-center justify-between text-xs">
          <label
            htmlFor={id}
            className="text-sm font-bold text-muted-foreground"
          >
            {label}
          </label>
          <span
            className={cn(
              "font-medium",
              issue === "insufficient"
                ? "text-destructive"
                : "text-muted-foreground"
            )}
          >
            موجودی:{" "}
            <span dir="ltr">
              {isVisible ? `${formatUsdt(availableUsdt)} USDT` : "*****"}
            </span>
          </span>
        </div>

        <div
          className={cn(
            "flex items-center gap-2 rounded-xl border bg-background px-4 py-3 transition-colors focus-within:border-orange-500",
            issue ? "border-destructive" : "border-muted"
          )}
          dir="ltr"
        >
          <span className="text-2xl font-black text-muted-foreground">$</span>
          <input
            id={id}
            type="text"
            inputMode="decimal"
            autoComplete="off"
            value={value}
            onChange={(e) => onChange(normalizeAmountInput(e.target.value, 2))}
            placeholder={fees ? formatUsd(fees.minTopUpUsd) : "0.00"}
            aria-invalid={Boolean(issue)}
            aria-describedby={message ? `${id}-msg` : undefined}
            className={cn(
              "min-w-0 flex-1 bg-transparent text-2xl font-black tabular-nums outline-none placeholder:text-muted-foreground/30",
              issue ? "text-destructive" : "text-foreground"
            )}
          />
          <span className="text-xs font-bold text-muted-foreground">USD</span>
        </div>

        <div className="flex flex-wrap gap-2" dir="rtl">
          {QUICK_AMOUNTS.map((amt) => (
            <button
              key={amt}
              type="button"
              onClick={() => onChange(amt)}
              className={cn(
                "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                value === amt
                  ? "border-orange-500 bg-orange-500/10 text-orange-600"
                  : "border-border text-muted-foreground hover:bg-muted"
              )}
              dir="ltr"
            >
              ${amt}
            </button>
          ))}
          <button
            type="button"
            onClick={() => maxUsd.gt(0) && onChange(maxUsd.toFixed(2))}
            disabled={!maxUsd.gt(0)}
            className="rounded-full border border-border px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted disabled:opacity-40"
          >
            حداکثر
          </button>
        </div>

        {message && (
          <div
            id={`${id}-msg`}
            role="alert"
            className="flex items-center justify-between gap-2"
          >
            <p className="text-xs font-medium text-destructive">{message}</p>
            {issue === "insufficient" && (
              <Link
                href="/deposit/crypto"
                className="flex shrink-0 items-center gap-1 text-xs font-bold text-orange-600 hover:underline"
              >
                <ArrowDownToLine className="size-3.5" />
                واریز تتر
              </Link>
            )}
          </div>
        )}
      </div>

      {quote !== null && value && !issue && (
        <dl className="flex flex-col gap-2 rounded-2xl border border-border/60 p-4 text-xs">
          <div className="flex justify-between">
            <dt className="text-muted-foreground">واریز به کارت</dt>
            <dd dir="ltr" className="font-medium text-foreground">
              {isQuoting || !quote ? (
                <Skeleton className="h-3.5 w-16" />
              ) : (
                `$${formatUsd(quote.amountUsd)}`
              )}
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted-foreground">
              کارمزد شارژ ({fees ? formatUsdt(fees.topUpFeePercent) : "–"}٪)
            </dt>
            <dd dir="ltr" className="font-medium text-foreground">
              {isQuoting || !quote ? (
                <Skeleton className="h-3.5 w-12" />
              ) : (
                `${formatUsdt(quote.feeUsdt)} USDT`
              )}
            </dd>
          </div>
        </dl>
      )}
    </div>
  );
}
