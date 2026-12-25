"use client";

import { cn } from "@narbit/uikit";
import { Star } from "lucide-react";
import React from "react";
import type { DepositCurrencyOptionNormalized } from "@narbit/data";
import { RemoteLogoImage } from "@/components/remote-logo-image";
import { useProfileUser } from "@/components/profile";
import {
  CryptoPickerModal,
  CurrencyPickerListSkeleton,
  useDepositCurrencySearchList,
} from "../../../_shared/crypto-flow";
import { selectAllCurrencies } from "../_data/deposit-options";
import { messages } from "../_data/messages";
import { useCryptoDeposit } from "./crypto-deposit-provider";

const CurrencyPickerModal = ({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) => {
  const { state, actions, meta } = useCryptoDeposit();
  const { userUuid } = useProfileUser();
  const { items, status, onQueryChange, onDebouncedQueryChange } =
    useDepositCurrencySearchList({
      userUuid,
      enabled: isOpen && Boolean(userUuid),
      baseItems: selectAllCurrencies(meta.options.items),
      baseStatus: meta.options,
      fallbackError: messages.currency.error,
    });

  const selectCurrency = (option: DepositCurrencyOptionNormalized) => {
    if (!option.is_active) return;
    actions.selectCurrency(option.currency_type, option.currency_type_meta);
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
      analyticsId="deposit-crypto-currency-picker"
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
          const selected = state.currency === item.currency_type;

          return (
            <div
              key={item.currency_type}
              className="flex w-full cursor-pointer items-center gap-x-2 border-b border-muted py-6 last:border-none"
              onClick={() => {
                selectCurrency(item);
              }}
              data-attr="deposit-crypto-currency-picker-row-select-currency"
              id={`deposit-crypto-currency-picker-row-select-currency-${item.currency_type.toLowerCase()}`}
              data-ph-capture-attribute-asset={item.currency_type}
            >
              <div
                className={cn(
                  "flex items-center gap-x-2",
                  !item.is_active && "opacity-30",
                  selected && "text-orange-600"
                )}
              >
                <Star className="h-5 w-5 text-muted-foreground" />

                <RemoteLogoImage
                  src={currencyMeta.logo_url}
                  alt={currencyMeta.persian_name || currencyMeta.code}
                  fallbackText={currencyMeta.code}
                  size={24}
                  className="h-6 w-6 bg-muted"
                />

                <div className="text-xs font-medium text-foreground">
                  {currencyMeta.persian_name}
                </div>

                <div className="text-xs font-medium text-muted-foreground">
                  {currencyMeta.code}
                </div>
              </div>

              {!item.is_active && (
                <div className="rounded-full bg-muted-foreground px-2.5 py-0.5 text-xs font-medium text-background">
                  {messages.inactive}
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
