"use client";

import { cn } from "@narbit/uikit";
import React from "react";
import type { WithdrawCurrencyOptionNormalized } from "@narbit/data";
import { formatIrt } from "@narbit/utils";
import StatefulText from "@/components/stateful-text/StatefulText";
import { RemoteLogoImage } from "@/components/remote-logo-image";
import { useProfileUser } from "@/components/profile";
import {
  CryptoStepList,
  WithdrawCurrencyListSkeleton,
  useWithdrawCurrencySearchList,
} from "../../../_shared/crypto-flow";
import {
  isCurrencyLowBalance,
  isCurrencyWithdrawable,
  selectAllCurrencies,
} from "../_data/withdraw-options";
import { messages } from "../_data/messages";
import { useCryptoWithdraw } from "./crypto-withdraw-provider";
import { useBalanceVisibility } from "@/lib/balance-visibility";

const CurrencyStep = () => {
  const { state, actions, meta } = useCryptoWithdraw();
  const isBalanceVisible = useBalanceVisibility(
    (store) => store.isBalanceVisible
  );
  const { userUuid } = useProfileUser();
  const { items, status, onQueryChange, onDebouncedQueryChange } =
    useWithdrawCurrencySearchList({
      userUuid,
      enabled: Boolean(userUuid),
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
      loadingFallback={<WithdrawCurrencyListSkeleton />}
      rootClassName="w-full relative"
      listClassName="w-full h-[calc(100dvh-232px)]  lg:h-[calc(100dvh-380px)] pb-[72px] lg:pb-12 flex flex-col items-center mt-4 custom-scroll overflow-y-scroll relative"
      ctaPlacement="after-list"
      analyticsId="withdraw-crypto-currency-step"
    >
      {() => (
        <div className="flex w-full flex-wrap items-stretch gap-2 lg:gap-3">
          {items.map((item) => (
            <div key={item.currency_type} className="w-full">
              <CurrencyCard
                option={item}
                isSelected={state.currency === item.currency_type}
                isDisabled={!isCurrencyWithdrawable(item)}
                isBalanceVisible={isBalanceVisible}
                onSelect={() => {
                  if (!isCurrencyWithdrawable(item)) return;
                  actions.selectCurrency(item.currency_type);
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
  isBalanceVisible,
  onSelect,
}: {
  option: WithdrawCurrencyOptionNormalized;
  isSelected: boolean;
  isDisabled?: boolean;
  isBalanceVisible: boolean;
  onSelect: () => void;
}) => {
  const currencyMeta = option.currency_type_meta;
  const lowBalance = isCurrencyLowBalance(option);

  return (
    <div
      className={cn(
        "flex w-full cursor-pointer items-center justify-between rounded-lg border border-transparent p-4 transition-colors duration-300 hover:border-orange-600",
        isSelected && "border-orange-600!",
        isDisabled && "cursor-not-allowed! opacity-30"
      )}
      onClick={isDisabled ? undefined : onSelect}
      data-attr="withdraw-crypto-currency-card-select-currency"
      id={`withdraw-crypto-currency-card-select-currency-${option.currency_type.toLowerCase()}`}
      data-ph-capture-attribute-asset={option.currency_type}
    >
      <div className="flex items-center gap-x-2">
        <RemoteLogoImage
          src={currencyMeta.logo_url}
          alt={currencyMeta.persian_name || currencyMeta.code}
          fallbackText={currencyMeta.code}
          size={24}
          className="h-6 w-6 bg-muted"
        />
        <div>
          <div className="flex items-center gap-x-1">
            <div className="text-xs font-bold text-foreground">
              {currencyMeta.persian_name}
            </div>
            <div className="text-xs font-medium text-muted-foreground">
              {currencyMeta.code}
            </div>
          </div>
          {lowBalance && (
            <div className="mt-2 rounded-full bg-muted-foreground px-2.5 py-0.5 text-xs font-medium text-background">
              {messages.insufficientBalance}
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-col items-end">
        <div className="flex items-center gap-x-1">
          <div className="text-xs font-medium text-foreground">
            {currencyMeta.code}
          </div>
          <StatefulText
            className="text-xs font-medium text-foreground"
            isHidden={!isBalanceVisible}
          >
            {option.available_balance}
          </StatefulText>
        </div>
        <div className="mt-1 flex items-center gap-x-1">
          <StatefulText
            className="text-xs font-medium text-foreground"
            isHidden={!isBalanceVisible}
          >
            {formatIrt(option.balance_value_in_irt, {
              maximumFractionDigits: 0,
            })}
          </StatefulText>
          <div className="text-xs font-medium text-foreground">
            {messages.toman}
          </div>
        </div>
      </div>
    </div>
  );
};
