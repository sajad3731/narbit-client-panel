"use client";

import React, { useMemo, useState } from "react";
import { X, ChevronDown, PlusIcon } from "lucide-react";
import { Alert, AlertDescription, Button, Spinner } from "@narbit/uikit";
import {
  type BankAccountItemOutputDTOV1,
  ActivationStatusType,
  useApiRouterTypeFIATSearchBankAccounts,
} from "@narbit/data";
import { useProfileUser } from "@/components/profile";
import Image from "next/image";
import { DrawerOrModal } from "@/components/drawer-or-modal";
import { formatBankCardNumber } from "@narbit/utils";
import Link from "next/link";
import { AddBankAccountModal } from "@/components/profile/modals";

interface BankAccountSelectProps {
  selectedAccountUuid: string | null;
  onSelect: (account: BankAccountItemOutputDTOV1) => void;
}

export function BankAccountSelect({
  selectedAccountUuid,
  onSelect,
}: BankAccountSelectProps) {
  const { userUuid } = useProfileUser();

  const { data, isLoading, isError, refetch, isFetching } =
    useApiRouterTypeFIATSearchBankAccounts(userUuid);

  const accounts = useMemo<BankAccountItemOutputDTOV1[]>(() => {
    const items = data?.data?.items ?? [];
    return items
      .filter((a) => a.status_type === ActivationStatusType.ACTIVE)
      .sort((a, b) => Number(b.is_pinned) - Number(a.is_pinned));
  }, [data]);

  const [isBankAccountsModalOpen, setIsBankAccountsModalOpen] = useState(false);
  const [isAddBankAccountModalOpen, setIsAddBankAccountModalOpen] =
    useState(false);

  const closeBankAccountModal = () => {
    setIsBankAccountsModalOpen(false);
  };

  const openAddBankAccountModal = () => {
    setIsAddBankAccountModalOpen(true);
    closeBankAccountModal();
  };

  const closeAddBankAccountModal = () => {
    setIsAddBankAccountModalOpen(false);
  };

  const selectedAccount = useMemo(
    () =>
      accounts.find((a) => a.bank_account_uuid === selectedAccountUuid) ?? null,
    [accounts, selectedAccountUuid]
  );

  if (isLoading) {
    return (
      <div className="flex h-[68px] items-center justify-center">
        <Spinner className="size-5 text-muted-foreground" />
      </div>
    );
  }

  if (isError) {
    return (
      <Alert variant="destructive" dir="rtl" className="py-2">
        <AlertDescription className="flex items-center justify-between gap-3">
          <span>دریافت حساب‌های بانکی با خطا مواجه شد.</span>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => void refetch()}
            disabled={isFetching}
            data-attr="withdraw-fiat-destination-retry-btn-retry-bank-accounts"
            id="withdraw-fiat-destination-retry-btn-retry-bank-accounts"
          >
            تلاش مجدد
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <>
      <div className="w-full">
        <div className="text-sm font-medium text-foreground">حساب مقصد</div>
        <div
          className="mt-2 flex h-10 w-full cursor-pointer items-center justify-between rounded-md border border-input px-2"
          onClick={() => {
            setIsBankAccountsModalOpen(true);
          }}
          data-attr="withdraw-fiat-destination-trigger-open-account-picker"
          id="withdraw-fiat-destination-trigger-open-account-picker"
        >
          {selectedAccount ? (
            <div className="flex items-center gap-x-3">
              <Image
                src={selectedAccount?.bank_type_meta.logo_url}
                width={20}
                height={20}
                alt="bank-logo"
                className="h-5 w-5"
              />
              <div className="text-sm font-normal text-foreground">
                {selectedAccount?.sheba_number ?? selectedAccount?.card_number}
              </div>
            </div>
          ) : (
            <div className="text-sm font-medium text-muted-foreground">
              انتخاب حساب بانکی
            </div>
          )}
          <ChevronDown className="h-4 w-4 text-foreground" />
        </div>
      </div>

      <BankAccountsModal
        isOpen={isBankAccountsModalOpen}
        onClose={closeBankAccountModal}
        accounts={accounts}
        onSelect={onSelect}
        openAddBankAccountModal={openAddBankAccountModal}
      />

      <AddBankAccountModal
        open={isAddBankAccountModalOpen}
        onOpenChange={closeAddBankAccountModal}
        userUuid={userUuid}
        onSuccess={() => {
          void refetch();
        }}
      />
    </>
  );
}

