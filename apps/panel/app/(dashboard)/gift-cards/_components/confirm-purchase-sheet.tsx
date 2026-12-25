"use client";

import React, { useState } from "react";
import { Button, Checkbox, Spinner } from "@narbit/uikit";
import { DrawerOrModal } from "@/components/drawer-or-modal";
import {
  setGiftCardTermsAccepted,
  useGiftCardTermsAccepted,
} from "../_lib/terms-acceptance";
import { DetailRows, type DetailRow } from "./detail-rows";
import { TermsSheet } from "./terms-sheet";

interface ConfirmPurchaseSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  rows: DetailRow[];
  /** Formatted total, e.g. `25.75 USDT`. */
  total: string;
  onConfirm: () => void;
  isPending: boolean;
  /** Inline error from sending the code. */
  error?: string | null;
}

/**
 * Last look at the price before the SMS code is sent. The code is only sent
 * once the gift card terms are accepted; the terms open in their own sheet,
 * which takes this one's place while it is up.
 */
export function ConfirmPurchaseSheet({
  open,
  onOpenChange,
  rows,
  total,
  onConfirm,
  isPending,
  error,
}: ConfirmPurchaseSheetProps) {
  const accepted = useGiftCardTermsAccepted();
  const [termsOpen, setTermsOpen] = useState(false);

  return (
    <>
      <DrawerOrModal
        open={open && !termsOpen}
        onOpenChange={(next) => !isPending && onOpenChange(next)}
        title="تایید خرید گیفت کارت"
        dialogContentClassName="max-w-[372px] gap-6"
      >
        <div className="flex flex-col gap-4 pb-2 sm:gap-6 sm:pb-0" dir="rtl">
          <div className="flex flex-col gap-2 rounded-2xl bg-primary-foreground p-4 sm:gap-4 sm:rounded-xl sm:border sm:border-muted">
            <DetailRows rows={rows} className="sm:gap-4 sm:text-sm" />
            <div className="h-px w-full bg-muted" />
            <div className="flex items-center justify-between gap-4 text-primary">
              <span className="text-[13px] font-bold sm:text-sm sm:font-medium">
                مجموع پرداختی
              </span>
              <span
                dir="ltr"
                className="gc-latin text-[17px] font-bold sm:text-base sm:font-medium"
              >
                {total}
              </span>
            </div>
          </div>
          {error && (
            <p role="alert" className="text-center text-xs text-destructive">
              {error}
            </p>
          )}
          <div className="flex items-start gap-3 rounded-xl bg-primary-foreground p-3 sm:p-4">
            <Checkbox
              id="gift-card-accept-terms"
              data-attr="gift-card-accept-terms"
              className="mt-0.5"
              checked={accepted}
              disabled={isPending}
              onCheckedChange={(v) => setGiftCardTermsAccepted(v === true)}
              aria-labelledby="gift-card-accept-terms-text"
            />
            <p
              id="gift-card-accept-terms-text"
              className="text-xs leading-5 font-medium text-primary"
            >
              <button
                type="button"
                className="touch-manipulation rounded-sm font-bold underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                onClick={() => setTermsOpen(true)}
                disabled={isPending}
                id="gift-card-open-terms"
                data-attr="gift-card-open-terms"
              >
                قوانین و مقررات گیفت کارت
              </button>{" "}
              <label
                htmlFor="gift-card-accept-terms"
                className="cursor-pointer"
              >
                را خوانده‌ام و می‌پذیرم.
              </label>
            </p>
          </div>
          <Button
            className="h-10 w-full sm:h-14"
            onClick={onConfirm}
            disabled={isPending || !accepted}
            id="gift-card-confirm-purchase"
            data-attr="gift-card-confirm-purchase"
          >
            {isPending ? <Spinner className="size-4" /> : "تایید و دریافت کد"}
          </Button>
        </div>
      </DrawerOrModal>
      <TermsSheet
        open={open && termsOpen}
        onOpenChange={setTermsOpen}
        onAccept={() => {
          setGiftCardTermsAccepted(true);
          setTermsOpen(false);
        }}
      />
    </>
  );
}
