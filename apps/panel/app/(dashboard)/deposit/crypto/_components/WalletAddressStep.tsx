"use client";

import { ChevronDown, CircleAlert, Copy, QrCode, Share2 } from "lucide-react";
import React, { useState } from "react";
import dynamic from "next/dynamic";
import { Alert, AlertDescription, Button, cn, Spinner } from "@narbit/uikit";
import { RemoteLogoImage } from "@/components/remote-logo-image";
import { copyText, shareText } from "../_data/clipboard";
import { interpolate, messages, t } from "../_data/messages";
import { networkDisplayName } from "../_data/network-label";
import {
  useCryptoDeposit,
  useCryptoDepositState,
} from "./crypto-deposit-provider";

const CurrencyPickerModal = dynamic(() => import("./CurrencyPickerModal"), {
  ssr: false,
});
const NetworkPickerModal = dynamic(() => import("./NetworkPickerModal"), {
  ssr: false,
});
const TagTipModal = dynamic(() => import("./TagTipModal"), { ssr: false });
const MobileWalletAddressModal = dynamic(
  () => import("./MobileWalletAddressModal"),
  { ssr: false }
);
const DepositAddressQr = dynamic(() => import("./DepositAddressQr"), {
  ssr: false,
});

const WalletAddressStep = () => {
  const [isTagTipModalOpen, setIsTagTipModalOpen] = useState(false);

  const closeTagTipModal = () => {
    setIsTagTipModalOpen(false);
  };

  return (
    <>
      <div className="w-full">
        <div className="flex w-full gap-x-4">
          <div className="flex-1">
            <CurrencyPicker />
          </div>
          <div className="flex-1">
            <NetworkPicker />
          </div>
        </div>

        <WalletAddressBox />
      </div>

      {isTagTipModalOpen && (
        <TagTipModal isOpen={isTagTipModalOpen} onClose={closeTagTipModal} />
      )}
    </>
  );
};

export default WalletAddressStep;

const WalletAddressBox = () => {
  const { state, actions, meta } = useCryptoDeposit();
  const [isMobileWalletAddressModalOpen, setIsMobileWalletAddressModalOpen] =
    useState(false);

  const closeMobileWalletAddressModal = () => {
    setIsMobileWalletAddressModalOpen(false);
  };

  const currencyName =
    state.currencyMeta?.persian_name ?? state.currencyMeta?.code ?? "";
  const networkLabel = state.network ? networkDisplayName(state.network) : "";
  const address = state.addressResult?.address ?? null;
  const memoTag = state.addressResult?.memo_tag ?? null;
  const hasTag = meta.requiresTag;

  const depositTitle = currencyName
    ? interpolate(messages.address.depositTitle, { currency: currencyName })
    : messages.address.depositFallbackTitle;

  const instruction =
    currencyName && networkLabel
      ? interpolate(messages.address.depositInstruction, {
          currency: currencyName,
          network: networkLabel,
        })
      : currencyName
        ? interpolate(messages.address.depositTitle, { currency: currencyName })
        : "";

  return (
    <>
      <div className="mt-4 flex w-full flex-col items-center rounded-lg border border-border p-4 lg:block">
        <div className="flex flex-col items-center gap-2 lg:flex-row">
          <RemoteLogoImage
            src={state.currencyMeta?.logo_url}
            alt={currencyName || messages.currency.label}
            fallbackText={state.currencyMeta?.code}
            size={24}
            className="h-6 w-6 bg-muted lg:h-6 lg:w-6"
          />
          <div className="text-xl font-medium text-foreground lg:text-sm">
            {depositTitle}
          </div>
        </div>

        <div className="mt-4 text-xs font-medium text-foreground">
          {instruction}
        </div>

        {meta.address.status === "pending" ? (
          <div className="mt-6 flex w-full items-center justify-center py-10">
            <Spinner className="size-5" />
          </div>
        ) : meta.address.status === "error" ? (
          <div className="mt-6 flex w-full flex-col items-center gap-3 py-6">
            <p className="text-sm text-muted-foreground">
              {meta.address.errorMessage ?? messages.address.error}
            </p>
            <Button
              variant="outline"
              onClick={actions.retryAddress}
              data-attr="deposit-crypto-address-retry-btn-retry-address"
              id="deposit-crypto-address-retry-btn-retry-address"
            >
              {messages.retry}
            </Button>
          </div>
        ) : address ? (
          <>
            <div
              className={cn(
                "mt-2 flex w-full items-center justify-between gap-x-4 lg:mt-4",
                hasTag && "items-end"
              )}
            >
              <div className="flex-1">
                <div className="hidden text-xs font-medium text-foreground lg:inline-block">
                  {messages.address.yourAddress}
                </div>
                <div className="mt-2 flex w-full items-center justify-between gap-x-4 rounded-lg bg-primary-foreground px-3 py-2">
                  <Button
                    variant={"ghost"}
                    className="h-6! w-6! p-0! hover:bg-transparent lg:hidden"
                    onClick={() => {
                      setIsMobileWalletAddressModalOpen(true);
                    }}
                    data-attr="deposit-crypto-address-qr-btn-show-qr-code"
                    id="deposit-crypto-address-qr-btn-show-qr-code"
                  >
                    <QrCode className="h-6! w-6! text-primary!" />
                  </Button>
                  <Button
                    variant={"ghost"}
                    className="h-6! w-6! p-0! hover:bg-transparent"
                    onClick={() => {
                      void copyText(messages.address.addressLabel, address);
                    }}
                    data-attr="deposit-crypto-address-copy-btn-copy-address"
                    id="deposit-crypto-address-copy-btn-copy-address"
                  >
                    <Copy className="h-6! w-6! text-primary!" />
                  </Button>
                  <div className="text-left text-xs font-medium text-wrap wrap-anywhere text-muted-foreground">
                    {address}
                  </div>
                </div>
                {hasTag && memoTag ? (
                  <div className="mt-4 w-full">
                    <div className="hidden text-xs font-medium text-foreground lg:inline-block">
                      {messages.address.memoLabel}
                    </div>
                    <div className="mt-2 flex w-full items-center justify-between gap-x-4 rounded-lg bg-primary-foreground px-3 py-2">
                      <Button
                        variant={"ghost"}
                        className="h-6! w-6! p-0! hover:bg-transparent"
                        onClick={() => {
                          void copyText(
                            messages.address.memoCopyLabel,
                            memoTag
                          );
                        }}
                        data-attr="deposit-crypto-address-memo-copy-btn-copy-memo-tag"
                        id="deposit-crypto-address-memo-copy-btn-copy-memo-tag"
                      >
                        <Copy className="h-6! w-6! text-primary!" />
                      </Button>
                      <div className="text-left text-xs font-medium text-wrap wrap-anywhere text-muted-foreground">
                        {memoTag}
                      </div>
                    </div>
                  </div>
                ) : null}
              </div>

              <div className="hidden h-[140px] w-[140px] shrink-0 items-center justify-center rounded-lg bg-white p-2 lg:flex">
                <DepositAddressQr value={address} size={124} />
              </div>
            </div>

            {hasTag ? (
              <div className="mt-4 w-full">
                <Alert variant="warning" dir="rtl">
                  <CircleAlert className="h-4 w-4" />
                  <AlertDescription className="text-xs">
                    {messages.address.memoAlert}
                  </AlertDescription>
                </Alert>
              </div>
            ) : null}

            <Button
              variant={"secondary"}
              className="mt-4 w-full"
              onClick={() => {
                const text = [
                  address,
                  memoTag
                    ? interpolate(messages.address.shareMemoLine, {
                        memo: memoTag,
                      })
                    : null,
                ]
                  .filter(Boolean)
                  .join("\n");
                void shareText(depositTitle, text);
              }}
              data-attr="deposit-crypto-address-share-btn-share-address"
              id="deposit-crypto-address-share-btn-share-address"
            >
              <Share2 className="h-4 w-4" />
              {messages.address.share}
            </Button>
          </>
        ) : (
          <div className="mt-6 w-full py-6 text-center text-sm text-muted-foreground">
            {!state.network
              ? t("deposit.crypto.steps.network.description")
              : messages.address.empty}
          </div>
        )}
      </div>

      {isMobileWalletAddressModalOpen && (
        <MobileWalletAddressModal
          isOpen={isMobileWalletAddressModalOpen}
          onClose={closeMobileWalletAddressModal}
          address={address}
          memoTag={memoTag}
          instruction={instruction}
        />
      )}
    </>
  );
};

