"use client";

import React from "react";
import Link from "next/link";
import { Button, Separator } from "@narbit/uikit";
import { BadgeCheck } from "lucide-react";
import moment from "jalali-moment";
import { formatIrt } from "@narbit/utils";
import type { SubmittedDeposit } from "../_data/types";

interface SuccessStepProps {
  result: SubmittedDeposit;
  onStartAnother: () => void;
}

function formatDepositTime(iso: string): string {
  return moment(iso).locale("fa").format("jYYYY/jMM/jDD - HH:mm");
}

export function SuccessStep({ result, onStartAnother }: SuccessStepProps) {
  const rows = [
    { label: result.sourceBankNameFa, value: result.sourceBankNameFa },
    { label: "مبلغ", value: `${formatIrt(result.amountToman)} تومان` },
    { label: "شماره پیگیری", value: result.externalTrackingCode },
    { label: "زمان واریز", value: formatDepositTime(result.depositTimeIso) },
  ];

  return (
    <div className="relative flex w-full flex-col items-center" dir="rtl">
      <div
        className="pointer-events-none absolute -top-8 right-0 z-0 h-72 w-72 rounded-full bg-orange-500/15 blur-3xl"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -top-16 -right-10 z-0 h-44 w-44 rounded-full bg-orange-500/20 blur-2xl"
        aria-hidden
      />

      <div className="relative z-10 flex w-full flex-col items-center gap-6 text-center">
        <div className="flex size-16 items-center justify-center rounded-full bg-green-500/15 text-green-500">
          <BadgeCheck className="size-10" strokeWidth={1.75} />
        </div>

        <div className="flex flex-col items-center gap-2">
          <h2 className="text-xl font-bold text-foreground">ثبت موفق</h2>
          <p className="max-w-[280px] text-xs leading-5 text-muted-foreground">
            مبلغ واریزی شما تا حداکثر ۳۰ دقیقه پس از اولین سیکل پایا به حساب
            اضافه می‌شود.
          </p>
        </div>

        <div className="w-full rounded-2xl border border-border/70 bg-card p-4">
          <ul className="flex flex-col">
            {rows.map((row, index) => (
              <li key={row.label} className="flex flex-col">
                <div className="flex items-center justify-between gap-3 py-3 text-xs">
                  <span className="text-muted-foreground">{row.label}</span>
                  <span className="font-medium text-foreground" dir="auto">
                    {row.value}
                  </span>
                </div>
                {index !== rows.length - 1 ? <Separator /> : null}
              </li>
            ))}
          </ul>
        </div>

        <p className="text-[11px] text-muted-foreground">
          در غیر این صورت با پشتیبانی تماس بگیرید.
        </p>
      </div>

      <div className="mt-6 flex w-full flex-col gap-2">
        <Button asChild className="h-11 w-full">
          <Link
            href="/wallet"
            data-attr="deposit-fiat-success-link-go-to-wallet"
            id="deposit-fiat-success-link-go-to-wallet"
          >
            بازگشت به کیف پول
          </Link>
        </Button>
        <Button
          variant="outline"
          className="h-11 w-full"
          onClick={onStartAnother}
          data-attr="deposit-fiat-success-btn-start-another-deposit"
          id="deposit-fiat-success-btn-start-another-deposit"
        >
          ثبت واریز جدید
        </Button>
      </div>
    </div>
  );
}
