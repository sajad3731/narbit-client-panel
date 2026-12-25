"use client";

import { cn } from "@narbit/uikit";
import { Star } from "lucide-react";
import React from "react";
import type { WithdrawCurrencyOptionNormalized } from "@narbit/data";
import { useProfileUser } from "@/components/profile";
import {
  CryptoPickerModal,
  CurrencyPickerListSkeleton,
  useWithdrawCurrencySearchList,
} from "../../../_shared/crypto-flow";
import { messages } from "../_data/messages";
import {
  isCurrencyLowBalance,
  isCurrencyWithdrawable,
  selectAllCurrencies,
} from "../_data/withdraw-options";
import { useCryptoWithdraw } from "./crypto-withdraw-provider";
import { RemoteLogoImage } from "@/components/remote-logo-image";

const CurrencyPickerModal = ({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) => {
  const { actions, meta } = useCryptoWithdraw();
  const { userUuid } = useProfileUser();
  const { items, status, onQueryChange, onDebouncedQueryChange } =
    useWithdrawCurrencySearchList({
      userUuid,
      enabled: isOpen && Boolean(userUuid),
      baseItems: selectAllCurrencies(meta.options.items),
      baseStatus: {
        isProfileUnavailable: meta.options.isProfileUnavailable,
        isLoading: meta.options.isLoading,
        isError: meta.options.isError,
        errorMessage: meta.options.errorMessage,
        refetch: meta.options.refetch,
      },
      fallbackError: messages.currency.error,
    });

  const selectCurrency = (option: WithdrawCurrencyOptionNormalized) => {
    if (!isCurrencyWithdrawable(option)) return;
    actions.selectCurrency(option.currency_type);
    onClose();
  };

  return (
    <CryptoPickerModal
      isOpen={isOpen}
      onClose={onClose}
      onQueryChange={onQueryChange}
      onDebouncedQueryChange={onDebouncedQueryChange}
      labels={{
        title: messages.currency.pickerTitle,
        close: messages.close,
        search: messages.search,
        searchClear: messages.searchClear,
        filterAll: messages.filters.all,
        filterPopular: messages.filters.popular,
      }}
      analyticsId="withdraw-crypto-currency-picker"
    >
      {() => {
        if (status.isLoading) {
          return <CurrencyPickerListSkeleton />;
        }

        if (status.isError) {
          return (
            <div className="flex flex-col items-center justify-center gap-3 py-16">
              <p className="text-sm text-muted-foreground">
                {status.errorMessage ?? messages.currency.error}
              </p>
            </div>
          );
        }

        return items.map((item) => {
          const currencyMeta = item.currency_type_meta;
          const isDisabled = !isCurrencyWithdrawable(item);
          return (
            <div
              key={item.currency_type}
              className="flex w-full cursor-pointer items-center gap-x-2 border-b border-muted py-6 last:border-none"
              onClick={() => {
                selectCurrency(item);
              }}
              data-attr="withdraw-crypto-currency-picker-row-select-currency"
              id={`withdraw-crypto-currency-picker-row-select-currency-${item.currency_type.toLowerCase()}`}
              data-ph-capture-attribute-asset={item.currency_type}
            >
              <div
                className={cn(
                  "flex items-center gap-x-2",
                  isDisabled && "opacity-30"
                )}
              >
                <Star className="h-5 w-5 text-muted-foreground" />

                <RemoteLogoImage
                  src={item.currency_type_meta.logo_url}
                  alt={currencyMeta.code}
                  fallbackText={currencyMeta.code}
                  size={24}
                  className="h-6 w-6"
                />

                <div className="text-xs font-medium text-foreground">
                  {currencyMeta.persian_name}
                </div>

                <div className="text-xs font-medium text-muted-foreground">
                  {currencyMeta.code}
                </div>
              </div>

              {isDisabled && (
                <div className="rounded-full bg-muted-foreground px-2.5 py-0.5 text-xs font-medium text-background">
                  {item.is_active && isCurrencyLowBalance(item)
                    ? messages.insufficientBalance
                    : messages.inactive}
                </div>
              )}
            </div>
          );
        });
      }}
    </CryptoPickerModal>
  );
};

export default CurrencyPickerModal;
