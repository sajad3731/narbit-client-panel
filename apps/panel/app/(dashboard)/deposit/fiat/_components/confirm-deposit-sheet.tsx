"use client";

import React from "react";
import { Button } from "@narbit/uikit";
import { ShieldAlert } from "lucide-react";
import { DrawerOrModal } from "@/components/drawer-or-modal";
import type { DepositFlowKind } from "../_data/platform-account";

interface ConfirmDepositSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  flowKind?: DepositFlowKind;
}

function getConfirmDescription(flowKind: DepositFlowKind | undefined): string {
  if (flowKind === "card-to-card") {
    return "تأیید کنید که مبلغ از کارت انتخاب شده به شماره کارت مقصد واریز شده است.";
  }
  return "تأیید کنید که مبلغ از حساب انتخاب شده به حساب مقصد واریز شده است.";
}

export function ConfirmDepositSheet({
  open,
  onOpenChange,
  onConfirm,
  flowKind,
}: ConfirmDepositSheetProps) {
  return (
    <DrawerOrModal
      open={open}
      onOpenChange={onOpenChange}
      title="تأیید واریز"
      dialogContentClassName="max-w-[360px]"
    >
      <div
        className="flex flex-col items-center gap-4 px-2 pt-2 pb-2 text-center"
        dir="rtl"
      >
        <div className="flex size-12 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-500">
          <ShieldAlert className="size-7" />
        </div>
        <div className="space-y-1">
          <p className="text-sm font-bold text-foreground">
            آیا واریز را انجام داده‌اید؟
          </p>
          <p className="text-xs leading-5 text-muted-foreground">
            {getConfirmDescription(flowKind)}
          </p>
        </div>
        <div className="flex w-full flex-col gap-2 pt-2">
          <Button
            type="button"
            className="h-10 w-full"
            onClick={() => {
              onConfirm();
              onOpenChange(false);
            }}
            data-attr="deposit-fiat-confirm-sheet-btn-confirm-transfer-done"
            id="deposit-fiat-confirm-sheet-btn-confirm-transfer-done"
          >
            بله، انجام دادم
          </Button>
          <Button
            type="button"
            variant="outline"
            className="h-10 w-full"
            onClick={() => onOpenChange(false)}
            data-attr="deposit-fiat-confirm-sheet-btn-cancel-confirmation"
            id="deposit-fiat-confirm-sheet-btn-cancel-confirmation"
          >
            خیر، بازگشت
          </Button>
        </div>
      </div>
    </DrawerOrModal>
  );
}
