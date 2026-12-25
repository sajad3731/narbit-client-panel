"use client";

import React from "react";
import { Trash2 } from "lucide-react";
import { Button, Spinner } from "@narbit/uikit";
import { DrawerOrModal } from "@/components/drawer-or-modal";
import { BankAccountInfoCard } from "@/components/profile/bank-account-info-card";

interface DeleteBankAccountModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  bankName: string;
  bankLogoUrl: string | null | undefined;
  cardNumber: string | null | undefined;
  shebaNumber: string | null | undefined;
  isDeleting?: boolean;
  onConfirm: () => void;
  isPendingStatus: boolean;
}

/**
 * Confirmation dialog for deleting a bank account.
 *
 * Visual design: Figma node 281:27945 (desktop) and 281:22871 (mobile / Profile file).
 * Renders as a Dialog on desktop and a bottom Drawer on mobile via `DrawerOrModal`.
 */
export const DeleteBankAccountModal = React.memo(
  function DeleteBankAccountModal({
    open,
    onOpenChange,
    bankName,
    bankLogoUrl,
    cardNumber,
    shebaNumber,
    isDeleting = false,
    onConfirm,
    isPendingStatus,
  }: DeleteBankAccountModalProps) {
    return (
      <DrawerOrModal
        open={open}
        onOpenChange={onOpenChange}
        title="حذف حساب بانکی"
        dialogContentClassName="max-w-[372px]"
      >
        <div className="flex flex-col gap-4" dir="rtl">
          <p className="text-sm text-muted-foreground">
            آیا از حذف این حساب بانکی مطمئنید؟
          </p>

          <BankAccountInfoCard
            bankName={bankName}
            bankLogoUrl={bankLogoUrl}
            cardNumber={cardNumber}
            shebaNumber={shebaNumber}
            isPendingStatus={isPendingStatus}
          />

          <div className="flex flex-col gap-2">
            <Button
              type="button"
              variant="destructive"
              className="h-11 w-full sm:flex-1"
              disabled={isDeleting}
              onClick={onConfirm}
              data-attr="profile-delete-bank-modal-btn-confirm-delete"
              id="profile-delete-bank-modal-btn-confirm-delete"
            >
              <Trash2 />
              {isDeleting ? <Spinner className="size-4" /> : "حذف حساب بانکی"}
            </Button>
            <Button
              type="button"
              variant="outline"
              className="h-11 w-full sm:flex-1"
              disabled={isDeleting}
              onClick={() => onOpenChange(false)}
              data-attr="profile-delete-bank-modal-btn-cancel-delete"
              id="profile-delete-bank-modal-btn-cancel-delete"
            >
              بازگشت
            </Button>
          </div>
        </div>
      </DrawerOrModal>
    );
  }
);
