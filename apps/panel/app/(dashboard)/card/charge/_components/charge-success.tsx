"use client";

import React from "react";
import Link from "next/link";
import moment from "jalali-moment";
import { Button, Separator } from "@narbit/uikit";
import { Check } from "lucide-react";
import type { CardTransaction, VirtualCard } from "@narbit/data/card";
import { SuccessCardDecoration } from "@/components/history/SuccessCardDecoration";
import { formatUsd, formatUsdt } from "../../_lib/format";

interface ChargeSuccessProps {
  card: VirtualCard;
  transaction: CardTransaction;
}

export function ChargeSuccess({ card, transaction }: ChargeSuccessProps) {
  const rows = [
    ["واریز به کارت", `$${formatUsd(transaction.amountUsd)}`],
    [
      "کسر از کیف پول",
      `${formatUsdt(transaction.walletAmountUsdt ?? "0")} USDT`,
    ],
    ["موجودی جدید کارت", `$${formatUsd(card.balanceUsd)}`],
    ["کارت", `${card.productName} •••• ${card.last4}`],
    [
      "زمان",
      moment(transaction.createdAt)
        .locale("fa")
        .format("jYYYY/jMM/jDD - HH:mm"),
    ],
  ];

  return (
    <div className="relative flex flex-col items-center gap-6 overflow-hidden rounded-3xl bg-background px-4 pt-10 pb-6 lg:p-8">
      <SuccessCardDecoration />
      <div className="relative z-[1] flex flex-col items-center gap-3 text-center">
        <span className="flex size-16 animate-in items-center justify-center rounded-full bg-green-500 text-white duration-500 zoom-in-50">
          <Check className="size-8" strokeWidth={2.5} />
        </span>
        <p dir="ltr" className="text-3xl font-black text-foreground">
          +${formatUsd(transaction.amountUsd)}
        </p>
        <p className="text-sm text-muted-foreground">
          کارت شما با موفقیت شارژ شد.
        </p>
      </div>

      <dl className="relative z-[1] w-full rounded-2xl border border-border/60 bg-background">
        {rows.map(([label, value], i) => (
          <React.Fragment key={label}>
            <div className="flex items-center justify-between px-4 py-3 text-xs">
              <dt className="text-muted-foreground">{label}</dt>
              <dd dir="ltr" className="font-medium text-foreground">
                {value}
              </dd>
            </div>
            {i < rows.length - 1 && <Separator className="mx-4 w-auto" />}
          </React.Fragment>
        ))}
      </dl>

      <div className="relative z-[1] grid w-full gap-2">
        <Button asChild size="lg" className="h-12">
          <Link href={`/card?card=${card.uuid}`} id="card-charge-success-home">
            بازگشت به کارت
          </Link>
        </Button>
        <Button asChild size="lg" variant="ghost" className="h-12">
          <Link href={`/card/transactions?card=${card.uuid}`}>
            مشاهده‌ی تراکنش‌ها
          </Link>
        </Button>
      </div>
    </div>
  );
}
