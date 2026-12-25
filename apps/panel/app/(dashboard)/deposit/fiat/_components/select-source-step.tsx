"use client";

import React, { useState } from "react";
import { Alert, AlertDescription, Button } from "@narbit/uikit";
import { CreditCard, Plus } from "lucide-react";
import {
  type BankAccountItemOutputDTOV1,
  useApiRouterTypeFIATSearchBankAccounts,
} from "@narbit/data";
import { BankAccountInfoCard, useProfileUser } from "@/components/profile";
import { AddBankAccountModal } from "@/components/profile/modals/add-bank-account-modal";
import { SelectSourceStepSkeleton } from "./select-source-step-skeleton";

interface SelectSourceStepProps {
  selectedAccountUuid: string | null;
  onSelect: (account: BankAccountItemOutputDTOV1) => void;
}

export function SelectSourceStep({
  selectedAccountUuid,
  onSelect,
}: SelectSourceStepProps) {
  const { userUuid } = useProfileUser();
  const [addOpen, setAddOpen] = useState(false);

  const {
    isLoading,
    isError,
    refetch,
    isFetching,
    data: bankAccountsData,
  } = useApiRouterTypeFIATSearchBankAccounts(userUuid);

  if (isLoading) {
    return <SelectSourceStepSkeleton />;
  }

  if (isError) {
    return (
      <Alert variant="destructive" dir="rtl">
        <AlertDescription className="flex items-center justify-between gap-3">
          <span>دریافت لیست حساب‌های بانکی با خطا مواجه شد.</span>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => void refetch()}
            disabled={isFetching}
            data-attr="deposit-fiat-source-retry-btn-retry-bank-accounts"
            id="deposit-fiat-source-retry-btn-retry-bank-accounts"
          >
            تلاش مجدد
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  if (bankAccountsData?.data?.items?.length === 0) {
    return (
      <>
        <div className="my-auto flex h-full min-h-80 flex-col items-center justify-center gap-4 px-4 text-center">
          <CreditCard className="size-10 stroke-1 text-muted-foreground" />
          <div className="space-y-1">
            <p className="text-sm font-bold text-foreground">
              حسابی ثبت نشده است
            </p>
            <p className="max-w-[168px] text-xs text-muted-foreground">
              برای شروع واریز و برداشت ابتدا باید حساب بانکی خود را ثبت کنید.
            </p>
          </div>
          <Button
            size="sm"
            className="gap-1.5"
            onClick={() => setAddOpen(true)}
            disabled={!userUuid}
            variant="secondary"
            data-attr="deposit-fiat-source-empty-add-bank-btn-add-bank-account"
            id="deposit-fiat-source-empty-add-bank-btn-add-bank-account"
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
              void refetch();
            }}
          />
        ) : null}
      </>
    );
  }

  return (
    <>
      <div className="grid gap-3 md:grid-cols-2" dir="rtl">
        {bankAccountsData?.data?.items?.map((account) => {
          const isSelected = account.bank_account_uuid === selectedAccountUuid;
          return (
            <button
              key={account.bank_account_uuid}
              type="button"
              onClick={() => onSelect(account)}
              className="block w-full rounded-2xl text-right outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-pressed={isSelected}
              data-attr="deposit-fiat-source-card-select-source-account"
              id={`deposit-fiat-source-card-select-source-account-${account.bank_account_uuid}`}
            >
              <BankAccountInfoCard
                bankName={account.bank_type_meta.persian_name}
                bankLogoUrl={account.bank_type_meta.logo_url}
                cardNumber={account.card_number}
                shebaNumber={account.sheba_number}
                onAddCard={() => setAddOpen(true)}
                isPendingStatus={
                  account.status_type === "PENDING_FOR_CARD_NUMBER" ||
                  account.status_type === "PENDING_FOR_SHEBA_NUMBER"
                }
              />
            </button>
          );
        })}

        <Button
          variant="secondary"
          className="md:hidden"
          onClick={() => setAddOpen(true)}
          disabled={!userUuid}
          data-attr="deposit-fiat-source-mobile-add-bank-btn-add-bank-account"
          id="deposit-fiat-source-mobile-add-bank-btn-add-bank-account"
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
            void refetch();
          }}
        />
      ) : null}
    </>
  );
}
