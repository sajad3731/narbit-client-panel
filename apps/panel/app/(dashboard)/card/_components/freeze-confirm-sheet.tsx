"use client";

import React from "react";
import { Button, Spinner } from "@narbit/uikit";
import { Snowflake, Sun } from "lucide-react";
import { DrawerOrModal } from "@/components/drawer-or-modal";

interface FreezeConfirmSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Current state: true = card is frozen and this sheet unfreezes it. */
  frozen: boolean;
  onConfirm: () => void;
  isPending: boolean;
}

export function FreezeConfirmSheet({
  open,
  onOpenChange,
  frozen,
  onConfirm,
  isPending,
}: FreezeConfirmSheetProps) {
  const Icon = frozen ? Sun : Snowflake;
  return (
    <DrawerOrModal
      open={open}
      onOpenChange={(next) => !isPending && onOpenChange(next)}
      title=""
      dialogContentClassName="max-w-sm"
    >
      <div className="flex flex-col items-center gap-6 py-2 pb-4" dir="rtl">
        <span className="flex size-14 items-center justify-center rounded-full bg-sky-500/10 text-sky-600 dark:text-sky-400">
          <Icon className="size-7" strokeWidth={1.5} />
        </span>
        <div className="flex flex-col items-center gap-2 text-center">
          <p className="text-lg font-bold text-foreground">
            {frozen ? "فعال‌سازی دوباره کارت" : "مسدود کردن موقت کارت"}
          </p>
          <p className="max-w-[290px] text-xs leading-6 text-muted-foreground">
            {frozen
              ? "با فعال‌سازی، پرداخت‌ها و شارژ کارت دوباره ممکن می‌شود."
              : "تا وقتی کارت مسدود است، هیچ پرداختی با آن انجام نمی‌شود. موجودی کارت سر جایش می‌ماند و هر زمان بخواهید می‌توانید دوباره فعالش کنید."}
          </p>
        </div>
        <div className="flex w-full flex-col gap-2">
          <Button
            size="lg"
            className="w-full"
            onClick={onConfirm}
            disabled={isPending}
            id="card-freeze-confirm-btn"
            data-attr={frozen ? "card-unfreeze-confirm" : "card-freeze-confirm"}
          >
            {isPending ? (
              <Spinner className="size-4" />
            ) : frozen ? (
              "فعال کن"
            ) : (
              "مسدود کن"
            )}
          </Button>
          <Button
            size="lg"
            variant="ghost"
            className="w-full"
            onClick={() => onOpenChange(false)}
            disabled={isPending}
          >
            انصراف
          </Button>
        </div>
      </div>
    </DrawerOrModal>
  );
}
