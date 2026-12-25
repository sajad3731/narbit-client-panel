"use client";

import React from "react";
import { Button, Separator } from "@narbit/uikit";
import { Check, Circle } from "lucide-react";
import moment from "jalali-moment";
import { formatIrt, type Irt } from "@narbit/utils";
import type { SubmittedWithdrawal } from "../_data/types";

function formatTomanLabel(value: Irt | string): string {
  return `${formatIrt(value)} تومان`;
}

function formatJalaliDateTime(isoString: string): string {
  try {
    return moment(isoString).locale("fa").format("jYYYY/jMM/jDD - HH:mm");
  } catch {
    return isoString;
  }
}

type StepStatus = "done" | "current" | "pending";

interface StatusStep {
  label: string;
  status: StepStatus;
}

function getStatusSteps(withdrawStatusType: string): StatusStep[] {
  const statuses = ["PENDING", "PROCESSING", "COMPLETED", "FAILED"];
  const currentIdx = statuses.indexOf(withdrawStatusType.toUpperCase());

  const steps: { label: string; key: string }[] = [
    { label: "ثبت موفق", key: "REGISTERED" },
    { label: "بررسی ناربیت", key: "PENDING" },
    { label: "صف انتقال بانکی", key: "PROCESSING" },
    { label: "در حساب مقصد", key: "COMPLETED" },
  ];

  return steps.map((step, idx) => {
    let status: StepStatus;
    if (idx === 0) {
      status = "done";
    } else if (idx <= (currentIdx >= 0 ? currentIdx + 1 : 1)) {
      status =
        idx < (currentIdx >= 0 ? currentIdx + 2 : 2) ? "done" : "current";
    } else {
      status = "pending";
    }
    return { label: step.label, status };
  });
}

interface SuccessScreenProps {
  result: SubmittedWithdrawal;
  onBackToWallet: () => void;
}

export function SuccessScreen({ result, onBackToWallet }: SuccessScreenProps) {
  const steps = getStatusSteps(result.withdrawStatusType);

  const detailRows = [
    {
      label: "حساب مقصد",
      value: result.destinationSheba || result.destinationBankAccountUuid,
    },
    { label: "مقدار برداشت", value: formatTomanLabel(result.amountToman) },
    { label: "کارمزد", value: formatTomanLabel(result.serviceFee) },
    { label: "مبلغ نهایی", value: formatTomanLabel(result.finalAmountToman) },
    { label: "زمان ثبت", value: formatJalaliDateTime(result.createdAt) },
  ];

  return (
    <div className="flex flex-col items-center gap-6 px-4 py-6" dir="rtl">
      <div className="flex flex-col items-center gap-4">
        <div className="flex size-14 items-center justify-center rounded-full bg-orange-600">
          <span className="text-2xl font-bold text-background">N</span>
        </div>

        <div className="flex flex-col items-center gap-1 text-center">
          <p className="text-xl font-bold tracking-tight text-foreground">
            -{formatTomanLabel(result.finalAmountToman)}
          </p>
          <p className="text-xs text-muted-foreground">برداشت</p>
        </div>
      </div>

      <div className="w-full">
        <div className="flex flex-col items-end gap-0" dir="rtl">
          {steps.map((step, idx) => (
            <div key={step.label} className="flex w-full flex-col items-end">
              <div className="flex w-full items-center justify-end gap-2">
                <span
                  className={
                    step.status === "done"
                      ? "text-xs font-medium text-green-600 dark:text-green-400"
                      : step.status === "current"
                        ? "text-xs font-medium text-foreground"
                        : "text-xs text-muted-foreground"
                  }
                >
                  {step.label}
                  {step.status === "current" ? "..." : ""}
                </span>
                <div
                  className={
                    "flex size-5 shrink-0 items-center justify-center rounded-full border-2 " +
                    (step.status === "done"
                      ? "border-green-500 bg-green-500 text-white dark:border-green-400 dark:bg-green-400"
                      : step.status === "current"
                        ? "border-foreground bg-background"
                        : "border-muted-foreground/30 bg-background")
                  }
                >
                  {step.status === "done" ? (
                    <Check className="size-3" strokeWidth={3} />
                  ) : step.status === "current" ? (
                    <Circle className="size-2 fill-foreground text-foreground" />
                  ) : null}
                </div>
              </div>

              {idx < steps.length - 1 && (
                <div className="mr-[10px] h-4 w-px bg-border" />
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="w-full rounded-xl border border-border/60 bg-background">
        {detailRows.map((row, idx) => (
          <React.Fragment key={row.label}>
            <div className="flex items-center justify-between px-4 py-3">
              <span className="text-xs text-muted-foreground">{row.value}</span>
              <span className="text-xs font-medium text-foreground">
                {row.label}
              </span>
            </div>
            {idx < detailRows.length - 1 && (
              <Separator className="mx-4 w-auto" />
            )}
          </React.Fragment>
        ))}
      </div>

      <Button
        variant="secondary"
        size="lg"
        className="w-full"
        onClick={onBackToWallet}
        data-attr="withdraw-fiat-success-btn-go-to-wallet"
        id="withdraw-fiat-success-btn-go-to-wallet"
      >
        بازگشت به کیف پول
      </Button>
    </div>
  );
}
