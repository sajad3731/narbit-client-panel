"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Alert,
  AlertDescription,
  AlertTitle,
  Button,
  Input,
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
  Spinner,
  cn,
} from "@narbit/uikit";
import {
  UserTOTPType,
  getApiErrorDetail,
  getApiErrorMessage,
  useApiRouterTypeAUTHENTICATIONSendTotpByUser,
  useApiRouterTypePROFILEVerifyChangePhoneCurrentTotp,
  useApiRouterTypePROFILESubmitNewPhone,
  useApiRouterTypePROFILEConfirmChangePhone,
} from "@narbit/data";
import {
  formatPhoneNumberForDisplay,
  digitsOnly,
  REGEXP_LOCALIZED_DIGITS,
} from "@narbit/utils";
import { DrawerOrModal } from "@/components/drawer-or-modal";
import { useCountdown } from "@/lib/hooks/use-countdown";
import { resolveOtpExpiryTimestamp } from "@/lib/auth/flow-utils";
import { CircleAlert } from "lucide-react";
import { extractApiErrorMessage } from "@/lib/api/error-message";

type Step = "verify-current" | "new-phone" | "verify-new";

interface ChangePhoneModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentPhone: string;
  userUuid: string;
  onSuccess: () => void;
}

export const ChangePhoneModal = React.memo(function ChangePhoneModal({
  open,
  onOpenChange,
  currentPhone,
  userUuid,
  onSuccess,
}: ChangePhoneModalProps) {
  const [step, setStep] = useState<Step>("verify-current");
  const [otp, setOtp] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [phoneError, setPhoneError] = useState<string | null>(null);

  const [nonceCode, setNonceCode] = useState("");
  const [signature, setSignature] = useState("");
  const [submitNewNonce, setSubmitNewNonce] = useState("");
  const [submitNewSignature, setSubmitNewSignature] = useState("");
  const [submitNewPhoneNumber, setSubmitNewPhoneNumber] = useState("");

  const { remaining: remainingSeconds, startUntil: startCountdown } =
    useCountdown();

  const sendTotp = useApiRouterTypeAUTHENTICATIONSendTotpByUser();
  const verifyCurrent = useApiRouterTypePROFILEVerifyChangePhoneCurrentTotp();
  const submitNewPhone = useApiRouterTypePROFILESubmitNewPhone();
  const confirmPhone = useApiRouterTypePROFILEConfirmChangePhone();

  const displayPhone = formatPhoneNumberForDisplay(currentPhone);
  const displayNewPhone = formatPhoneNumberForDisplay(
    submitNewPhoneNumber || newPhone
  );

  const resetForNextOpen = useCallback(() => {
    setStep("verify-current");
    setOtp("");
    setNewPhone("");
    setError(null);
    setPhoneError(null);
    setNonceCode("");
    setSignature("");
    setSubmitNewNonce("");
    setSubmitNewSignature("");
    setSubmitNewPhoneNumber("");
  }, []);

  useEffect(() => {
    if (!open) return;
    resetForNextOpen();
  }, [open, resetForNextOpen]);

  const didSendOnOpen = useRef(false);
  useEffect(() => {
    if (!open) {
      didSendOnOpen.current = false;
      return;
    }
    if (!userUuid || didSendOnOpen.current) return;
    didSendOnOpen.current = true;
    sendTotp.mutate(
      {
        userUuid,
        data: { totp_type: UserTOTPType.CHANGE_PHONE_NUMBER },
      },
      {
        onSuccess: (res) => {
          setNonceCode(res.data.nonce_code);
          startCountdown(resolveOtpExpiryTimestamp(res.data.expires_in));
        },
        onError: () => {
          didSendOnOpen.current = false;
        },
      }
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps -- send the OTP once per modal open
  }, [open, userUuid]);

  const handleResendCurrent = useCallback(() => {
    if (!userUuid) return;
    sendTotp.mutate(
      { userUuid, data: { totp_type: UserTOTPType.CHANGE_PHONE_NUMBER } },
      {
        onSuccess: (res) => {
          setNonceCode(res.data.nonce_code);
          startCountdown(resolveOtpExpiryTimestamp(res.data.expires_in));
          setError(null);
        },
      }
    );
    setOtp("");
  }, [userUuid, sendTotp, startCountdown]);

  const handleVerifyCurrent = useCallback(() => {
    setError(null);
    if (!userUuid || !nonceCode) return;
    verifyCurrent.mutate(
      { userUuid, data: { totp_code: otp, nonce_code: nonceCode } },
      {
        onSuccess: (res) => {
          setSignature(res.data.signature);
          setStep("new-phone");
          setOtp("");
        },
      }
    );
  }, [userUuid, nonceCode, otp, verifyCurrent]);

  const handleSubmitNewPhone = useCallback(() => {
    setError(null);
    setPhoneError(null);
    const raw = digitsOnly(newPhone);
    if (raw.length !== 11 || !raw.startsWith("09") || !userUuid || !signature) {
      return;
    }
    submitNewPhone.mutate(
      {
        userUuid,
        data: { new_phone_number: formatPhoneNumberForDisplay(raw), signature },
      },
      {
        onSuccess: (res) => {
          setSubmitNewNonce(res.data.nonce_code);
          setSubmitNewSignature(res.data.signature);
          setSubmitNewPhoneNumber(res.data.phone_number);
          setStep("verify-new");
          setOtp("");
          startCountdown(resolveOtpExpiryTimestamp(res.data.expires_in));
        },
        onError: (err) => {
          const detail = getApiErrorDetail(err);
          if (
            detail?.display_type === "VALIDATION" &&
            detail.argument === "national_code"
          ) {
            setPhoneError(
              getApiErrorMessage(err, "fa", "کد ملی با شماره همراه تطابق ندارد")
            );
            return;
          } else if (detail?.display_type === "ALERT") {
            setError(
              extractApiErrorMessage(err, "خطا در ثبت شماره همراه جدید.")
            );
          }
        },
      }
    );
  }, [newPhone, userUuid, signature, submitNewPhone, startCountdown]);

  const handleResendNew = useCallback(() => {
    const raw = submitNewPhoneNumber || digitsOnly(newPhone);
    if (!userUuid || !signature || raw.length !== 11) return;
    submitNewPhone.mutate(
      { userUuid, data: { new_phone_number: raw, signature } },
      {
        onSuccess: (res) => {
          setSubmitNewNonce(res.data.nonce_code);
          setSubmitNewSignature(res.data.signature);
          startCountdown(resolveOtpExpiryTimestamp(res.data.expires_in));
        },
      }
    );
    setOtp("");
  }, [
    submitNewPhoneNumber,
    newPhone,
    userUuid,
    signature,
    submitNewPhone,
    startCountdown,
  ]);

  const handleConfirmNew = useCallback(() => {
    setError(null);
    const rawPhone = submitNewPhoneNumber || digitsOnly(newPhone);
    if (
      !userUuid ||
      !submitNewNonce ||
      !submitNewSignature ||
      rawPhone.length !== 13
    ) {
      return;
    }
    confirmPhone.mutate(
      {
        userUuid,
        data: {
          new_phone_number: rawPhone,
          totp_code: otp,
          nonce_code: submitNewNonce,
          signature: submitNewSignature,
        },
      },
      {
        onSuccess: () => {
          onSuccess();
          onOpenChange(false);
        },
      }
    );
  }, [
    userUuid,
    submitNewNonce,
    submitNewSignature,
    submitNewPhoneNumber,
    newPhone,
    otp,
    confirmPhone,
    onSuccess,
    onOpenChange,
  ]);

  const isPending =
    sendTotp.isPending ||
    verifyCurrent.isPending ||
    submitNewPhone.isPending ||
    confirmPhone.isPending;

  const title =
    step === "verify-current"
      ? "تایید شماره همراه فعلی"
      : step === "new-phone"
        ? "شماره همراه جدید"
        : "تایید شماره همراه جدید";
  const description =
    step === "verify-current"
      ? `کد ارسال شده به شماره ${displayPhone} را وارد کنید.`
      : step === "new-phone"
        ? `شماره همراه جدید خود را وارد کنید.`
        : `کد ارسال شده به شماره ${displayNewPhone} را وارد کنید.`;

  return (
    <DrawerOrModal
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      dialogContentClassName="max-w-[372px]"
    >
      <div className="space-y-4">
        {step === "verify-current" && (
          <>
            <p className="text-xs text-muted-foreground">{description}</p>

            <div className="flex flex-col gap-1">
              <p className="text-sm font-medium text-foreground">
                کد تایید یک بار مصرف
              </p>
              <InputOTP
                autoFocus
                id="profile-change-phone-modal-current-otp-input-enter-code"
                maxLength={6}
                pattern={REGEXP_LOCALIZED_DIGITS}
                className="w-full"
                value={otp}
                onChange={(value) => setOtp(digitsOnly(value).slice(0, 6))}
                onComplete={handleVerifyCurrent}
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
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="self-start text-muted-foreground"
              disabled={remainingSeconds > 0 || isPending}
              onClick={handleResendCurrent}
              data-attr="profile-change-phone-modal-current-resend-btn-request-new-code"
              id="profile-change-phone-modal-current-resend-btn-request-new-code"
            >
              {remainingSeconds > 0
                ? `ارسال مجدد کد (${remainingSeconds})`
                : "ارسال مجدد کد"}
              {isPending ? <Spinner className="h-3 w-3" /> : null}
            </Button>

            <Alert variant="destructive" dir="rtl">
              <CircleAlert className="h-4 w-4" />
              <AlertTitle className="text-sm font-bold">
                محدودیت برداشت تا 48 ساعت!
              </AlertTitle>
              <AlertDescription className="text-xs">
                به دلایل امنیتی با تغییر رمز عبور تا مدت 48 ساعت شما قادر به
                برداشت نخواهید بود.
              </AlertDescription>
            </Alert>

            <Button
              className="h-11 w-full"
              disabled={otp.length !== 6 || isPending}
              onClick={handleVerifyCurrent}
              data-attr="profile-change-phone-modal-current-confirm-btn-verify-current-phone"
              id="profile-change-phone-modal-current-confirm-btn-verify-current-phone"
            >
              {isPending ? <Spinner className="h-4 w-4" /> : "ثبت"}
            </Button>
          </>
        )}

        {step === "new-phone" && (
          <>
            <p className="text-xs text-muted-foreground">{description}</p>
            <Input
              type="tel"
              inputMode="numeric"
              placeholder="۰۹۱۲۳۴۵۶۷۸۹"
              value={newPhone}
              onChange={(e) => {
                setPhoneError(null);
                setNewPhone(digitsOnly(e.target.value).slice(0, 11));
              }}
              className={cn("mt-2 h-11", phoneError && "border-destructive")}
              aria-invalid={!!phoneError}
              dir="rtl"
              id="profile-change-phone-modal-new-phone-input-enter-new-phone"
              data-attr="profile-change-phone-modal-new-phone-input-enter-new-phone"
            />
            {phoneError && (
              <p className="mt-1 text-xs text-destructive">{phoneError}</p>
            )}
            <Button
              className="h-11 w-full"
              disabled={
                digitsOnly(newPhone).length !== 11 ||
                !digitsOnly(newPhone).startsWith("09") ||
                isPending
              }
              onClick={handleSubmitNewPhone}
              data-attr="profile-change-phone-modal-new-phone-submit-btn-request-verification"
              id="profile-change-phone-modal-new-phone-submit-btn-request-verification"
            >
              {submitNewPhone.isPending ? (
                <Spinner className="h-4 w-4" />
              ) : (
                "ارسال کد تایید"
              )}
            </Button>
          </>
        )}

        {step === "verify-new" && (
          <>
            <p className="text-xs text-muted-foreground">{description}</p>
            <InputOTP
              autoFocus
              id="profile-change-phone-modal-new-otp-input-enter-code"
              maxLength={6}
              pattern={REGEXP_LOCALIZED_DIGITS}
              className="w-full"
              value={otp}
              onChange={(value) => setOtp(digitsOnly(value).slice(0, 6))}
              onComplete={handleConfirmNew}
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
            <Button
              variant="ghost"
              size="sm"
              className="self-start text-muted-foreground"
              disabled={remainingSeconds > 0 || isPending}
              onClick={handleResendNew}
              data-attr="profile-change-phone-modal-new-resend-btn-request-new-code"
              id="profile-change-phone-modal-new-resend-btn-request-new-code"
            >
              {remainingSeconds > 0
                ? `ارسال مجدد کد (${remainingSeconds})`
                : "ارسال مجدد کد"}
              {isPending ? <Spinner className="h-3 w-3" /> : null}
            </Button>
            <Button
              className="h-11 w-full"
              disabled={isPending}
              onClick={handleConfirmNew}
              data-attr="profile-change-phone-modal-new-confirm-btn-confirm-new-phone"
              id="profile-change-phone-modal-new-confirm-btn-confirm-new-phone"
            >
              {isPending ? <Spinner className="h-4 w-4" /> : "ثبت"}
            </Button>
          </>
        )}

        {error && (
          <Alert variant="destructive" dir="rtl">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
      </div>
    </DrawerOrModal>
  );
});
