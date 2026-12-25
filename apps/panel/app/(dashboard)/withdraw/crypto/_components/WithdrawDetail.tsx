"use client";

import {
  ChevronDown,
  CircleAlert,
  ClipboardPaste,
  Info,
  ScanQrCode,
} from "lucide-react";
import React, { useCallback, useState } from "react";
import dynamic from "next/dynamic";
import { useApiRouterTypeFIATGetUserLimitationsNormalized } from "@narbit/data";
import StatefulText from "@/components/stateful-text/StatefulText";
import { useProfileUser } from "@/components/profile";
import {
  Alert,
  AlertDescription,
  Button,
  cn,
  Input,
  Slider,
} from "@narbit/uikit";
import {
  formatIrt,
  formatNumberWithCommas,
  getTickSizeDecimals,
  normalizeAmountInput,
} from "@narbit/utils";
import { readClipboardText } from "../_data/clipboard";
import { interpolate, messages } from "../_data/messages";
import { networkDisplayName } from "../_data/network-label";
import { parseQrPayload } from "../_data/qr-address";
import {
  matchesAddressRegex,
  percentFromAmount,
} from "../_data/withdraw-options";
import { isCryptoDailyWithdrawCapExhausted } from "../_data/daily-limitation";
import {
  useCryptoWithdraw,
  useCryptoWithdrawState,
} from "./crypto-withdraw-provider";
import { RemoteLogoImage } from "@/components/remote-logo-image";
import { useBalanceVisibility } from "@/lib/balance-visibility";

const CurrencyPickerModal = dynamic(() => import("./CurrencyPickerModal"), {
  ssr: false,
});

const NetworkPickerModal = dynamic(() => import("./NetworkPickerModal"), {
  ssr: false,
});

const ConfirmWithdrawModal = dynamic(() => import("./ConfirmWithdrawModal"), {
  ssr: false,
});

const DailyLimitationModal = dynamic(() => import("./DailyLimitationModal"), {
  ssr: false,
});

// Camera + decoder land only when the user actually opens the scanner.
const QrScannerModal = dynamic(
  () => import("@/components/qr-scanner/qr-scanner-modal"),
  { ssr: false }
);

const WithdrawDetail = () => {
  const { state, actions, meta } = useCryptoWithdraw();
  const { userUuid } = useProfileUser();
  const [isConfirmWithdrawModalOpen, setIsConfirmWithdrawModalOpen] =
    useState(false);
  const [isDailyLimitationModalOpen, setIsDailyLimitationModalOpen] =
    useState(false);

  const { data: limitationsResponse } =
    useApiRouterTypeFIATGetUserLimitationsNormalized(userUuid, {
      query: { enabled: Boolean(userUuid) },
    });

  const usedIrt =
    limitationsResponse?.data?.crypto_withdraw_total_amount_24h_irt ?? null;
  const maxIrt =
    limitationsResponse?.data?.crypto_maximum_withdraw_amount_24h_irt ?? null;
  const isDailyCapExhausted = isCryptoDailyWithdrawCapExhausted(
    usedIrt,
    maxIrt
  );

  const changeAmountHandler = (e: React.ChangeEvent<HTMLInputElement>) => {
    const maxDecimals = getTickSizeDecimals(
      meta.selectedCurrency?.currency_type_meta.precision
    );
    const normalized = normalizeAmountInput(e.target.value, maxDecimals);
    actions.setAmount(normalized ? formatNumberWithCommas(normalized) : "");
  };

  const amountErrorText = meta.showFormErrors ? meta.amountError : null;
  const addressErrorText = meta.showFormErrors ? meta.addressError : null;
  const tagErrorText = meta.showFormErrors ? meta.tagError : null;
  const showDailyLimitError = meta.showFormErrors && meta.isDailyLimited;

  const openDailyLimitationModal = () => {
    setIsDailyLimitationModalOpen(true);
  };

  const closeDailyLimitationModal = () => {
    setIsDailyLimitationModalOpen(false);
  };

  const handleRequestWithdraw = () => {
    if (isDailyCapExhausted) {
      openDailyLimitationModal();
      return;
    }

    if (!actions.attemptSubmitWithdrawDetail()) {
      if (meta.isDailyLimited) {
        openDailyLimitationModal();
      }
      return;
    }

    setIsConfirmWithdrawModalOpen(true);
  };

  return (
    <>
      <div className="relative flex w-full flex-col items-center pb-[177px] lg:pb-0">
        <div className="flex w-full gap-x-4">
          <div className="flex-1">
            <CurrencyPicker />
          </div>
          <div className="flex-1">
            <NetworkPicker />
          </div>
        </div>

        <AmountBox
          amountErrorText={amountErrorText}
          amount={state.amount}
          changeAmountHandler={changeAmountHandler}
          showDailyLimitError={showDailyLimitError}
          dailyLimitErrorText={messages.detail.dailyLimitAlert}
        />

        <AddressBox
          hasTag={meta.requiresDestinationTag}
          addressErrorText={addressErrorText}
          tagErrorText={tagErrorText}
        />

        <Summary
          onRequestWithdraw={handleRequestWithdraw}
          onOpenDailyLimitation={() => openDailyLimitationModal()}
          isDailyLimited={showDailyLimitError || isDailyCapExhausted}
        />
      </div>

      <ConfirmWithdrawModal
        isOpen={isConfirmWithdrawModalOpen}
        onClose={() => setIsConfirmWithdrawModalOpen(false)}
      />

      {isDailyLimitationModalOpen && (
        <DailyLimitationModal
          isOpen={isDailyLimitationModalOpen}
          onClose={closeDailyLimitationModal}
          forceExhausted={isDailyCapExhausted}
        />
      )}
    </>
  );
};

