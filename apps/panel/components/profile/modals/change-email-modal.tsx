"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Button,
  Input,
  InputOTPSlot,
  InputOTPGroup,
  InputOTP,
  Spinner,
} from "@narbit/uikit";
import {
  getApiErrorDetail,
  getApiErrorMessage,
  useApiRouterTypePROFILEChangeEmail,
  useApiRouterTypePROFILERequestVerifyEmail,
  useApiRouterTypePROFILEVerifyEmailConfirm,
} from "@narbit/data";
import { DrawerOrModal } from "@/components/drawer-or-modal";
import { useCountdown } from "@/lib/hooks/use-countdown";
import { resolveOtpExpiryTimestamp } from "@/lib/auth/flow-utils";
import { extractApiErrorMessage } from "@/lib/api/error-message";
import { digitsOnly, REGEXP_LOCALIZED_DIGITS } from "@narbit/utils";

type Step = "email" | "verify";

interface ChangeEmailModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userUuid: string;
  currentEmail: string;
  onSuccess: () => void;
  isConfirmed: boolean;
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export const ChangeEmailModal = React.memo(function ChangeEmailModal({
  open,
  onOpenChange,
  userUuid,
  currentEmail,
  onSuccess,
  isConfirmed,
}: ChangeEmailModalProps) {
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [nonceCode, setNonceCode] = useState("");
  const [error, setError] = useState<string | null>(null);

  const {
    remaining: remainingSeconds,
    startUntil: startCountdown,
    reset: resetCountdown,
    formatted: formattedRemaining,
  } = useCountdown();

  const changeEmail = useApiRouterTypePROFILEChangeEmail();
  const requestVerifyEmail = useApiRouterTypePROFILERequestVerifyEmail();
  const confirmVerifyEmail = useApiRouterTypePROFILEVerifyEmailConfirm();

  const resetForNextOpen = useCallback(() => {
    setStep("email");
    setEmail(currentEmail ?? "");
    setOtpCode("");
    setNonceCode("");
    setError(null);
    resetCountdown();
  }, [currentEmail, resetCountdown]);

  useEffect(() => {
    if (!open) return;
    resetForNextOpen();
  }, [open, resetForNextOpen]);

  useEffect(() => {
    if (isConfirmed && open) {
      setEmail("");
    }
  }, [isConfirmed, open]);

  const requestOtpCode = useCallback(() => {
    if (!userUuid) return;
    requestVerifyEmail.mutate(
      { userUuid },
      {
        onSuccess: (res) => {
          setNonceCode(res.data.nonce_code);
          setStep("verify");
          setOtpCode("");
          setError(null);
          startCountdown(resolveOtpExpiryTimestamp(res.data.expires_in));
        },
        onError: (err) =>
          setError(extractApiErrorMessage(err, "خطا در ارسال کد تایید ایمیل.")),
      }
    );
  }, [userUuid, requestVerifyEmail, startCountdown]);

  const handleSubmitEmail = useCallback(() => {
    setError(null);
    const normalizedEmail = normalizeEmail(email);
    if (!isValidEmail(normalizedEmail)) {
      setError("لطفا یک ایمیل معتبر وارد کنید.");
      return;
    }
    if (!userUuid) return;

    const normalizedCurrentEmail = normalizeEmail(currentEmail);
    if (
      normalizedEmail === normalizedCurrentEmail &&
      normalizedCurrentEmail.length > 0
    ) {
      requestOtpCode();
      return;
    }

    changeEmail.mutate(
      { userUuid, data: { new_email: normalizedEmail } },
      {
        onSuccess: () => requestOtpCode(),
        onError: (err) =>
          setError(extractApiErrorMessage(err, "خطا در ثبت ایمیل جدید.")),
      }
    );
  }, [email, userUuid, currentEmail, changeEmail, requestOtpCode]);

  const handleConfirmOtp = useCallback(() => {
    setError(null);
    if (!userUuid || !nonceCode || otpCode.length !== 6) return;
    confirmVerifyEmail.mutate(
      {
        userUuid,
        data: {
          otp_code: otpCode,
          nonce_code: nonceCode,
        },
      },
      {
        onSuccess: () => {
          onSuccess();
          onOpenChange(false);
        },
        onError: (err) => {
          const detail = getApiErrorDetail(err);
          if (
            detail?.display_type === "VALIDATION" &&
            detail.argument === "otp_code"
          ) {
            setError(getApiErrorMessage(err, "fa", "کد وارد شده صحیح نیست"));
            return;
          }
        },
      }
    );
  }, [
    userUuid,
    nonceCode,
    otpCode,
    confirmVerifyEmail,
    onSuccess,
    onOpenChange,
  ]);

  const isPending =
    changeEmail.isPending ||
    requestVerifyEmail.isPending ||
    confirmVerifyEmail.isPending;

  const title = step === "email" ? "ایمیل" : "تایید ایمیل";
  const description =
    step === "email"
      ? "لطفا ایمیل خود را وارد کنید."
      : `کد ارسال شده به ایمیل ${normalizeEmail(email)} را وارد کنید.`;

  return (
    <DrawerOrModal
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      dialogContentClassName="max-w-[372px]"
    >
      <div className="space-y-6">
        {step === "email" && (
          <>
            <p className="text-xs text-muted-foreground">{description}</p>
            <Input
              type="email"
              placeholder="example@mail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-2 h-11"
              dir="ltr"
              id="profile-change-email-modal-email-input-enter-email"
              data-attr="profile-change-email-modal-email-input-enter-email"
            />
            <Button
              className="h-11 w-full"
              disabled={!isValidEmail(normalizeEmail(email)) || isPending}
              onClick={handleSubmitEmail}
              data-attr="profile-change-email-modal-submit-btn-request-verification"
              id="profile-change-email-modal-submit-btn-request-verification"
            >
              {changeEmail.isPending || requestVerifyEmail.isPending ? (
                <Spinner className="h-4 w-4" />
              ) : (
                "ارسال کد تایید"
              )}
            </Button>
          </>
        )}

        {step === "verify" && (
          <>
            <p className="text-xs text-muted-foreground">
              کد ارسال‌شده به ایمیل {normalizeEmail(email)} را وارد کنید.
            </p>

            <div className="flex flex-col gap-2">
              <p className="text-sm font-medium text-foreground">
                کد یک بار مصرف
              </p>
              <div>
                <InputOTP
                  autoFocus
                  id="profile-change-email-modal-otp-input-enter-code"
                  maxLength={6}
                  pattern={REGEXP_LOCALIZED_DIGITS}
                  className="w-full"
                  value={otpCode}
                  onChange={(value) =>
                    setOtpCode(digitsOnly(value).slice(0, 6))
                  }
                  onComplete={handleConfirmOtp}
                  disabled={isPending}
                  pushPasswordManagerStrategy="none"
                  name="otp"
                >
                  <InputOTPGroup className="flex w-full flex-row-reverse">
                    <InputOTPSlot className="w-full" index={0} />
                    <InputOTPSlot className="w-full" index={1} />
                    <InputOTPSlot className="w-full" index={2} />
                    <InputOTPSlot className="w-full" index={3} />
                    <InputOTPSlot className="w-full" index={4} />
                    <InputOTPSlot className="w-full" index={5} />
                  </InputOTPGroup>
                </InputOTP>
                {error && (
                  <p className="mt-3 text-xs text-destructive">{error}</p>
                )}
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="self-start text-muted-foreground"
                disabled={remainingSeconds > 0 || isPending}
                onClick={requestOtpCode}
                data-attr="profile-change-email-modal-resend-btn-request-new-code"
                id="profile-change-email-modal-resend-btn-request-new-code"
              >
                {remainingSeconds > 0
                  ? `ارسال مجدد کد (${formattedRemaining})`
                  : "ارسال مجدد کد"}
                {isPending ? <Spinner className="h-3 w-3" /> : null}
              </Button>
            </div>

            <Button
              className="h-11 w-full"
              disabled={otpCode.length !== 6 || isPending}
              onClick={handleConfirmOtp}
              data-attr="profile-change-email-modal-confirm-btn-verify-email"
              id="profile-change-email-modal-confirm-btn-verify-email"
            >
              {confirmVerifyEmail.isPending ? (
                <Spinner className="h-4 w-4" />
              ) : (
                "تایید ایمیل"
              )}
            </Button>
          </>
        )}
      </div>
    </DrawerOrModal>
  );
});
