"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@narbit/uikit";
import { LockKeyhole } from "lucide-react";
import { type RestrictionReasonType } from "@narbit/data";
import { DrawerOrModal } from "@/components/drawer-or-modal";

export type WithdrawRail = "fiat" | "crypto";

const REASON_LABELS: Record<RestrictionReasonType, string> = {
  FORGET_PASSWORD: "بازیابی رمز عبور",
  CHANGE_PASSWORD: "تغییر رمز عبور",
  CHANGE_PHONE_NUMBER: "تغییر شماره همراه",
  DISABLE_TWO_FACTOR: "غیرفعال‌سازی احراز هویت دو مرحله‌ای",
  FIRST_IRR_DEPOSIT: "اولین واریز تومانی",
};

const RAIL_LABELS: Record<WithdrawRail, string> = {
  fiat: "تومانی",
  crypto: "رمزارزی",
};

const DASHBOARD_PATH = "/";

interface WithdrawRestrictionSheetProps {
  open: boolean;
  expiresAt: string | null;
  reasonType: RestrictionReasonType | null;
  rail: WithdrawRail;
}

function getRemainingSeconds(expiresAt: string | null): number {
  if (!expiresAt) return 0;
  const expiresMs = Date.parse(expiresAt);
  if (Number.isNaN(expiresMs)) return 0;
  return Math.max(0, Math.floor((expiresMs - Date.now()) / 1000));
}

function formatCountdown(totalSeconds: number): string {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return [h, m, s].map((n) => String(n).padStart(2, "0")).join(":");
}

export function WithdrawRestrictionSheet({
  open,
  expiresAt,
  reasonType,
  rail,
}: WithdrawRestrictionSheetProps) {
  const router = useRouter();
  // The remaining time is derived from `expiresAt` at render time; the
  // interval only forces a re-render every second while the sheet is open.
  const [, setTick] = useState(0);
  const countdown = open ? getRemainingSeconds(expiresAt) : 0;

  useEffect(() => {
    if (!open || getRemainingSeconds(expiresAt) <= 0) return;
    const timer = setInterval(() => {
      setTick((t) => t + 1);
      if (getRemainingSeconds(expiresAt) <= 0) clearInterval(timer);
    }, 1000);
    return () => clearInterval(timer);
  }, [open, expiresAt]);

  const railLabel = RAIL_LABELS[rail];
  const reasonLabel = reasonType
    ? (REASON_LABELS[reasonType] ?? reasonType)
    : "";
  const description = reasonLabel
    ? `کاربر گرامی به دلیل حفظ امنیت دارایی شما، تا پایان مدت مقرر به دلیل ${reasonLabel} امکان برداشت ${railLabel} را نخواهید داشت.`
    : `کاربر گرامی به دلیل حفظ امنیت دارایی شما، امکان برداشت ${railLabel} را ندارید.`;

  return (
    <DrawerOrModal
      open={open}
      onOpenChange={() => {}}
      dismissible={false}
      title=""
      dialogContentClassName="max-w-sm"
    >
      <div className="flex flex-col items-center gap-6 py-4 pb-2" dir="rtl">
        <div className="flex flex-col items-center gap-2">
          <LockKeyhole
            className="size-10 text-muted-foreground"
            strokeWidth={1.5}
          />
          {countdown > 0 && (
            <p
              className="text-xl font-bold tracking-tight text-muted-foreground"
              dir="ltr"
            >
              {formatCountdown(countdown)}
            </p>
          )}
        </div>

        <div className="flex flex-col items-center gap-1 text-center">
          <p className="text-xl font-bold tracking-tight text-foreground">
            محدودیت برداشت
          </p>
          <p className="max-w-[265px] text-center text-xs leading-5 font-medium text-muted-foreground">
            {description}
          </p>
        </div>

        <Button
          variant="outline"
          size="lg"
          className="w-full"
          onClick={() => router.push(DASHBOARD_PATH)}
          data-attr="withdraw-restriction-sheet-btn-go-to-dashboard"
          id="withdraw-restriction-sheet-btn-go-to-dashboard"
        >
          بازگشت به داشبورد
        </Button>
      </div>
    </DrawerOrModal>
  );
}
