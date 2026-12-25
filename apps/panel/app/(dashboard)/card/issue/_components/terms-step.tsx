"use client";

import React from "react";
import { Checkbox, Label, Skeleton } from "@narbit/uikit";
import { Check } from "lucide-react";
import type { CardProduct } from "@narbit/data/card";
import { formatUsd, formatUsdt } from "../../_lib/format";
import { CardVisual, faceFromProduct } from "../../_components/card-visual";

const RULES = [
  "از هر نوع کارت فقط یک عدد می‌توانید داشته باشید؛ کارت‌های دیگر را جداگانه صادر کنید.",
  "کارت از موجودی تتر (USDT) کیف پول شما شارژ می‌شود و موجودی آن به دلار است.",
  "هزینه‌ی صدور یک‌بار و هنگام صدور از کیف پول کسر می‌شود.",
  "استفاده از کارت برای خدمات غیرقانونی یا خلاف قوانین ناربیت ممنوع است.",
];

interface TermsStepProps {
  product: CardProduct | undefined;
  accepted: boolean;
  onAcceptedChange: (accepted: boolean) => void;
}

export function TermsStep({
  product,
  accepted,
  onAcceptedChange,
}: TermsStepProps) {
  const rows = product
    ? [
        ["شبکه", product.network === "VISA" ? "Visa" : "Mastercard"],
        ["هزینه‌ی صدور", `${formatUsdt(product.issueFeeUsdt)} USDT`],
        ["کارمزد هر شارژ", `${formatUsdt(product.topUpFeePercent)}٪`],
        [
          "حداقل / حداکثر شارژ",
          `$${formatUsd(product.minTopUpUsd)} – $${formatUsd(product.maxTopUpUsd)}`,
        ],
        ["سقف هر تراکنش", `$${formatUsd(product.limits.perTransactionUsd)}`],
        [
          "سقف روزانه / ماهانه",
          `$${formatUsd(product.limits.dailyUsd)} / $${formatUsd(product.limits.monthlyUsd)}`,
        ],
      ]
    : null;

  return (
    <div className="flex flex-col gap-5">
      {product ? (
        <div className="flex flex-col items-center gap-2">
          <CardVisual
            face={faceFromProduct(product)}
            className="mx-auto max-w-[320px]"
          />
          <p className="text-center text-xs text-muted-foreground">
            {product.bestForFa}
          </p>
        </div>
      ) : (
        <Skeleton className="mx-auto aspect-[1.586] w-full max-w-[320px] rounded-2xl" />
      )}

      <dl className="flex flex-col divide-y divide-border/50 rounded-2xl border border-border/60 px-4">
        {(rows ?? Array.from({ length: 6 }, () => null)).map((row, i) => (
          <div
            key={row?.[0] ?? i}
            className="flex items-center justify-between py-3 text-xs"
          >
            {row ? (
              <>
                <dt className="text-muted-foreground">{row[0]}</dt>
                <dd dir="ltr" className="font-bold text-foreground">
                  {row[1]}
                </dd>
              </>
            ) : (
              <>
                <Skeleton className="h-3 w-20" />
                <Skeleton className="h-3 w-16" />
              </>
            )}
          </div>
        ))}
      </dl>

      <ul className="flex flex-col gap-2.5">
        {RULES.map((rule) => (
          <li
            key={rule}
            className="flex items-start gap-2 text-xs leading-5 text-muted-foreground"
          >
            <Check className="mt-0.5 size-3.5 shrink-0 text-green-600" />
            {rule}
          </li>
        ))}
      </ul>

      <div className="flex items-center gap-3 rounded-xl bg-primary-foreground p-4">
        <Checkbox
          id="card-issue-accept-terms"
          checked={accepted}
          onCheckedChange={(v) => onAcceptedChange(v === true)}
        />
        <Label
          htmlFor="card-issue-accept-terms"
          className="cursor-pointer text-xs leading-5 font-medium"
        >
          شرایط استفاده از کارت‌های مجازی ناربیت را خواندم و می‌پذیرم.
        </Label>
      </div>
    </div>
  );
}
