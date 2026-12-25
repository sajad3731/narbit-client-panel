"use client";

import React, { useCallback, useMemo, useState } from "react";
import { Alert, AlertDescription, Button, Spinner } from "@narbit/uikit";
import { CreditCard, Plus, PlusIcon } from "lucide-react";
import { toast } from "sonner";
import {
  type BankAccountItemOutputDTOV1,
  useApiRouterTypeFIATDeleteBankAccount,
  useApiRouterTypeFIATSearchBankAccounts,
} from "@narbit/data";
import { BankAccountInfoCard, useProfileUser } from "@/components/profile";
import { FeatureGuard } from "@/components/features";
import {
  type AddBankAccountActiveTab,
  AddBankAccountModal,
} from "@/components/profile/modals/add-bank-account-modal";
import { DeleteBankAccountModal } from "@/components/profile/modals/delete-bank-account-modal";
import { extractApiErrorMessage } from "@/lib/api/error-message";
import { SUPPRESS_ERROR_TOAST } from "@/lib/api/query-client";

export default function ProfileBanksPage() {
  const { userUuid } = useProfileUser();

  const { data, isLoading, isError, refetch, isFetching } =
    useApiRouterTypeFIATSearchBankAccounts(userUuid);

  const {
    mutate: deleteBankAccount,
    isPending: isDeleting,
    variables: deletingVars,
  } = useApiRouterTypeFIATDeleteBankAccount(SUPPRESS_ERROR_TOAST);

  const [openAddBankAccountModal, setOpenAddBankAccountModal] = useState(false);
  const [addBankAccountModalMode, setAddBankAccountModalMode] =
    useState<AddBankAccountActiveTab | null>(null);
  // Keep a snapshot of the target account so the modal can stay mounted while
  // `deleteOpen` flips to false — otherwise Vaul/Dialog unmount instantly and
  // the close animation is skipped.
  const [accountToDelete, setAccountToDelete] =
    useState<BankAccountItemOutputDTOV1 | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const accounts = useMemo<BankAccountItemOutputDTOV1[]>(() => {
    const items = data?.data?.items ?? [];
    return [...items].sort((a, b) => Number(b.is_pinned) - Number(a.is_pinned));
  }, [data]);

  const handleConfirmDelete = useCallback(() => {
    if (!accountToDelete || !userUuid) return;
    deleteBankAccount(
      { userUuid, bankAccountUuid: accountToDelete.bank_account_uuid },
      {
        onSuccess: () => {
          toast.success("حساب بانکی حذف شد.");
          setDeleteOpen(false);
          void refetch();
        },
        onError: (err) => {
          toast.error(
            extractApiErrorMessage(err, "حذف حساب بانکی با خطا مواجه شد.")
          );
        },
      }
    );
  }, [accountToDelete, userUuid, deleteBankAccount, refetch]);

  return (
    <FeatureGuard feature="PROFILE_BANK">
      <div
        className="mx-auto flex w-full flex-col gap-6 lg:w-[638px]"
        dir="rtl"
      >
        <div className="flex items-center justify-between">
          <p className="text-xl font-bold text-foreground">حساب‌های بانکی</p>
          <Button
            variant="secondary"
            size="sm"
            className="gap-1.5"
            onClick={() => {
              setOpenAddBankAccountModal(true);
              setAddBankAccountModalMode("BOTH");
            }}
            data-attr="profile-banks-add-btn-add-bank-account"
            id="profile-banks-add-btn-add-bank-account"
          >
            <Plus className="h-4 w-4" />
            افزودن حساب جدید
          </Button>
        </div>

        {isLoading ? (
          <div className="flex min-h-60 items-center justify-center">
            <Spinner className="size-6 text-muted-foreground" />
          </div>
        ) : isError ? (
          <Alert variant="destructive">
            <AlertDescription className="flex items-center justify-between gap-3">
              <span>دریافت لیست حساب‌های بانکی با خطا مواجه شد.</span>
              <Button
                size="sm"
                variant="secondary"
                disabled={isFetching}
                onClick={() => void refetch()}
                data-attr="profile-banks-retry-btn-retry-bank-accounts"
                id="profile-banks-retry-btn-retry-bank-accounts"
              >
                تلاش مجدد
              </Button>
            </AlertDescription>
          </Alert>
        ) : accounts.length === 0 ? (
          <div className="flex h-[calc(100dvh-200px)] w-full flex-col items-center justify-center lg:h-[30vh]">
            <CreditCard className="h-10! w-10! stroke-1 text-muted-foreground" />
            <div className="mt-4 text-center text-xs font-semibold text-foreground">
              هنوز حساب بانکی ثبت نشده است.
            </div>
            <div className="mt-1 max-w-40 text-center text-xs font-medium text-muted-foreground">
              برای شروع واریز و برداشت ابتدا باید حساب بانکی را ثبت کنید.
            </div>
            <div className="fixed right-0 bottom-0 w-full p-4 lg:hidden">
              <Button
                variant={"secondary"}
                className="w-full"
                onClick={() => {
                  setOpenAddBankAccountModal(true);
                  setAddBankAccountModalMode("BOTH");
                }}
                data-attr="profile-banks-empty-add-btn-add-bank-account"
                id="profile-banks-empty-add-btn-add-bank-account"
              >
                <PlusIcon className="h-4 w-4" />
                افزودن حساب جدید
              </Button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {accounts.map((account) => {
              const isCurrentDeleting =
                isDeleting &&
                deletingVars?.bankAccountUuid === account.bank_account_uuid;
              return (
                <BankAccountInfoCard
                  key={account.bank_account_uuid}
                  bankName={account.bank_type_meta.persian_name}
                  bankLogoUrl={account.bank_type_meta.logo_url}
                  cardNumber={account.card_number}
                  shebaNumber={account.sheba_number}
                  showDelete
                  isDeleting={isCurrentDeleting}
                  onDelete={() => {
                    setAccountToDelete(account);
                    setDeleteOpen(true);
                  }}
                  onAddCard={() => {
                    setAddBankAccountModalMode("CARD_NUMBER");
                    setOpenAddBankAccountModal(true);
                  }}
                  isPendingStatus={
                    account.status_type === "PENDING_FOR_CARD_NUMBER" ||
                    account.status_type === "PENDING_FOR_SHEBA_NUMBER"
                  }
                />
              );
            })}
          </div>
        )}

        <AddBankAccountModal
          open={openAddBankAccountModal}
          onOpenChange={setOpenAddBankAccountModal}
          userUuid={userUuid}
          onSuccess={() => {
            void refetch();
          }}
          activeTab={addBankAccountModalMode}
        />

        {accountToDelete ? (
          <DeleteBankAccountModal
            open={deleteOpen}
            onOpenChange={setDeleteOpen}
            bankName={accountToDelete.bank_type_meta.persian_name}
            bankLogoUrl={accountToDelete.bank_type_meta.logo_url}
            cardNumber={accountToDelete.card_number}
            shebaNumber={accountToDelete.sheba_number}
            isDeleting={isDeleting}
            onConfirm={handleConfirmDelete}
            isPendingStatus={
              accountToDelete.status_type === "PENDING_FOR_CARD_NUMBER" ||
              accountToDelete.status_type === "PENDING_FOR_SHEBA_NUMBER"
            }
          />
        ) : null}
      </div>
    </FeatureGuard>
  );
}
