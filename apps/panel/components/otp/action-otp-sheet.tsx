"use client";

import React, { useCallback, useState } from "react";
import {
  Button,
  Field,
  FieldLabel,
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
  Spinner,
} from "@narbit/uikit";
import { RefreshCw } from "lucide-react";
import { digitsOnly, REGEXP_LOCALIZED_DIGITS } from "@narbit/utils";
import { DrawerOrModal } from "@/components/drawer-or-modal";
import { formatCountdown, useCountdown } from "@/lib/hooks/use-countdown";

const OTP_LENGTH = 6;

interface ActionOtpSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  confirmLabel: string;
  phoneNumber: string;
  /** Code expiry (ms since epoch); a new value restarts the countdown. */
  expiresAt: number | null;
  onConfirm: (otp: string) => void;
  onResend: () => void;
  isSubmitting?: boolean;
  /** Inline error from the last attempt (wrong code, low balance, …). */
  error?: string | null;
  /** Optional summary rendered above the code input. */
  children?: React.ReactNode;
  idPrefix: string;
}

/**
 * OTP confirmation for money/secret actions (cards, gift cards). Mirrors the fiat-withdraw
 * OtpSheet but shows errors inline (these mutations suppress global toasts).
 */
export function ActionOtpSheet({
  open,
  onOpenChange,
  title,
  confirmLabel,
  phoneNumber,
  expiresAt,
  onConfirm,
  onResend,
  isSubmitting = false,
  error,
  children,
  idPrefix,
}: ActionOtpSheetProps) {
  const [otp, setOtp] = useState("");
  const {
    remaining: countdown,
    startUntil: startCountdownUntil,
    reset: resetCountdown,
  } = useCountdown();

  // Same render-time sync as withdraw/fiat OtpSheet: open/new code restarts
  // the countdown, closing clears the input.
  const [synced, setSynced] = useState<{
    open: boolean;
    expiresAt: number | null;
  }>({ open: false, expiresAt: null });
  if (open !== synced.open || expiresAt !== synced.expiresAt) {
    setSynced({ open, expiresAt });
    setOtp("");
    if (open && expiresAt) startCountdownUntil(expiresAt);
    else if (!open) resetCountdown();
  }

  // A rejected code is cleared so the next one can be typed straight away;
  // the same code stays valid, so no resend is needed.
  const [seenError, setSeenError] = useState(error);
  if (error !== seenError) {
    setSeenError(error);
    if (error) setOtp("");
  }

  const handleConfirm = useCallback(
    (code?: string) => {
      const value = code ?? otp;
      if (value.length === OTP_LENGTH) onConfirm(value);
    },
    [otp, onConfirm]
  );

  const inputId = `${idPrefix}-otp-input`;

  return (
    <DrawerOrModal
      open={open}
      onOpenChange={(next) => {
        if (!isSubmitting) onOpenChange(next);
      }}
      title={title}
      dialogContentClassName="max-w-sm"
    >
      <div className="flex flex-col gap-6 pb-4" dir="rtl">
        {children}

        <Field className="w-full">
          <FieldLabel
            className="text-sm font-medium text-foreground"
            htmlFor={inputId}
          >
            کد تأیید یک‌بارمصرف
          </FieldLabel>
          <InputOTP
            autoFocus
            id={inputId}
            maxLength={OTP_LENGTH}
            pattern={REGEXP_LOCALIZED_DIGITS}
            className="w-full"
            value={otp}
            onChange={(value) => setOtp(digitsOnly(value).slice(0, OTP_LENGTH))}
            onComplete={(value) => {
              if (!isSubmitting) handleConfirm(digitsOnly(value));
            }}
            disabled={isSubmitting}
            pushPasswordManagerStrategy="none"
            name="otp"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${inputId}-error` : undefined}
          >
            <InputOTPGroup className="flex w-full flex-row-reverse">
              {Array.from({ length: OTP_LENGTH }, (_, i) => (
                <InputOTPSlot key={i} className="w-full" index={i} />
              ))}
            </InputOTPGroup>
          </InputOTP>
          {error && (
            <p
              id={`${inputId}-error`}
              role="alert"
              className="text-xs font-medium text-destructive"
            >
              {error}
            </p>
          )}
        </Field>

        <div className="flex flex-col items-center gap-2">
          <p className="text-center text-xs text-muted-foreground">
            کد به شماره{" "}
            <span className="font-bold" dir="ltr">
              {phoneNumber}
            </span>{" "}
            ارسال شد.
          </p>
          <Button
            type="button"
            variant="link"
            size="sm"
            onClick={() => {
              setOtp("");
              onResend();
            }}
            disabled={isSubmitting || countdown > 0}
            className="h-auto gap-2 p-0"
            id={`${idPrefix}-otp-resend`}
            data-attr={`${idPrefix}-otp-resend`}
          >
            <RefreshCw className="size-4" />
            {countdown > 0
              ? `ارسال مجدد کد (${formatCountdown(countdown)})`
              : "ارسال مجدد کد"}
          </Button>
        </div>

        <Button
          className="w-full"
          size="lg"
          onClick={() => handleConfirm()}
          disabled={otp.length < OTP_LENGTH || isSubmitting}
          id={`${idPrefix}-otp-submit`}
          data-attr={`${idPrefix}-otp-submit`}
        >
          {isSubmitting ? <Spinner className="size-4" /> : confirmLabel}
        </Button>
      </div>
    </DrawerOrModal>
  );
}
