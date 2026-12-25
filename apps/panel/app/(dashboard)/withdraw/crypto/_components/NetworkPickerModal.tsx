"use client";

import { cn } from "@narbit/uikit";
import React from "react";
import type { WithdrawNetworkOptionNormalized } from "@narbit/data";
import { CryptoPickerModal } from "../../../_shared/crypto-flow";
import { messages } from "../_data/messages";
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
import { RemoteLogoImage } from "@/components/remote-logo-image";

const NetworkPickerModal = ({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) => {
  const { state, actions, meta } = useCryptoWithdraw();
  const items = meta.options.items;

  const selectNetwork = (network: WithdrawNetworkOptionNormalized) => {
    if (!isNetworkWithdrawable(network, meta.availableBalance)) return;
    actions.selectNetwork(network);
    onClose();
  };

  return (
    <CryptoPickerModal
      isOpen={isOpen}
      onClose={onClose}
      labels={{
        title: messages.network.pickerTitle,
        close: messages.close,
        search: messages.search,
        searchClear: messages.searchClear,
        filterAll: messages.filters.all,
        filterPopular: messages.filters.popular,
      }}
      analyticsId="withdraw-crypto-network-picker"
    >
      {(deferredQuery) =>
        filterNetworksByQuery(
          networksForCurrency(items, state.currency),
          deferredQuery,
          networkDisplayName
        ).map((item) => (
          <div
            key={`${item.chain}-${item.network_type}`}
            className="flex w-full cursor-pointer items-center gap-x-2 border-b border-muted py-6 last:border-none"
            onClick={() => {
              selectNetwork(item);
            }}
            data-attr="withdraw-crypto-network-picker-row-select-network"
            id={`withdraw-crypto-network-picker-row-select-network-${item.chain.toLowerCase()}-${item.network_type.toLowerCase()}`}
            data-ph-capture-attribute-network={item.network_type}
            data-ph-capture-attribute-chain={item.chain}
          >
            <div
              className={cn(
                "flex items-center gap-x-2",
                !isNetworkWithdrawable(item, meta.availableBalance) &&
                  "opacity-30"
              )}
            >
              <RemoteLogoImage
                src={item.chain_meta.logo_url}
                alt={networkPrimaryLabel(item)}
                fallbackText={networkPrimaryLabel(item)}
                size={24}
                className="h-6 w-6"
              />

              <div className="text-xs font-medium text-foreground">
                {networkPrimaryLabel(item)}
              </div>

              <div className="text-xs font-medium text-muted-foreground">
                {networkDisplayName(item)}
              </div>
            </div>

            {!isNetworkWithdrawable(item, meta.availableBalance) ? (
              <div className="rounded-full bg-muted-foreground px-2.5 py-0.5 text-xs font-medium text-background">
                {item.is_active
                  ? messages.insufficientBalance
                  : messages.inactive}
              </div>
            ) : null}
          </div>
        ))
      }
    </CryptoPickerModal>
  );
};

export default NetworkPickerModal;