export default WithdrawDetail;

const CurrencyPicker = () => {
  const { meta } = useCryptoWithdrawState();
  const [isCurrencyPickerModalOpen, setIsCurrencyPickerModalOpen] =
    useState(false);

  return (
    <>
      <div className="text-sm font-medium text-foreground">
        {messages.currency.label}
      </div>
      <div
        className="mt-2 flex h-10 w-full cursor-pointer items-center justify-between rounded-md border border-input px-3 py-2.5"
        id="withdraw-crypto-detail-currency-trigger-open-currency-picker"
        data-attr="withdraw-crypto-detail-currency-trigger-open-currency-picker"
        onClick={() => {
          setIsCurrencyPickerModalOpen(true);
        }}
      >
        <div className="text-sm font-normal text-foreground">
          {meta.selectedCurrency?.currency_type_meta.persian_name ||
            messages.currency.pickerTitle}
        </div>
        <ChevronDown className="h-4 w-4 text-foreground" />
      </div>
      {isCurrencyPickerModalOpen && (
        <CurrencyPickerModal
          isOpen={isCurrencyPickerModalOpen}
          onClose={() => setIsCurrencyPickerModalOpen(false)}
        />
      )}
    </>
  );
};

const NetworkPicker = () => {
  const { state } = useCryptoWithdrawState();
  const [isNetworkPickerModalOpen, setIsNetworkPickerModalOpen] =
    useState(false);

  return (
    <>
      <div className="text-sm font-medium text-foreground">
        {messages.network.label}
      </div>
      <div
        className="mt-2 flex h-10 w-full cursor-pointer items-center justify-between rounded-md border border-input px-3 py-2.5"
        id="withdraw-crypto-detail-network-trigger-open-network-picker"
        data-attr="withdraw-crypto-detail-network-trigger-open-network-picker"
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
          onClose={() => setIsNetworkPickerModalOpen(false)}
        />
      )}
    </>
  );
};

const PERCENT_MARKS = [100, 75, 50, 25, 0] as const;

