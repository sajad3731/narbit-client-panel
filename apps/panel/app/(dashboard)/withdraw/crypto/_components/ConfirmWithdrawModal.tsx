"use client";

import { DrawerOrModal } from "@/components/drawer-or-modal";
import StatefulText from "@/components/stateful-text/StatefulText";
import { Button, InputOTP, InputOTPGroup, InputOTPSlot } from "@narbit/uikit";
import { digitsOnly, REGEXP_LOCALIZED_DIGITS } from "@narbit/utils";
import { RefreshCw, X } from "lucide-react";
import { type ReactNode, useCallback, useEffect, useState } from "react";
import { interpolate, messages } from "../_data/messages";
import {
  networkDisplayName,
  networkPrimaryLabel,
} from "../_data/network-label";
import { useCryptoWithdraw } from "./crypto-withdraw-provider";
import { useOfflineGate } from "@/components/offline-gate";
import { useCountdown } from "@/lib/hooks/use-countdown";
import { resolveOtpExpiryTimestamp } from "@/lib/auth/flow-utils";
import { RemoteLogoImage } from "@/components/remote-logo-image";

const ConfirmWithdrawModal = ({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) => {
  const { state, actions, meta } = useCryptoWithdraw();
  const [isOtpBoxModalOpen, setIsOtpBoxModalOpen] = useState(false);
  const [isRequesting, setIsRequesting] = useState(false);
  const offline = useOfflineGate();

  const currencyMeta = meta.selectedCurrency?.currency_type_meta;
  const code = currencyMeta?.code ?? "";
  const name = currencyMeta?.persian_name ?? "";

  const handleConfirm = async () => {
    setIsRequesting(true);
    const ok = await actions.requestWithdraw();
    setIsRequesting(false);
    if (!ok) return;
    setIsOtpBoxModalOpen(true);
    onClose();
  };

  return (
    <>
      <DrawerOrModal
        open={isOpen}
        onOpenChange={(open) => {
          if (!open) onClose();
        }}
        dialogContentClassName="max-w-[370px]"
        title={
          <div className="flex w-full items-center justify-between">
            <div className="text-xl font-bold text-foreground">
              {messages.confirm.title}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="flex h-6! w-6! items-center justify-center border-none! text-foreground transition-colors outline-none"
              aria-label={messages.close}
              autoFocus={false}
              data-attr="withdraw-crypto-confirm-modal-close-btn-close-confirm"
              id="withdraw-crypto-confirm-modal-close-btn-close-confirm"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
        }
        showCloseButton={false}
      >
        <div className="w-full">
          <DataRow title={messages.confirm.currency}>
            <div className="flex items-center gap-x-2">
              <RemoteLogoImage
                src={currencyMeta?.logo_url}
                alt={code}
                fallbackText={code}
                size={24}
                className="h-6 w-6"
              />
              <div className="flex items-center gap-x-1">
                <div className="text-xs font-bold text-muted-foreground">
                  {name}
                </div>
                <div className="text-xs font-medium text-muted-foreground">
                  {code}
                </div>
              </div>
            </div>
          </DataRow>

          <DataRow title={messages.confirm.destination}>
            <div className="max-w-[150px] text-left text-xs font-medium text-wrap wrap-anywhere text-muted-foreground">
              {state.destinationAddress}
            </div>
          </DataRow>

          <DataRow title={messages.confirm.network}>
            <div className="flex items-center gap-x-2">
              <div className="text-xs font-medium text-muted-foreground">
                {state.network ? networkPrimaryLabel(state.network) : "—"}
              </div>
              <div className="text-xs font-medium text-muted-foreground">
                {state.network ? networkDisplayName(state.network) : ""}
              </div>
            </div>
          </DataRow>

          <DataRow title={messages.confirm.amount}>
            <div className="flex items-center gap-x-2">
              <div className="text-xs font-medium text-muted-foreground">
                {code}
              </div>
              <StatefulText className="text-xs font-medium text-muted-foreground">
                {state.amount || "0"}
              </StatefulText>
            </div>
          </DataRow>

          <DataRow title={messages.confirm.fee}>
            <div className="flex items-center gap-x-2">
              <div className="text-xs font-medium text-muted-foreground">
                {code}
              </div>
              <StatefulText className="text-xs font-medium text-muted-foreground">
                {meta.fee ?? "0"}
              </StatefulText>
            </div>
          </DataRow>

          <DataRow title={messages.confirm.finalAmount}>
            <div className="flex items-center gap-x-2">
              <div className="text-xs font-medium text-muted-foreground">
                {code}
              </div>
              <StatefulText className="text-xs font-medium text-muted-foreground">
                {meta.finalAmount}
              </StatefulText>
            </div>
          </DataRow>

          {meta.request.errorMessage && (
            <div className="mt-2 text-sm font-medium text-destructive">
              {meta.request.errorMessage}
            </div>
          )}

          <Button
            className="mt-6 w-full"
            onClick={() => {
              void handleConfirm();
            }}
            disabled={
              isRequesting ||
              meta.request.status === "pending" ||
              offline.isOffline
            }
            data-attr="withdraw-crypto-confirm-modal-btn-request-withdraw"
            id="withdraw-crypto-confirm-modal-btn-request-withdraw"
          >
            {messages.confirm.confirmCta}
          </Button>
          {offline.notice}
          <Button
            variant={"outline"}
            className="mt-2 w-full"
            onClick={onClose}
            data-attr="withdraw-crypto-confirm-modal-btn-cancel-withdraw"
            id="withdraw-crypto-confirm-modal-btn-cancel-withdraw"
          >
            {messages.confirm.backCta}
          </Button>
        </div>
      </DrawerOrModal>
      {isOtpBoxModalOpen ? (
        <OtpBox onClose={() => setIsOtpBoxModalOpen(false)} />
      ) : null}
    </>
  );
};

export default ConfirmWithdrawModal;

const DataRow = ({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) => {
  return (
    <div className="flex w-full items-center justify-between border-b border-muted py-4 last:border-none">
      <div className="text-xs font-bold text-muted-foreground">{title}</div>
      {children}
    </div>
  );
};

const OtpBox = ({ onClose }: { onClose: () => void }) => {
  const { state, actions, meta } = useCryptoWithdraw();
  const [otp, setOtp] = useState("");
  // One window from the request's `expires_in`: the code is valid until it
  // ends, and resend unlocks when it does. Deadline-based, so time spent outside
  // the tab (reading the SMS) still counts.
  const { remaining: expiresIn, startUntil: startExpiry } = useCountdown(() =>
    resolveOtpExpiryTimestamp(state.pendingRequest?.expires_in)
  );
  const [errorText, setErrorText] = useState<null | string>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [nonce, setNonce] = useState(
    () => state.pendingRequest?.nonce_code ?? null
  );

  const isExpired = expiresIn <= 0;
  const canResend = isExpired;
  const { invalidatePendingRequest } = actions;

  const handleOpenChange = useCallback(
    (next: boolean) => {
      if (!next) {
        onClose();
      }
    },
    [onClose]
  );

  // Once the window closes, drop the signature/nonce so confirm is not
  // attempted against a request the server has already discarded. Submit is
  // already disabled by `isExpired`, so the entered code can stay on screen.
  useEffect(() => {
    if (!isExpired) return;
    invalidatePendingRequest();
  }, [invalidatePendingRequest, isExpired]);

  // A fresh request-withdraw (initial or resend) restarts the window.
  // Adjusted during render rather than in an effect so the countdown never
  // paints one frame of the superseded request.
  const currentNonce = state.pendingRequest?.nonce_code ?? null;
  if (currentNonce !== null && currentNonce !== nonce) {
    setNonce(currentNonce);
    setOtp("");
    setErrorText(null);
    startExpiry(resolveOtpExpiryTimestamp(state.pendingRequest?.expires_in));
  }

  const handleResend = useCallback(async () => {
    setErrorText(null);
    const ok = await actions.resendOtp();
    if (!ok) {
      setErrorText(meta.request.errorMessage ?? messages.confirm.requestError);
    }
    // The countdown resets from the new pendingRequest (see the nonce block above);
    // `state` in this closure still holds the superseded request.
  }, [actions, meta.request.errorMessage]);

  const handleSubmit = useCallback(async () => {
    if (otp.length !== 6) return;
    if (!state.pendingRequest) {
      setErrorText(messages.otp.expired);
      return;
    }
    setIsSubmitting(true);
    setErrorText(null);
    const ok = await actions.confirmWithdraw(otp);
    setIsSubmitting(false);
    if (!ok) {
      setErrorText(meta.confirm.errorMessage ?? messages.otp.confirmError);
    }
  }, [actions, meta.confirm.errorMessage, otp, state.pendingRequest]);

  return (
    <DrawerOrModal
      open
      onOpenChange={handleOpenChange}
      dialogContentClassName="max-w-[370px]"
      title={
        <div className="flex w-full items-center justify-between">
          <div className="text-xl font-bold text-foreground">
            {messages.otp.title}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-6! w-6! items-center justify-center border-none! text-foreground transition-colors outline-none"
            aria-label={messages.close}
            autoFocus={false}
            data-attr="withdraw-crypto-otp-modal-close-btn-close-otp"
            id="withdraw-crypto-otp-modal-close-btn-close-otp"
          >
            <X className="h-6 w-6" />
          </button>
        </div>
      }
      showCloseButton={false}
    >
      <div className="w-full">
        <div className="text-sm font-medium text-foreground">
          {messages.otp.label}
        </div>
        <div className="mt-2 flex justify-center">
          <InputOTP
            maxLength={6}
            pattern={REGEXP_LOCALIZED_DIGITS}
            value={otp}
            onChange={(value) => setOtp(digitsOnly(value).slice(0, 6))}
            autoFocus
            pushPasswordManagerStrategy="none"
            name="otp"
            dir="ltr"
          >
            <InputOTPGroup className="gap-2" dir="ltr">
              {[0, 1, 2, 3, 4, 5].map((index) => (
                <InputOTPSlot
                  key={index}
                  index={index}
                  className="h-14 w-12 rounded-lg border-2 text-2xl"
                />
              ))}
            </InputOTPGroup>
          </InputOTP>
        </div>
        {!!(errorText ?? (isExpired ? messages.otp.expired : null)) && (
          <div className="mt-2 text-sm font-medium text-destructive">
            {errorText ?? messages.otp.expired}
          </div>
        )}
        <div className="mt-4 w-full text-xs font-normal text-muted-foreground">
          {interpolate(messages.otp.hint, {
            phone: meta.phoneNumber || "—",
          })}
        </div>
        <div className="mt-6 flex w-full flex-col items-center justify-start gap-3">
          {canResend ? (
            <Button
              type="button"
              variant="link"
              size="sm"
              onClick={() => {
                void handleResend();
              }}
              disabled={meta.request.status === "pending"}
              className="h-auto gap-2 p-0"
              dir="rtl"
              data-attr="withdraw-crypto-otp-resend-btn-request-new-code"
              id="withdraw-crypto-otp-resend-btn-request-new-code"
            >
              <RefreshCw className="h-4 w-4" />
              {messages.otp.resend}
            </Button>
          ) : (
            <Button
              type="button"
              variant="link"
              size="sm"
              disabled
              className="h-auto gap-2 p-0"
              dir="rtl"
            >
              {interpolate(messages.otp.resendCountdown, {
                seconds: expiresIn,
              })}
            </Button>
          )}
        </div>

        <Button
          className="mt-10 w-full"
          disabled={otp.length !== 6 || isSubmitting || isExpired}
          onClick={() => {
            void handleSubmit();
          }}
          data-attr="withdraw-crypto-otp-submit-btn-confirm-withdraw"
          id="withdraw-crypto-otp-submit-btn-confirm-withdraw"
        >
          {messages.otp.submit}
        </Button>
      </div>
    </DrawerOrModal>
  );
};
