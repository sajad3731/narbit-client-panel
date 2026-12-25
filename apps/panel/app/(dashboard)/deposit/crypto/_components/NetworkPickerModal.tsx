"use client";

import { cn } from "@narbit/uikit";
import React from "react";
import type { DepositNetworkOptionNormalized } from "@narbit/data";
import { CryptoPickerModal, isSameNetwork } from "../../../_shared/crypto-flow";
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

const NetworkPickerModal = ({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) => {
  const { state, actions, meta } = useCryptoDeposit();
  const items = meta.options.items;

  const selectNetwork = (network: DepositNetworkOptionNormalized) => {
    if (!network.is_active) return;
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
      analyticsId="deposit-crypto-network-picker"
    >
      {(deferredQuery) =>
        filterNetworksByQuery(
          networksForCurrency(items, state.currency),
          deferredQuery,
          networkDisplayName
        ).map((item) => {
          const selected = isSameNetwork(state.network, item);
          return (
            <div
              key={`${item.chain}-${item.network_type}`}
              className="flex w-full cursor-pointer items-center gap-x-2 border-b border-muted py-6 last:border-none"
              onClick={() => {
                selectNetwork(item);
              }}
              data-attr="deposit-crypto-network-picker-row-select-network"
              id={`deposit-crypto-network-picker-row-select-network-${item.chain.toLowerCase()}-${item.network_type.toLowerCase()}`}
              data-ph-capture-attribute-network={item.network_type}
              data-ph-capture-attribute-chain={item.chain}
            >
              <div
                className={cn(
                  "flex items-center gap-x-2",
                  !item.is_active && "opacity-30",
                  selected && "text-orange-600"
                )}
              >
                <div className="h-6 w-6 rounded-full bg-muted" />

                <div className="text-xs font-medium text-foreground">
                  {networkPrimaryLabel(item)}
                </div>

                <div className="text-xs font-medium text-muted-foreground">
                  {networkDisplayName(item)}
                </div>
              </div>

              {!item.is_active ? (
                <div className="rounded-full bg-muted-foreground px-2.5 py-0.5 text-xs font-medium text-background">
                  {messages.inactive}
                </div>
              ) : null}
            </div>
          );
        })
      }
    </CryptoPickerModal>
  );
};

export default NetworkPickerModal;
