"use client";

import React, { useCallback } from "react";
import { cn, Slider } from "@narbit/uikit";
import {
  type Irt,
  compareIrt,
  formatIrt,
  isZeroIrt,
  parseIrt,
  percentOfIrt,
  ratioToPercent,
} from "@narbit/utils";
import { RemoteLogoImage } from "@/components/remote-logo-image";
import { useBalanceVisibility } from "@/lib/balance-visibility";

const PERCENTAGE_MARKS = [0, 25, 50, 75, 100];

interface AmountCardProps {
  amountToman: Irt | null;
  onAmountChange: (amount: Irt | null) => void;
  balanceToman: Irt;
  dailyLimitToman: Irt | null;
  minWithdrawToman: Irt;
  isPayaLimitError: boolean;
  payaLimit: Irt;
}

export function AmountCard({
  amountToman,
  onAmountChange,
  balanceToman,
  dailyLimitToman,
  minWithdrawToman,
  isPayaLimitError,
  payaLimit,
}: AmountCardProps) {
  const isBalanceVisible = useBalanceVisibility(
    (state) => state.isBalanceVisible
  );
  const sliderPercent =
    amountToman !== null && !isZeroIrt(balanceToman)
      ? Math.round(ratioToPercent(amountToman, balanceToman))
      : 0;

  const exceedsBalance =
    amountToman !== null && compareIrt(amountToman, balanceToman) > 0;
  const exceedsDailyLimit =
    amountToman !== null &&
    dailyLimitToman !== null &&
    !exceedsBalance &&
    compareIrt(amountToman, dailyLimitToman) > 0;
  const belowMinimum =
    amountToman !== null &&
    !isZeroIrt(amountToman) &&
    !isZeroIrt(minWithdrawToman) &&
    compareIrt(amountToman, minWithdrawToman) < 0;

  const errorMessage = exceedsBalance
    ? "موجودی شما کافی نیست."
    : exceedsDailyLimit
      ? "مبلغ وارد شده بیشتر از باقیمانده سقف حساب انتخاب شده است."
      : belowMinimum
        ? "مبلغ وارد شده کمتر از حداقل برداشت است."
        : isPayaLimitError
          ? `مبلغ از سقف پایا (${payaLimit} تومان ) بیشتر است`
          : null;

  const inputValueColor =
    exceedsBalance || exceedsDailyLimit || belowMinimum || isPayaLimitError
      ? "text-destructive"
      : "text-foreground";

  const placeholder = !isZeroIrt(minWithdrawToman)
    ? `حداقل ${formatIrt(minWithdrawToman)}`
    : "۰";

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const raw = e.target.value;
      if (raw === "") {
        onAmountChange(null);
        return;
      }
      const parsed = parseIrt(raw);
      onAmountChange(isZeroIrt(parsed) ? null : parsed);
    },
    [onAmountChange]
  );

  const handleSliderChange = useCallback(
    (values: number[]) => {
      const pct = values[0] ?? 0;
      const amount = percentOfIrt(balanceToman, pct).split(".")[0] as Irt;
      onAmountChange(isZeroIrt(amount) ? null : amount);
    },
    [balanceToman, onAmountChange]
  );

  const handlePercentageClick = useCallback(
    (pct: number) => {
      const amount = percentOfIrt(balanceToman, pct).split(".")[0] as Irt;
      onAmountChange(isZeroIrt(amount) ? null : amount);
    },
    [balanceToman, onAmountChange]
  );

  return (
    <div className="flex flex-col gap-3" dir="rtl">
      <div className="flex flex-col gap-4 rounded-2xl bg-primary-foreground p-6">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span className="text-sm font-bold text-muted-foreground">مقدار</span>
          <span
            className={`text-xs font-medium ${exceedsBalance ? "text-destructive" : "text-muted-foreground"}`}
          >
            موجودی: {isBalanceVisible ? formatIrt(balanceToman) : "*****"} تومان
          </span>
        </div>

        <div
          className={cn(
            "flex items-center justify-between rounded-lg border border-muted px-3 py-2",
            errorMessage && "border-destructive"
          )}
        >
          <div className="flex shrink-0 items-center gap-2">
            <RemoteLogoImage
              src="/assets/images/demo/irr.svg"
              alt="تومان"
              fallbackText="IRR"
              size={20}
              className="h-5 w-5"
            />
            <span className="text-xs font-bold text-foreground">تومان</span>
          </div>

          <input
            type="text"
            inputMode="numeric"
            dir="ltr"
            value={amountToman !== null ? formatIrt(amountToman) : ""}
            onChange={handleInputChange}
            placeholder={placeholder}
            className={`min-w-0 flex-1 bg-transparent text-left text-sm font-bold outline-none placeholder:text-muted-foreground placeholder:opacity-30 ${inputValueColor}`}
            aria-label="مقدار برداشت"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Slider
            value={[sliderPercent]}
            onValueChange={handleSliderChange}
            min={0}
            max={100}
            step={1}
            className="w-full"
            aria-label="درصد مقدار برداشت"
          />
          <div className="flex flex-row-reverse justify-between text-[10px] text-muted-foreground opacity-50">
            {PERCENTAGE_MARKS.map((pct) => (
              <button
                key={pct}
                type="button"
                onClick={() => handlePercentageClick(pct)}
                className="transition-opacity hover:opacity-100"
                aria-label={`${pct} درصد`}
                data-attr="withdraw-fiat-amount-percent-btn-set-amount-percentage"
                id={`withdraw-fiat-amount-percent-btn-set-amount-percentage-${pct}`}
                data-ph-capture-attribute-percentage={String(pct)}
              >
                {pct}%
              </button>
            ))}
          </div>
        </div>

        {errorMessage && (
          <p className="text-right text-xs font-medium text-destructive">
            {errorMessage}
          </p>
        )}
      </div>
    </div>
  );
}