const CurrencyPicker = () => {
  const { state } = useCryptoDepositState();
  const [isCurrencyPickerModalOpen, setIsCurrencyPickerModalOpen] =
    useState(false);

  const closeCurrencyPickerModal = () => {
    setIsCurrencyPickerModalOpen(false);
  };

  return (
    <>
      <div className="text-sm font-medium text-foreground">
        {messages.currency.label}
      </div>
      <div
        className="mt-2 flex h-10 w-full cursor-pointer items-center justify-between rounded-md border border-input px-3 py-2.5"
        id="deposit-crypto-address-currency-trigger-open-currency-picker"
        data-attr="deposit-crypto-address-currency-trigger-open-currency-picker"
        onClick={() => {
          setIsCurrencyPickerModalOpen(true);
        }}
      >
        <div className="text-sm font-normal text-foreground">
          {state.currencyMeta?.persian_name ?? messages.currency.pickerTitle}
        </div>
        <ChevronDown className="h-4 w-4 text-foreground" />
      </div>
      {isCurrencyPickerModalOpen && (
        <CurrencyPickerModal
          isOpen={isCurrencyPickerModalOpen}
          onClose={closeCurrencyPickerModal}
        />
      )}
    </>
  );
};

const NetworkPicker = () => {
  const { state } = useCryptoDepositState();
  const [isNetworkPickerModalOpen, setIsNetworkPickerModalOpen] =
    useState(false);

  const closeNetworkPickerModal = () => {
    setIsNetworkPickerModalOpen(false);
  };

  return (
    <>
      <div className="text-sm font-medium text-foreground">
        {messages.network.label}
      </div>
      <div
        className="mt-2 flex h-10 w-full cursor-pointer items-center justify-between rounded-md border border-input px-3 py-2.5"
        id="deposit-crypto-address-network-trigger-open-network-picker"
        data-attr="deposit-crypto-address-network-trigger-open-network-picker"
        onClick={() => {
          setIsNetworkPickerModalOpen(true);
        }}
      >
        <div className="text-sm font-normal text-foreground">
          {state.network
            ? networkDisplayName(state.network)
            : messages.network.pickerTitle}
        </div>
        <ChevronDown className="h-4 w-4 text-foreground" />
      </div>

      {isNetworkPickerModalOpen && (
        <NetworkPickerModal
          isOpen={isNetworkPickerModalOpen}
          onClose={closeNetworkPickerModal}
        />
      )}
    </>
  );
};