const AmountBox = ({
  amountErrorText,
  amount,
  changeAmountHandler,
  showDailyLimitError,
  dailyLimitErrorText,
}: {
  amountErrorText: string | null;
  amount: string;
  changeAmountHandler: (e: React.ChangeEvent<HTMLInputElement>) => void;
  showDailyLimitError: boolean;
  dailyLimitErrorText: string;
}) => {
  const { actions, meta } = useCryptoWithdraw();
  const isBalanceVisible = useBalanceVisibility(
    (state) => state.isBalanceVisible
  );
  const code = meta.selectedCurrency?.currency_type_meta.code ?? "";
  const percent = percentFromAmount(amount, meta.availableBalance);

  return (
    <div className="mt-4 w-full rounded-2xl bg-primary-foreground p-6">
      <div className="flex w-full items-center justify-between">
        <div className="text-sm font-bold text-muted-foreground">
          {messages.detail.amountLabel}
        </div>
        <div className="flex items-center gap-x-1">
          <div className="text-xs font-medium text-muted-foreground">
            {messages.detail.balanceLabel}
          </div>
          <StatefulText
            className="text-xs font-medium text-muted-foreground"
            isHidden={!isBalanceVisible}
          >
            {meta.availableBalance ?? "0"}
          </StatefulText>
          <div className="text-xs font-medium text-muted-foreground">
            {code}
          </div>
        </div>
      </div>

      <div
        className={cn(
          "mt-2 flex h-10 w-full items-center justify-between gap-x-3 rounded-lg border border-muted p-2",
          (amountErrorText || showDailyLimitError) && "border-destructive"
        )}
      >
        <div className="flex w-fit shrink-0 items-center gap-x-2">
          <RemoteLogoImage
            src={meta.selectedCurrency?.currency_type_meta.logo_url}
            alt={code}
            fallbackText={code}
            size={24}
            className="h-6 w-6"
          />
          <div className="text-xs font-medium text-foreground">{code}</div>
        </div>
        <Input
          className="flex-1 border-none bg-transparent px-0 text-left outline-none"
          placeholder={interpolate(messages.detail.minPlaceholder, {
            amount: meta.minWithdraw ?? "0",
          })}
          value={amount}
          onChange={changeAmountHandler}
          id="withdraw-crypto-detail-amount-input-enter-amount"
          data-attr="withdraw-crypto-detail-amount-input-enter-amount"
        />
      </div>

      <div className="mt-6 flex flex-col gap-2">
        <Slider
          value={[percent]}
          onValueChange={(value) => {
            const next = Array.isArray(value) ? value[0] : value;
            actions.setAmountFromPercent(next ?? 0);
          }}
          data-attr="withdraw-crypto-detail-amount-slider-set-amount-percentage"
          id="withdraw-crypto-detail-amount-slider-set-amount-percentage"
          max={100}
          step={1}
          dir="ltr"
          className="[&_.relative]:h-1"
          disabled={!meta.availableBalance || meta.availableBalance === "0"}
        />
        <div className="mt-1 flex justify-between text-[10px] text-[#525252]">
          {PERCENT_MARKS.map((p) => (
            <span key={p}>
              {p}
              {messages.detail.percentSign}
            </span>
          ))}
        </div>
      </div>

      {!!amountErrorText ? (
        <div className="mt-4 text-xs font-medium text-destructive">
          {amountErrorText}
        </div>
      ) : showDailyLimitError ? (
        <div className="mt-4 text-xs font-medium text-destructive">
          {dailyLimitErrorText}
        </div>
      ) : null}
    </div>
  );
};

type ScanTarget = "address" | "tag";

