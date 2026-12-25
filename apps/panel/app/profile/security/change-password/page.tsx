"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Alert,
  AlertDescription,
  AlertTitle,
  Button,
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
  Label,
  PasswordInput,
  Spinner,
} from "@narbit/uikit";
import { Eye, EyeOff, CircleAlert } from "lucide-react";
import { PasswordStrengthChecker } from "@/components/auth";
import {
  useApiRouterTypeAUTHENTICATIONRequestChangePassword,
  useApiRouterTypeAUTHENTICATIONConfirmChangePassword,
  UserTOTPType,
  useApiRouterTypeAUTHENTICATIONSendTotpByUser,
  getApiErrorMessage,
} from "@narbit/data";
import { toast } from "sonner";
import { useProfileUser } from "@/components/profile";
import { useCountdown } from "@/lib/hooks/use-countdown";
import { resolveOtpExpiryTimestamp } from "@/lib/auth/flow-utils";
import { useAuthStore } from "@/lib/auth";
import { DrawerOrModal } from "@/components/drawer-or-modal";
import { SUPPRESS_ERROR_TOAST } from "@/lib/api/query-client";
import { digitsOnly, REGEXP_LOCALIZED_DIGITS } from "@narbit/utils";

const PASSWORD_REQUIREMENTS = [
  { label: "حداقل 8 کاراکتر", check: (p: string) => p.length >= 8 },
  {
    label: "حاوی حداقل یک عدد و حروف کوچک و بزرگ انگلیسی",
    check: (p: string) => /\d/.test(p) && /[A-Z]/.test(p) && /[a-z]/.test(p),
  },
  {
    label: "حداقل یک کاراکتر ویژه (مثلا: !@#$%؟&*)",
    check: (p: string) => /[!@#$%?&*]/.test(p),
  },
];

function isPasswordValid(p: string) {
  return (
    p.length >= 8 &&
    /[A-Z]/.test(p) &&
    /[a-z]/.test(p) &&
    /\d/.test(p) &&
    /[!@#$%?&*]/.test(p) &&
    !/[آ-ی]/.test(p)
  );
}

export default function ChangePasswordPage() {
  const router = useRouter();
  const { userUuid } = useProfileUser();
  const logout = useAuthStore((s) => s.logout);

  const requestMutation =
    useApiRouterTypeAUTHENTICATIONRequestChangePassword(SUPPRESS_ERROR_TOAST);
  const confirmMutation =
    useApiRouterTypeAUTHENTICATIONConfirmChangePassword(SUPPRESS_ERROR_TOAST);
  const sendTotp =
    useApiRouterTypeAUTHENTICATIONSendTotpByUser(SUPPRESS_ERROR_TOAST);

  const [isOtpModalOpen, setIsOtpModalOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [otp, setOtp] = useState("");
  const [signature, setSignature] = useState("");
  const [nonceCode, setNonceCode] = useState("");

  useEffect(() => {
    router.prefetch("/password-change/result");
  }, [router]);

  const { remaining: remainingSeconds, startUntil: startCountdown } =
    useCountdown();

  const canSubmitForm =
    isPasswordValid(newPassword) && currentPassword.length >= 1;

  const handleRequestChange = useCallback(() => {
    setError(null);
    if (!canSubmitForm || !userUuid) return;
    requestMutation.mutate(
      {
        userUuid,
        data: { current_password: currentPassword, new_password: newPassword },
      },
      {
        onSuccess: (res) => {
          setSignature(res.data.signature);
          setNonceCode(res.data.nonce_code);
          startCountdown(resolveOtpExpiryTimestamp(res.data.expires_in));
          setIsOtpModalOpen(true);
          setOtp("");
        },
        onError: (err) => {
          toast.error(
            getApiErrorMessage(err, "fa", "خطا در ارسال درخواست تغییر رمز عبور")
          );
        },
      }
    );
  }, [
    canSubmitForm,
    userUuid,
    currentPassword,
    newPassword,
    requestMutation,
    startCountdown,
  ]);

  const handleConfirmChange = useCallback(
    (otpCode?: string) => {
      const finalOtp = otpCode ?? otp;
      setError(null);
      if (finalOtp.length !== 6 || !userUuid || !signature || !nonceCode)
        return;
      confirmMutation.mutate(
        {
          userUuid,
          data: { signature, totp_code: finalOtp, nonce_code: nonceCode },
        },
        {
          onSuccess: () => {
            toast.success(
              "رمز عبور با موفقیت تغییر کرد. لطفا دوباره وارد شوید."
            );
            logout();
            router.replace("/password-change/result");
            setIsOtpModalOpen(false);
            setCurrentPassword("");
            setNewPassword("");
            setOtp("");
            setSignature("");
            setNonceCode("");
          },
          onError: (err) => {
            toast.error(getApiErrorMessage(err, "fa", "کد تأیید نادرست است"));
          },
        }
      );
    },
    [otp, userUuid, signature, nonceCode, confirmMutation, logout, router]
  );

  const handleResend = useCallback(() => {
    if (!userUuid) return;
    sendTotp.mutate(
      { userUuid, data: { totp_type: UserTOTPType.CHANGE_PASSWORD } },
      {
        onSuccess: (res) =>
          startCountdown(resolveOtpExpiryTimestamp(res.data.expires_in)),
        onError: () => toast.error("خطا در ارسال مجدد کد"),
      }
    );
    setOtp("");
  }, [userUuid, sendTotp, startCountdown]);

  const isPending =
    requestMutation.isPending ||
    confirmMutation.isPending ||
    sendTotp.isPending;

  const isSamePassword =
    currentPassword === newPassword && currentPassword !== "";

  return (
    <div className="mx-auto flex max-w-[392px] flex-col gap-6 lg:p-4" dir="rtl">
      <p className="text-xl font-bold text-foreground">تغییر رمز عبور</p>

      <div className="space-y-4">
        <div>
          <Label className="text-sm font-medium">رمز عبور فعلی</Label>
          <div className="relative mt-1">
            <PasswordInput
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="h-11"
              showPassword={showCurrent}
              checkEnglishKeyboard
              id="profile-security-change-password-current-input-enter-current-password"
              data-attr="profile-security-change-password-current-input-enter-current-password"
            />
            <button
              type="button"
              className="absolute end-3 top-2.5"
              onClick={() => setShowCurrent(!showCurrent)}
              aria-label={showCurrent ? "مخفی کردن رمز" : "نمایش رمز"}
              data-attr="profile-security-change-password-current-visibility-btn-toggle-password"
              id="profile-security-change-password-current-visibility-btn-toggle-password"
            >
              {showCurrent ? (
                <EyeOff className="h-5 w-5 text-muted-foreground" />
              ) : (
                <Eye className="h-5 w-5 text-muted-foreground" />
              )}
            </button>
          </div>
        </div>

        <div>
          <Label className="text-sm font-medium">رمز عبور جدید</Label>
          <div className="relative mt-1">
            <PasswordInput
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="h-11"
              showPassword={showNew}
              checkEnglishKeyboard
              id="profile-security-change-password-new-input-enter-new-password"
              data-attr="profile-security-change-password-new-input-enter-new-password"
            />
            <button
              type="button"
              className="absolute end-3 top-2.5"
              onClick={() => setShowNew(!showNew)}
              aria-label={showNew ? "مخفی کردن رمز" : "نمایش رمز"}
              data-attr="profile-security-change-password-new-visibility-btn-toggle-password"
              id="profile-security-change-password-new-visibility-btn-toggle-password"
            >
              {showNew ? (
                <EyeOff className="h-5 w-5 text-muted-foreground" />
              ) : (
                <Eye className="h-5 w-5 text-muted-foreground" />
              )}
            </button>
          </div>
          {newPassword.length > 0 && /[آ-ی]/.test(newPassword) && (
            <p className="mt-1 text-xs text-destructive">
              استفاده از حروف فارسی در رمز عبور مجاز نیست
            </p>
          )}
          {isSamePassword && (
            <p className="mt-1.5 text-xs text-destructive">
              رمز عبور جدید نباید با رمز عبور فعلی یکسان باشد.
            </p>
          )}
        </div>

        <PasswordStrengthChecker
          password={newPassword}
          requirements={PASSWORD_REQUIREMENTS}
        />

        <Alert dir="rtl" variant="destructive">
          <CircleAlert className="h-4 w-4" />
          <AlertTitle>محدودیت برداشت تا 48 ساعت!</AlertTitle>
          <AlertDescription>
            به دلایل امنیتی با تغییر رمز عبور تا مدت 48 ساعت شما قادر به برداشت
            نخواهید بود.
          </AlertDescription>
        </Alert>

        <Button
          className="h-11 w-full"
          disabled={!canSubmitForm || isPending || isSamePassword}
          onClick={handleRequestChange}
          data-attr="profile-security-change-password-submit-btn-request-change"
          id="profile-security-change-password-submit-btn-request-change"
        >
          {requestMutation.isPending ? (
            <Spinner className="h-4 w-4" />
          ) : (
            "ثبت و ادامه"
          )}
        </Button>
      </div>

      <DrawerOrModal
        open={isOtpModalOpen}
        onOpenChange={(open) => {
          if (isPending) return;
          setIsOtpModalOpen(open);
          if (!open) {
            setOtp("");
            setError(null);
          }
        }}
        title="تأیید تغییر رمز عبور"
        dialogContentClassName="max-w-[372px]"
      >
        <div className="space-y-4" dir="rtl">
          <p className="text-sm text-muted-foreground">
            کد تأیید ارسال شده را وارد کنید.
          </p>

          <div className="flex flex-col space-y-1">
            <Label className="text-sm font-medium">کد تایید یک بار مصرف</Label>
            <InputOTP
              autoFocus
              id="profile-security-change-password-otp-input-enter-code"
              maxLength={6}
              pattern={REGEXP_LOCALIZED_DIGITS}
              className="w-full"
              value={otp}
              onChange={(value) => setOtp(digitsOnly(value).slice(0, 6))}
              onComplete={(value) => handleConfirmChange(digitsOnly(value))}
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
              type="button"
              variant="ghost"
              size="sm"
              className="ml-auto text-muted-foreground"
              disabled={remainingSeconds > 0 || sendTotp.isPending || isPending}
              onClick={handleResend}
              data-attr="profile-security-change-password-resend-btn-request-new-code"
              id="profile-security-change-password-resend-btn-request-new-code"
            >
              {sendTotp.isPending ? (
                <Spinner className="h-3 w-3" />
              ) : remainingSeconds > 0 ? (
                `ارسال مجدد کد (${remainingSeconds})`
              ) : (
                "ارسال مجدد کد"
              )}
            </Button>
          </div>

          <Button
            className="w-full"
            disabled={otp.length !== 6 || isPending}
            onClick={() => handleConfirmChange()}
            data-attr="profile-security-change-password-confirm-btn-confirm-change"
            id="profile-security-change-password-confirm-btn-confirm-change"
          >
            {confirmMutation.isPending ? (
              <Spinner className="h-4 w-4" />
            ) : (
              "ثبت"
            )}
          </Button>
        </div>
      </DrawerOrModal>

      {error && (
        <Alert variant="destructive" dir="rtl">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
    </div>
  );
}
