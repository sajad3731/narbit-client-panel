"use client";

import { useProfileUser } from "@/components/profile";
import { Plus } from "lucide-react";
import { AddBankAccountModal } from "@/components/profile/modals/add-bank-account-modal";
import { useApiRouterTypeFIATSearchBankAccounts } from "@narbit/data";
import { Button } from "@narbit/uikit";
import React, { useState } from "react";

interface DepositStepProgressProps {
  title: string;
  description: string;
  step: number;
  totalSteps: number;
}

const FA_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];

function toPersianDigits(value: number): string {
  return String(value)
    .split("")
    .map((d) => (/\d/.test(d) ? FA_DIGITS[Number(d)] : d))
    .join("");
}

export function DepositStepProgress({
  title,
  description,
  step,
  totalSteps,
}: DepositStepProgressProps) {
  const { userUuid } = useProfileUser();
  const fillPct = Math.min(100, Math.max(0, (step / totalSteps) * 100));
  const [addOpen, setAddOpen] = useState(false);

  const { refetch } = useApiRouterTypeFIATSearchBankAccounts(userUuid);

  return (
    <div className="flex w-full flex-col gap-2" dir="rtl">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-1 flex-col gap-1 text-right">
          <div className="flex items-center gap-2">
            <h1 className="text-xl leading-7 font-bold tracking-tight text-foreground">
              {title}
            </h1>
            <p className="shrink-0 text-base leading-6 font-bold text-muted-foreground">
              {`${toPersianDigits(step)}/${toPersianDigits(totalSteps)}`}
            </p>
          </div>
          <p className="text-xs leading-4 text-muted-foreground">
            {description}
          </p>
        </div>
        {step === 1 ? (
          <Button
            variant="secondary"
            className="hidden md:flex"
            onClick={() => setAddOpen(true)}
            disabled={!userUuid}
            data-attr="deposit-fiat-progress-add-bank-btn-add-bank-account"
            id="deposit-fiat-progress-add-bank-btn-add-bank-account"
          >
            <Plus className="size-4" />
            افزودن حساب جدید
          </Button>
        ) : null}
      </div>

      <div
        className="relative h-2 w-full overflow-hidden rounded-full bg-muted"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={totalSteps}
        aria-valuenow={step}
      >
        <div
          className="absolute inset-y-0 right-0 rounded-full bg-orange-500 transition-[width] duration-300"
          style={{ width: `${fillPct}%` }}
        />
      </div>
      {addOpen ? (
        <AddBankAccountModal
          open={addOpen}
          onOpenChange={setAddOpen}
          userUuid={userUuid}
          onSuccess={() => refetch()}
        />
      ) : null}
    </div>
  );
}