const AddressBox = ({
  hasTag,
  addressErrorText,
  tagErrorText,
}: {
  hasTag: boolean;
  addressErrorText: string | null;
  tagErrorText: string | null;
}) => {
  const { state, actions } = useCryptoWithdraw();
  const [scanTarget, setScanTarget] = useState<ScanTarget | null>(null);

  const pasteAddress = async () => {
    const text = await readClipboardText();
    if (text) actions.setDestinationAddress(text);
  };

  const pasteTag = async () => {
    const text = await readClipboardText();
    if (text) actions.setDestinationTag(text);
  };

  const addressRegex = state.network?.address_regex;

  // Runs on every decoded frame: reject anything that is not a valid address
  // for the selected network so a wrong-chain QR cannot land in the field.
  const handleScan = useCallback(
    (rawValue: string): string | null => {
      const parsed = parseQrPayload(rawValue);
      if (!parsed) return null;
      if (scanTarget === "tag") return parsed.tag ?? parsed.address;
      if (!matchesAddressRegex(parsed.address, addressRegex)) return null;
      return parsed.address;
    },
    [addressRegex, scanTarget]
  );

  const handleAccept = useCallback(
    (value: string) => {
      if (scanTarget === "tag") {
        actions.setDestinationTag(value);
        return;
      }
      actions.setDestinationAddress(value);
      // A payment URI often carries the tag too — fill it while we have it.
      const parsed = parseQrPayload(value);
      if (parsed?.tag) actions.setDestinationTag(parsed.tag);
    },
    [actions, scanTarget]
  );

  return (
    <div className="mt-4 w-full">
      <div className="text-sm font-medium text-foreground">
        {messages.detail.destinationLabel}
      </div>
      <div
        className={cn(
          "mt-2 flex h-10 w-full items-center gap-x-2 rounded-md border border-input px-3 py-2.5",
          addressErrorText && "border-destructive"
        )}
      >
        <Input
          className="flex-1 border-none bg-transparent px-0! text-sm outline-none"
          placeholder={messages.detail.destinationPlaceholder}
          value={state.destinationAddress}
          onChange={(e) => actions.setDestinationAddress(e.target.value)}
          id="withdraw-crypto-detail-address-input-enter-destination-address"
          data-attr="withdraw-crypto-detail-address-input-enter-destination-address"
        />
        <div className="flex w-fit shrink-0 items-center gap-x-2">
          <Button
            variant={"ghost"}
            className="h-6 w-6 p-0! hover:bg-transparent"
            type="button"
            aria-label={messages.qr.addressTitle}
            onClick={() => setScanTarget("address")}
            data-attr="withdraw-crypto-detail-address-scan-btn-scan-address-qr"
            id="withdraw-crypto-detail-address-scan-btn-scan-address-qr"
          >
            <ScanQrCode className="h-6 w-6" />
          </Button>
          <Button
            variant={"ghost"}
            className="h-6 w-6 p-0! hover:bg-transparent"
            type="button"
            onClick={() => {
              void pasteAddress();
            }}
            data-attr="withdraw-crypto-detail-address-paste-btn-paste-address"
            id="withdraw-crypto-detail-address-paste-btn-paste-address"
          >
            <ClipboardPaste className="h-6 w-6" />
          </Button>
        </div>
      </div>
      {!!addressErrorText && (
        <div className="mt-2 text-sm font-medium text-destructive">
          {addressErrorText}
        </div>
      )}
      {hasTag && (
        <div className="mt-4 w-full">
          <div className="text-sm font-medium text-foreground">
            {messages.detail.memoLabel}
          </div>
          <div className="mt-2 flex h-10 w-full items-center gap-x-2 rounded-md border border-input px-3 py-2.5">
            <Input
              className="flex-1 border-none bg-transparent px-0! text-sm outline-none"
              placeholder={messages.detail.memoPlaceholder}
              value={state.destinationTag ?? ""}
              onChange={(e) => actions.setDestinationTag(e.target.value)}
              id="withdraw-crypto-detail-memo-input-enter-memo-tag"
              data-attr="withdraw-crypto-detail-memo-input-enter-memo-tag"
            />
            <div className="flex w-fit shrink-0 items-center gap-x-2">
              <Button
                variant={"ghost"}
                className="h-6 w-6 p-0! hover:bg-transparent"
                type="button"
                aria-label={messages.qr.tagTitle}
                onClick={() => setScanTarget("tag")}
                data-attr="withdraw-crypto-detail-memo-scan-btn-scan-memo-qr"
                id="withdraw-crypto-detail-memo-scan-btn-scan-memo-qr"
              >
                <ScanQrCode className="h-6 w-6" />
              </Button>
              <Button
                variant={"ghost"}
                className="h-6 w-6 p-0! hover:bg-transparent"
                type="button"
                onClick={() => {
                  void pasteTag();
                }}
                data-attr="withdraw-crypto-detail-memo-paste-btn-paste-memo-tag"
                id="withdraw-crypto-detail-memo-paste-btn-paste-memo-tag"
              >
                <ClipboardPaste className="h-6 w-6" />
              </Button>
            </div>
          </div>
          {!!tagErrorText && (
            <div className="mt-2 text-sm font-medium text-destructive">
              {tagErrorText}
            </div>
          )}
          <div className="mt-4 w-full">
            <Alert variant="warning">
              <CircleAlert className="h-4 w-4" />
              <AlertDescription className="flex items-center justify-between gap-3">
                {messages.detail.memoAlert}
              </AlertDescription>
            </Alert>
          </div>
        </div>
      )}

      {scanTarget ? (
        <QrScannerModal
          isOpen
          onClose={() => setScanTarget(null)}
          onScan={handleScan}
          onAccept={handleAccept}
          labels={{
            title:
              scanTarget === "tag"
                ? messages.qr.tagTitle
                : messages.qr.addressTitle,
            close: messages.close,
            hint: messages.qr.hint,
            starting: messages.qr.starting,
            denied: messages.qr.denied,
            deniedHelp: messages.qr.deniedHelp,
            unsupported: messages.qr.unsupported,
            insecure: messages.qr.insecure,
            error: messages.qr.error,
            retry: messages.qr.retry,
            torchOn: messages.qr.torchOn,
            torchOff: messages.qr.torchOff,
            invalid:
              scanTarget === "tag"
                ? messages.qr.invalidTag
                : messages.qr.invalidAddress,
            success: messages.qr.success,
            cancel: messages.qr.cancel,
          }}
        />
      ) : null}
    </div>
  );
};

