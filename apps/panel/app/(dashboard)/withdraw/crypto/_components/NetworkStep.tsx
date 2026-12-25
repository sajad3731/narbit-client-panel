"use client";

import { cn } from "@narbit/uikit";
import { ArrowDownToLine, Calculator } from "lucide-react";
import React from "react";
import type { WithdrawNetworkOptionNormalized } from "@narbit/data";
import { RemoteLogoImage } from "@/components/remote-logo-image";
import { CryptoStepList, isSameNetwork } from "../../../_shared/crypto-flow";
import { interpolate, messages } from "../_data/messages";
import {
  networkDisplayName,
  networkPrimaryLabel,
} from "../_data/network-label";
import {
  filterNetworksByQuery,
  isNetworkWithdrawable,
  networksForCurrency,
} from "../_data/withdraw-options";
import { useCryptoWithdraw } from "./crypto-withdraw-provider";
import { preloadWithdrawDetail } from "./lazy-steps";

const NetworkStep = () => {
  const { state, actions, meta } = useCryptoWithdraw();
  const items = meta.options.items;
  const code = meta.selectedCurrency?.currency_type_meta.code ?? "";

  return (
    <CryptoStepList
      labels={{
        search: messages.search,
        searchClear: messages.searchClear,
        profileUnavailable: messages.profileUnavailable,
        error: messages.network.error,
        retry: messages.retry,
        next: messages.next,
      }}
      status={meta.options}
      onRetry={meta.options.refetch}
      isNextDisabled={!meta.canProceedNetwork}
      onNext={actions.goNext}
      onNextPreload={preloadWithdrawDetail}
      rootClassName="w-full relative"
      listClassName="w-full h-[calc(100dvh-220px)]  lg:h-[calc(100dvh-380px)] pb-[72px] lg:pb-12 flex flex-col items-center mt-4 custom-scroll overflow-y-scroll relative"
      ctaPlacement="after-list"
      analyticsId="withdraw-crypto-network-step"
    >
      {(deferredQuery) => (
        <div className="flex w-full flex-col gap-2">
          {filterNetworksByQuery(
            networksForCurrency(items, state.currency),
            deferredQuery,
            networkDisplayName
          ).map((item) => (
            <NetworkCard
              key={`${item.chain}-${item.network_type}`}
              network={item}
              currencyCode={code}
              isSelected={isSameNetwork(state.network, item)}
              isDisabled={!isNetworkWithdrawable(item, meta.availableBalance)}
              onSelect={() => {
                if (!isNetworkWithdrawable(item, meta.availableBalance)) return;
                actions.selectNetwork(item);
              }}
            />
          ))}
        </div>
      )}
    </CryptoStepList>
  );
};

export default NetworkStep;

const NetworkCard = ({
  network,
  currencyCode: code,
  isSelected,
  isDisabled,
  onSelect,
}: {
  network: WithdrawNetworkOptionNormalized;
  currencyCode: string;
  isSelected: boolean;
  isDisabled?: boolean;
  onSelect: () => void;
}) => {
  return (
    <div
      className={cn(
        "w-full cursor-pointer rounded-lg border border-transparent p-4 transition-colors duration-300 hover:border-orange-600",
        isSelected && "border-orange-600!",
        isDisabled && "cursor-not-allowed! opacity-30"
      )}
      onClick={isDisabled ? undefined : onSelect}
      data-attr="withdraw-crypto-network-card-select-network"
      id={`withdraw-crypto-network-card-select-network-${network.chain.toLowerCase()}-${network.network_type.toLowerCase()}`}
      data-ph-capture-attribute-network={network.network_type}
      data-ph-capture-attribute-chain={network.chain}
    >
      <div className="flex w-full items-center gap-x-2">
        <RemoteLogoImage
          src={network.chain_meta.logo_url}
          alt={network.chain_meta.persian_name || network.chain}
          fallbackText={network.chain}
          size={24}
          className="h-6 w-6 bg-muted"
        />

        <div className="text-xs font-medium text-foreground">
          {networkPrimaryLabel(network)}
        </div>
        <div className="text-xs font-medium text-muted-foreground">
          {networkDisplayName(network)}
        </div>
        {isDisabled ? (
          <div className="rounded-full bg-muted-foreground px-2.5 py-0.5 text-xs font-medium text-background">
            {network.is_active
              ? messages.insufficientBalance
              : messages.inactive}
          </div>
        ) : null}
      </div>
      <div className="mt-2 flex w-full items-center gap-x-2">
        <ArrowDownToLine className="h-4 w-4 text-muted-foreground" />
        <div className="text-xs font-medium text-muted-foreground">
          {interpolate(messages.network.minWithdraw, {
            amount: network.minimum_withdraw_amount,
            currency: code,
          })}
        </div>
      </div>
      <div className="mt-2 flex items-center gap-x-2">
        <Calculator className="h-4 w-4 text-muted-foreground" />
        <div className="text-xs font-medium text-muted-foreground">
          {interpolate(messages.network.fee, {
            amount: network.withdraw_fee,
            currency: code,
          })}
        </div>
      </div>
    </div>
  );
};
