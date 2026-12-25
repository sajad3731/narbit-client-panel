"use client";

import { cn } from "@narbit/uikit";
import React from "react";
import type { DepositCurrencyOptionNormalized } from "@narbit/data";
import { RemoteLogoImage } from "@/components/remote-logo-image";
import { useProfileUser } from "@/components/profile";
import {
  CryptoStepList,
  DepositCurrencyListSkeleton,
  useDepositCurrencySearchList,
} from "../../../_shared/crypto-flow";
import { selectAllCurrencies } from "../_data/deposit-options";
import { messages } from "../_data/messages";
import { useCryptoDeposit } from "./crypto-deposit-provider";

const CurrencyStep = () => {
  const { state, actions, meta } = useCryptoDeposit();
  const { userUuid } = useProfileUser();
  const { items, status, onQueryChange, onDebouncedQueryChange } =
    useDepositCurrencySearchList({
      userUuid,
      enabled: Boolean(userUuid),
      baseItems: selectAllCurrencies(meta.options.items),
      baseStatus: meta.options,
      fallbackError: messages.currency.error,
    });

  return (
    <CryptoStepList
      labels={{
        search: messages.search,
        searchClear: messages.searchClear,
        profileUnavailable: messages.profileUnavailable,
        error: messages.currency.error,
        retry: messages.retry,
        next: messages.next,
      }}
      status={status}
      onRetry={status.refetch}
      onQueryChange={onQueryChange}
      onDebouncedQueryChange={onDebouncedQueryChange}
      isNextDisabled={!meta.canProceedCurrency}
      onNext={actions.goNext}
      loadingFallback={<DepositCurrencyListSkeleton />}
      rootClassName="w-full"
      listClassName="w-full h-[calc(100dvh-232px)]  lg:h-[calc(100dvh-380px)] pb-[72px] lg:pb-12 flex flex-col items-center mt-4 custom-scroll overflow-y-scroll relative"
      ctaPlacement="inside-list"
      analyticsId="deposit-crypto-currency-step"
    >
      {() => (
        <div className="flex w-full flex-wrap content-start items-start gap-2 overflow-y-auto lg:h-full lg:gap-3">
          {items.map((item) => (
            <div
              key={item.currency_type}
              className="w-[calc(50%-4px)] lg:w-[calc(33.33%-8px)]"
            >
              <CurrencyCard
                option={item}
                isSelected={state.currency === item.currency_type}
                isDisabled={!item.is_active}
                onSelect={() => {
                  if (!item.is_active) return;
                  actions.selectCurrency(
                    item.currency_type,
                    item.currency_type_meta
                  );
                }}
              />
            </div>
          ))}
        </div>
      )}
    </CryptoStepList>
  );
};

export default CurrencyStep;

const CurrencyCard = ({
  option,
  isSelected,
  isDisabled,
  onSelect,
}: {
  option: DepositCurrencyOptionNormalized;
  isSelected: boolean;
  isDisabled?: boolean;
  onSelect: () => void;
}) => {
  const currencyMeta = option.currency_type_meta;

  return (
    <div
      className={cn(
        "flex w-full cursor-pointer flex-col items-center gap-y-2 rounded-lg border border-transparent p-4 transition-colors duration-300 hover:border-orange-600",
        isSelected && "border-orange-600!",
        isDisabled && "cursor-not-allowed! opacity-30"
      )}
      onClick={isDisabled ? undefined : onSelect}
      data-attr="deposit-crypto-currency-card-select-currency"
      id={`deposit-crypto-currency-card-select-currency-${option.currency_type.toLowerCase()}`}
      data-ph-capture-attribute-asset={option.currency_type}
    >
      <RemoteLogoImage
        src={currencyMeta.logo_url}
        alt={currencyMeta.persian_name || currencyMeta.code}
        fallbackText={currencyMeta.code}
        size={24}
        className="h-8! w-8! bg-muted"
      />
      <div className="text-sm font-bold text-primary">
        {currencyMeta.persian_name}
      </div>
      {isDisabled ? (
        <div className="rounded-full bg-muted-foreground px-2.5 py-0.5 text-xs font-medium text-background">
          {messages.inactive}
        </div>
      ) : (
        <div className="text-xs font-medium text-muted-foreground">
          {currencyMeta.code}
        </div>
      )}
    </div>
  );
};
