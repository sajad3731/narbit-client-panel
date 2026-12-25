"use client";

import React, { useState } from "react";
import { Button } from "@narbit/uikit";
import { CreditCard, Plus } from "lucide-react";
import { AddBankAccountModal } from "@/components/profile/modals/add-bank-account-modal";
import { useProfileUser } from "@/components/profile";

interface EmptyStateProps {
  onAccountAdded?: () => void;
}

export function EmptyState({ onAccountAdded }: EmptyStateProps) {
  const { userUuid } = useProfileUser();
  const [addOpen, setAddOpen] = useState(false);

  return (
    <>
      <div
        className="flex flex-1 flex-col items-center justify-center gap-4 px-4 py-16 text-center"
        dir="rtl"
      >
        <div className="flex size-14 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
          <CreditCard className="size-7 text-muted-foreground" />
        </div>

        <div className="flex flex-col gap-1">
          <p className="text-xs font-semibold text-foreground">
            هنوز حساب بانکی ثبت نشده است.
          </p>
          <p className="max-w-[168px] text-center text-xs text-muted-foreground">
            برای شروع واریز و برداشت ابتدا باید حساب بانکی را ثبت کنید.
          </p>
        </div>

        <Button
          variant="secondary"
          size="sm"
          className="gap-1.5"
          onClick={() => setAddOpen(true)}
          disabled={!userUuid}
          data-attr="withdraw-fiat-empty-add-bank-btn-add-bank-account"
          id="withdraw-fiat-empty-add-bank-btn-add-bank-account"
        >
          <Plus className="size-4" />
          افزودن حساب جدید
        </Button>
      </div>

      {addOpen ? (
        <AddBankAccountModal
          open={addOpen}
          onOpenChange={setAddOpen}
          userUuid={userUuid}
          onSuccess={() => {
            setAddOpen(false);
            onAccountAdded?.();
          }}
        />
      ) : null}
    </>
  );
}