const Summary = ({
  onRequestWithdraw,
  onOpenDailyLimitation,
  isDailyLimited,
}: {
  onRequestWithdraw: () => void;
  onOpenDailyLimitation: () => void;
  isDailyLimited: boolean;
}) => {
  const { meta } = useCryptoWithdrawState();
  const code = meta.selectedCurrency?.currency_type_meta.code ?? "";
  const dailyRemaining = meta.options.dailyRemainingIrt;
  const isDailyCapUnlimited = meta.options.isDailyCapUnlimited;
  const remainingClassName = cn(
    "text-xs font-medium text-muted-foreground",
    isDailyLimited && "text-destructive"
  );

  return (
    <div className="fixed right-0 bottom-0 z-2 w-full bg-background px-4 py-4 lg:static lg:px-0">
      <div className="flex w-full items-center justify-between border-b border-muted py-2">
        <div className="text-xs font-medium text-muted-foreground">
          {messages.detail.feeLabel}
        </div>
        <div className="flex items-center gap-x-1">
          <div className="text-xs font-medium text-muted-foreground">
            {code}
          </div>
          <StatefulText className="text-xs font-medium text-muted-foreground">
            {meta.fee ?? "0"}
          </StatefulText>
        </div>
      </div>

      <div className="flex w-full items-center justify-between border-b border-muted py-2">
        <div className="text-xs font-bold text-foreground">
          {messages.detail.finalAmountLabel}
        </div>
        <div className="flex items-center gap-x-1">
          <div className="text-xs font-medium text-foreground">{code}</div>
          <StatefulText className="text-xs font-medium text-foreground">
            {meta.finalAmount}
          </StatefulText>
        </div>
      </div>

      <div className="flex w-full items-center justify-between py-2">
        <div className="flex items-center gap-x-1">
          <div
            className={cn(
              "text-xs font-medium text-muted-foreground",
              isDailyLimited && "text-destructive"
            )}
          >
            {messages.detail.dailyCapLabel}
          </div>
          <Button
            type="button"
            variant={"ghost"}
            className="h-4! w-4! p-0! hover:bg-transparent"
            aria-label={messages.dailyLimitation.infoLabel}
            onClick={onOpenDailyLimitation}
            data-attr="withdraw-crypto-detail-daily-limit-btn-open-daily-limit-info"
            id="withdraw-crypto-detail-daily-limit-btn-open-daily-limit-info"
          >
            <Info
              className={cn(
                "h-4 w-4 text-muted-foreground",
                isDailyLimited && "text-destructive"
              )}
            />
          </Button>
        </div>
        <div className="flex items-center gap-x-1">
          {isDailyCapUnlimited ? (
            <span className={remainingClassName}>
              {messages.dailyLimitation.unlimited}
            </span>
          ) : (
            <>
              <StatefulText className={remainingClassName}>
                {dailyRemaining
                  ? formatIrt(dailyRemaining, { maximumFractionDigits: 0 })
                  : "0"}
              </StatefulText>
              <div className={remainingClassName}>{messages.toman}</div>
            </>
          )}
        </div>
      </div>

      <Button
        className="mt-2 w-full"
        onClick={onRequestWithdraw}
        data-attr="withdraw-crypto-detail-submit-btn-open-withdraw-confirm"
        id="withdraw-crypto-detail-submit-btn-open-withdraw-confirm"
      >
        {messages.detail.requestCta}
      </Button>
    </div>
  );
};
