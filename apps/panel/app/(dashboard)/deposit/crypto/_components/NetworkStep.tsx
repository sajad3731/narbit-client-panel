"use client";

import { cn } from "@narbit/uikit";
import React from "react";
import type { DepositNetworkOptionNormalized } from "@narbit/data";
import { CryptoStepList, isSameNetwork } from "../../../_shared/crypto-flow";
import {
  filterNetworksByQuery,
  networksForCurrency,
} from "../_data/deposit-options";
import { messages } from "../_data/messages";
import {
  networkDisplayName,
  networkPrimaryLabel,
} from "../_data/network-label";
import { useCryptoDeposit } from "./crypto-deposit-provider";
import { preloadWalletAddressStep } from "./lazy-steps";
import { RemoteLogoImage } from "@/components/remote-logo-image";

const NetworkStep = () => {
  const { state, actions, meta } = useCryptoDeposit();
  const items = meta.options.items;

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
      onNextPreload={preloadWalletAddressStep}
      rootClassName="w-full"
      listClassName="w-full h-[calc(100dvh-208px)] lg:h-[calc(100dvh-380px)] pb-[72px] lg:pb-12 flex flex-col items-center mt-4 custom-scroll overflow-y-auto relative"
      ctaPlacement="inside-list"
      analyticsId="deposit-crypto-network-step"
    >
      {(deferredQuery) => (
        <div className="flex w-full flex-col gap-y-2 overflow-y-auto lg:h-full">
          {filterNetworksByQuery(
            networksForCurrency(items, state.currency),
            deferredQuery,
            networkDisplayName
          ).map((item) => (
            <NetworkCard
              key={`${item.chain}-${item.network_type}`}
              network={item}
              isSelected={isSameNetwork(state.network, item)}
              isDisabled={!item.is_active}
              onSelect={() => {
                if (!item.is_active) return;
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
  isSelected,
  isDisabled,
  onSelect,
}: {
  network: DepositNetworkOptionNormalized;
  isSelected: boolean;
  isDisabled?: boolean;
  onSelect: () => void;
}) => {
  return (
    <div
      className={cn(
        "flex w-full cursor-pointer items-center gap-x-2 rounded-lg border border-transparent p-4 transition-colors duration-300 hover:border-orange-600",
        isSelected && "border-orange-600!",
        isDisabled && "cursor-not-allowed! opacity-30"
      )}
      onClick={isDisabled ? undefined : onSelect}
      data-attr="deposit-crypto-network-card-select-network"
      id={`deposit-crypto-network-card-select-network-${network.chain.toLowerCase()}-${network.network_type.toLowerCase()}`}
      data-ph-capture-attribute-network={network.network_type}
      data-ph-capture-attribute-chain={network.chain}
    >
      <RemoteLogoImage
        src={network.chain_meta.logo_url}
        alt={network.chain_meta.persian_name || network.chain_meta.code}
        fallbackText={network.chain_meta.code}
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
          {messages.inactive}
        </div>
      ) : null}
    </div>
  );
};