const BankAccountsModal = ({
  isOpen,
  onClose,
  accounts,
  onSelect,
  openAddBankAccountModal,
}: {
  isOpen: boolean;
  onClose: () => void;
  accounts: BankAccountItemOutputDTOV1[];
  onSelect: (account: BankAccountItemOutputDTOV1) => void;
  openAddBankAccountModal: () => void;
}) => {
  return (
    <DrawerOrModal
      open={isOpen}
      onOpenChange={onClose}
      showCloseButton={false}
      dialogContentClassName="max-w-[400px]"
      title={
        <div className="flex w-full items-center justify-between">
          <div className="text-xl font-bold text-primary">انتخاب مقصد</div>
          <button
            type="button"
            onClick={onClose}
            className="hidden h-6! w-6! items-center justify-center border-none! text-foreground transition-colors outline-none lg:flex"
            aria-label="بستن"
            autoFocus={false}
            data-attr="withdraw-fiat-account-picker-close-btn-close-picker"
            id="withdraw-fiat-account-picker-close-btn-close-picker"
          >
            <X className="h-6 w-6" />
          </button>
          <Link
            href={"/profile/banks"}
            className="lg:hidden"
            data-attr="withdraw-fiat-account-picker-mobile-manage-link-go-to-bank-accounts"
            id="withdraw-fiat-account-picker-mobile-manage-link-go-to-bank-accounts"
          >
            <Button variant={"outline"}>مدیریت حساب‌ها</Button>
          </Link>
        </div>
      }
    >
      <div className="max-h-[70dvh] w-full overflow-y-auto">
        <div className="flex w-full flex-col gap-y-4">
          {accounts.map((item) => (
            <div
              key={item.bank_account_uuid}
              className="relative w-full cursor-pointer overflow-hidden rounded-xl bg-primary-foreground p-6"
              onClick={() => {
                onSelect(item);
                onClose();
              }}
              data-attr="withdraw-fiat-account-picker-card-select-destination-account"
              id={`withdraw-fiat-account-picker-card-select-destination-account-${item.bank_account_uuid}`}
            >
              <div className="relative z-2 flex items-center justify-center gap-x-2">
                <Image
                  src={item.bank_type_meta.logo_url}
                  alt="bank-logo"
                  width={20}
                  height={20}
                  className="h-5 w-5"
                />
                <div className="text-sm font-bold text-foreground">
                  {item.bank_type_meta.persian_name}
                </div>
              </div>

              <div className="relative z-2 mt-4 flex w-full items-center justify-center rounded-lg bg-background/40 p-2 backdrop-blur">
                <div
                  style={{ direction: "ltr" }}
                  className="text-base font-bold text-foreground"
                >
                  {formatBankCardNumber(item.card_number ?? "")}
                </div>
              </div>

              {item.sheba_number && (
                <div className="relative z-2 mt-2 w-full text-center text-xs font-normal text-muted-foreground">
                  {item.sheba_number}
                </div>
              )}

              <Image
                src={item.bank_type_meta.logo_url}
                alt="bank-logo"
                width={112}
                height={112}
                className="absolute -right-1 -bottom-1 h-28 w-28 opacity-80 blur-[30px]"
              />
            </div>
          ))}
        </div>
        <div className="mt-6 flex w-full items-center gap-x-2">
          <Button
            size={"lg"}
            variant={"secondary"}
            className="flex-1"
            onClick={openAddBankAccountModal}
            data-attr="withdraw-fiat-account-picker-add-btn-add-bank-account"
            id="withdraw-fiat-account-picker-add-btn-add-bank-account"
          >
            <PlusIcon className="h-4 w-4" />
            افزودن حساب
          </Button>
          <Link
            className="hidden flex-1 lg:inline-block"
            href={"/profile/banks"}
            data-attr="withdraw-fiat-account-picker-manage-link-go-to-bank-accounts"
            id="withdraw-fiat-account-picker-manage-link-go-to-bank-accounts"
          >
            <Button size={"lg"} variant={"secondary"} className="w-full">
              مدیریت حساب‌ها
            </Button>
          </Link>
        </div>
      </div>
    </DrawerOrModal>
  );
};
