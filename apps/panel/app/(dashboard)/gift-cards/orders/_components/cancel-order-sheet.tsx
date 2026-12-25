"use client";

import React from "react";
import { Button, Spinner } from "@narbit/uikit";
import { CircleX } from "lucide-react";
import { DrawerOrModal } from "@/components/drawer-or-modal";
import { DetailRows, type DetailRow } from "../../_components/detail-rows";

export function CancelOrderSheet({
  open,
  onOpenChange,
  onConfirm,
  isPending,
  rows,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  isPending: boolean;
  /** What is being cancelled and what comes back. */
  rows: DetailRow[];
}) {
  return (
    <DrawerOrModal
      open={open}
      onOpenChange={(next) => !isPending && onOpenChange(next)}
      title="سفارش لغو شود؟"
      hideTitle
      showCloseButton={false}
      dialogContentClassName="max-w-[400px] pt-8"
    >
      <div
        className="flex flex-col items-center gap-4 pb-2 text-center sm:pb-0"
        dir="rtl"
      >
        <span className="flex size-14 items-center justify-center rounded-full bg-[rgba(239,68,68,0.12)] text-[#ef4444]">
          <CircleX className="size-7" strokeWidth={1.5} />
        </span>
        <p className="text-lg font-bold text-primary">سفارش لغو شود؟</p>
        <p className="text-[13px] text-muted-foreground">
          با لغو سفارش، مبلغ پرداختی بلافاصله به کیف پول تتر شما بازگردانده
          می‌شود. این کار قابل بازگشت نیست.
        </p>
        <DetailRows
          rows={rows}
          className="rounded-xl bg-primary-foreground p-4 text-xs [&_dd]:text-[13px]"
        />
        <div className="grid w-full gap-4">
          <Button
            variant="destructive"
            className="h-10 w-full"
            onClick={onConfirm}
            disabled={isPending}
            id="gift-card-cancel-confirm"
            data-attr="gift-card-cancel-confirm"
          >
            {isPending ? <Spinner className="size-4" /> : "بله، سفارش لغو شود"}
          </Button>
          <Button
            variant="secondary"
            className="h-10 w-full"
            onClick={() => onOpenChange(false)}
            disabled={isPending}
            id="gift-card-cancel-dismiss"
            data-attr="gift-card-cancel-dismiss"
          >
            انصراف
          </Button>
        </div>
      </div>
    </DrawerOrModal>
  );
}
