"use client";

import React, { useCallback, useState } from "react";
import {
  Button,
  cn,
  Field,
  FieldLabel,
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
  Spinner,
} from "@narbit/uikit";
import { RefreshCw } from "lucide-react";
import { DrawerOrModal } from "@/components/drawer-or-modal";
import { useCountdown } from "@/lib/hooks/use-countdown";
import { digitsOnly, REGEXP_LOCALIZED_DIGITS } from "@narbit/utils";

const OTP_LENGTH = 6;

interface OtpSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  phoneNumber: string;
  /**
   * When the current code expires (ms since epoch), resolved from the request's
   * `expires_in`. Resend unlocks at that moment; a new value (a resend
   * succeeded) restarts the countdown.
   */
  expiresAt: number | null;
  onConfirm: (otpCode: string) => void;
  onResend?: () => void;
  isSubmitting?: boolean;
  otpError: string | null;
  setOtpError: React.Dispatch<React.SetStateAction<string | null>>;
}

export function OtpSheet({
  open,
  onOpenChange,
  phoneNumber,
  expiresAt,
  onConfirm,
  onResend,
  otpError,
  setOtpError,
  isSubmitting = false,
}: OtpSheetProps) {
  const [otp, setOtp] = useState("");
  const {
    remaining: countdown,
    startUntil: startCountdownUntil,
    reset: resetCountdown,
  } = useCountdown();
  const canResend = countdown <= 0;

  // Opening, or a fresh code arriving while open, restarts the countdown; any
  // close clears the sheet — whether the sheet closed itself or the parent
  // flipped `open` (e.g. after a successful confirm). Adjusted during render
  // rather than in an effect so the first frame already shows the countdown.
  const [synced, setSynced] = useState<{
    open: boolean;
    expiresAt: number | null;
  }>({
    open: false,
    expiresAt: null,
  });
  if (open !== synced.open || expiresAt !== synced.expiresAt) {
    setSynced({ open, expiresAt });
    setOtp("");
    if (open && expiresAt) {
      startCountdownUntil(expiresAt);
    } else if (!open) {
      resetCountdown();
    }
  }

  // The countdown restarts when the new code's `expiresAt` arrives, not here:
  // a failed resend must leave the button available to try again.
  const handleResend = useCallback(() => {
    onResend?.();
    setOtp("");
  }, [onResend]);

  const handleConfirm = useCallback(
    (code?: string) => {
      const value = code ?? otp;
      if (value.length === OTP_LENGTH) {
        onConfirm(value);
      }
    },
    [otp, onConfirm]
  );

  return (
    <DrawerOrModal
      open={open}
      onOpenChange={onOpenChange}
      title="تایید شماره همراه"
      dialogContentClassName="max-w-sm"
    >
      <div className="flex flex-col gap-6 pb-4" dir="rtl">
        <div className="flex flex-col gap-6 pt-2">
          <Field className="w-full">
            <FieldLabel
              className="text-sm font-medium text-foreground"
              htmlFor="withdraw-fiat-otp-input-enter-code"
            >
              کد تایید یک بار مصرف
            </FieldLabel>
            <InputOTP
              autoFocus
              id="withdraw-fiat-otp-input-enter-code"
              maxLength={OTP_LENGTH}
              pattern={REGEXP_LOCALIZED_DIGITS}
              className="w-full"
              value={otp}
              onChange={(value) => {
                setOtp(digitsOnly(value).slice(0, OTP_LENGTH));
                if (otpError) {
                  setOtpError(null);
                }
              }}
              onComplete={(value) => {
                if (!isSubmitting) {
                  handleConfirm(digitsOnly(value));
                }
              }}
              disabled={isSubmitting}
              pushPasswordManagerStrategy="none"
              name="otp"
            >
              <InputOTPGroup className="flex w-full flex-row-reverse">
                <InputOTPSlot
                  className={cn(
                    "w-full",
                    otpError && "border border-destructive"
                  )}
                  index={0}
                />
                <InputOTPSlot
                  className={cn(
                    "w-full",
                    otpError && "border border-destructive"
                  )}
                  index={1}
                />
                <InputOTPSlot
                  className={cn(
                    "w-full",
                    otpError && "border border-destructive"
                  )}
                  index={2}
                />
                <InputOTPSlot
                  className={cn(
                    "w-full",
                    otpError && "border border-destructive"
                  )}
                  index={3}
                />
                <InputOTPSlot
                  className={cn(
                    "w-full",
                    otpError && "border border-destructive"
                  )}
                  index={4}
                />
                <InputOTPSlot
                  className={cn(
                    "w-full",
                    otpError && "border border-destructive"
                  )}
                  index={5}
                />
              </InputOTPGroup>
            </InputOTP>
            {otpError && <p className="text-xs text-destructive">{otpError}</p>}
          </Field>

          <p className="text-center text-xs text-muted-foreground" dir="rtl">
            کد تایید یک بار مصرف به شماره
            <span className="font-bold" dir="ltr">
              {phoneNumber}
            </span>
            ارسال شد.
          </p>

          <div className="flex flex-col items-center gap-3 pt-2">
            {canResend ? (
              <Button
                type="button"
                variant="link"
                size="sm"
                onClick={handleResend}
                disabled={isSubmitting}
                className="h-auto gap-2 p-0"
                dir="rtl"
                data-attr="withdraw-fiat-otp-resend-btn-request-new-code"
                id="withdraw-fiat-otp-resend-btn-request-new-code"
              >
                <RefreshCw className="h-4 w-4" />
                ارسال مجدد کد
              </Button>
            ) : (
              <Button
                type="button"
                variant="link"
                size="sm"
                onClick={handleResend}
                disabled={isSubmitting || countdown > 0}
                className="h-auto gap-2 p-0"
                dir="rtl"
                data-attr="withdraw-fiat-otp-resend-countdown-btn-request-new-code"
                id="withdraw-fiat-otp-resend-countdown-btn-request-new-code"
              >
                {`ارسال مجدد کد${countdown > 0 ? ` (${countdown})` : ""}`}
              </Button>
            )}
          </div>
        </div>

        <Button
          className="w-full"
          size="lg"
          onClick={() => handleConfirm()}
          disabled={otp.length < OTP_LENGTH || isSubmitting}
          data-attr="withdraw-fiat-otp-submit-btn-confirm-withdraw"
          id="withdraw-fiat-otp-submit-btn-confirm-withdraw"
        >
          {isSubmitting ? <Spinner className="size-4" /> : "تایید و برداشت"}
        </Button>
      </div>
    </DrawerOrModal>
  );
}
