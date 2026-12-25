"use client";

import { DrawerOrModal } from "@/components/drawer-or-modal";
import { Button } from "@narbit/uikit";
import { Copy, X } from "lucide-react";
import React from "react";
import dynamic from "next/dynamic";
import { copyText } from "../_data/clipboard";
import { messages } from "../_data/messages";

const DepositAddressQr = dynamic(() => import("./DepositAddressQr"), {
  ssr: false,
});

const MobileWalletAddressModal = ({
  isOpen,
  onClose,
  address,
  memoTag,
  instruction,
}: {
  isOpen: boolean;
  onClose: () => void;
  address?: string | null;
  memoTag?: string | null;
  instruction?: string;
}) => {
  const displayAddress = address ?? "";

  return (
    <DrawerOrModal
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      dialogContentClassName="max-w-[370px]"
      title={
        <div className="flex w-full items-center justify-between">
          <div className="text-xl font-bold text-foreground">
            {messages.address.mobileTitle}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-6! w-6! items-center justify-center border-none! text-foreground transition-colors outline-none"
            aria-label={messages.close}
            autoFocus={false}
            data-attr="deposit-crypto-qr-modal-close-btn-close-qr-modal"
            id="deposit-crypto-qr-modal-close-btn-close-qr-modal"
          >
            <X className="h-6 w-6" />
          </button>
        </div>
      }
      showCloseButton={false}
    >
      <div className="flex w-full flex-col items-center pt-4">
        <p className="w-full text-xs font-medium text-foreground">
          {instruction || messages.address.instructionFallback}
        </p>
        <div className="mt-6 flex h-[200px] w-[200px] items-center justify-center rounded-2xl bg-white p-3">
          {displayAddress ? (
            <DepositAddressQr value={displayAddress} size={176} />
          ) : null}
        </div>

        <div className="mt-6 flex w-full items-center justify-between gap-x-4 rounded-lg bg-primary-foreground p-3">
          <Button
            variant={"ghost"}
            className="h-6! w-6! p-0! hover:bg-transparent"
            onClick={() => {
              if (!displayAddress) return;
              void copyText(messages.address.addressLabel, displayAddress);
            }}
            data-attr="deposit-crypto-qr-modal-copy-btn-copy-address"
            id="deposit-crypto-qr-modal-copy-btn-copy-address"
          >
            <Copy className="h-6! w-6! text-primary!" />
          </Button>
          <div className="text-left text-xs font-medium text-wrap wrap-anywhere text-muted-foreground">
            {displayAddress}
          </div>
        </div>

        {memoTag ? (
          <div className="mt-3 flex w-full items-center justify-between gap-x-4 rounded-lg bg-primary-foreground p-3">
            <Button
              variant={"ghost"}
              className="h-6! w-6! p-0! hover:bg-transparent"
              onClick={() => {
                void copyText(messages.address.memoCopyLabel, memoTag);
              }}
              data-attr="deposit-crypto-qr-modal-memo-copy-btn-copy-memo-tag"
              id="deposit-crypto-qr-modal-memo-copy-btn-copy-memo-tag"
            >
              <Copy className="h-6! w-6! text-primary!" />
            </Button>
            <div className="text-left text-xs font-medium text-wrap wrap-anywhere text-muted-foreground">
              {memoTag}
            </div>
          </div>
        ) : null}

        <Button
          variant={"outline"}
          className="mt-6 w-full"
          onClick={onClose}
          data-attr="deposit-crypto-qr-modal-back-btn-close-qr-modal"
          id="deposit-crypto-qr-modal-back-btn-close-qr-modal"
        >
          {messages.back}
        </Button>
      </div>
    </DrawerOrModal>
  );
};

export default MobileWalletAddressModal;
