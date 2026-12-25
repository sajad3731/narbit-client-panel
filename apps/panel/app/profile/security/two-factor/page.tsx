"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Alert,
  AlertDescription,
  AppStoreAltBrandIcon,
  AppStoreBrandIcon,
  Button,
  GoogleAuthenticatorBrandIcon,
  GooglePlayBrandIcon,
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
  Spinner,
} from "@narbit/uikit";
import { Copy, Check, CheckCircle } from "lucide-react";
import {
  useApiRouterTypeAUTHENTICATIONRequestActivate2fa,
  useApiRouterTypeAUTHENTICATIONConfirmActivate2fa,
  ActivationStatusType,
  getApiRouterTypeUSERGetUserQueryKey,
  getApiErrorDetail,
  getApiErrorMessage,
  resolveDisplayType,
} from "@narbit/data";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import QRCode from "react-qr-code";
import { useProfileUser } from "@/components/profile";
import { ThemedImage } from "@/app/_components/themed-image";
import { DrawerOrModal } from "@/components/drawer-or-modal";
import { extractApiErrorMessage } from "@/lib/api/error-message";
import { SUPPRESS_ERROR_TOAST } from "@/lib/api/query-client";
import { digitsOnly, REGEXP_LOCALIZED_DIGITS } from "@narbit/utils";

type ActivateStep = "idle" | "setup";
type ConfirmModalStep = "restoreCode" | "otp";

export default function TwoFactorPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { userUuid, apiUser, isLoading } = useProfileUser();
  const is2FAActive =
    apiUser?.two_factor_status === ActivationStatusType.ACTIVE;

  const requestActivate =
    useApiRouterTypeAUTHENTICATIONRequestActivate2fa(SUPPRESS_ERROR_TOAST);
  const confirmActivate =
    useApiRouterTypeAUTHENTICATIONConfirmActivate2fa(SUPPRESS_ERROR_TOAST);

  const [activateStep, setActivateStep] = useState<ActivateStep>("idle");
  const [secret, setSecret] = useState("");
  const [provisioningUri, setProvisioningUri] = useState("");
  const [configUuid, setConfigUuid] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [confirmModalStep, setConfirmModalStep] =
    useState<ConfirmModalStep>("restoreCode");

  const invalidateUser = useCallback(() => {
    void queryClient.invalidateQueries({
      queryKey: getApiRouterTypeUSERGetUserQueryKey(userUuid),
    });
  }, [queryClient, userUuid]);

  const handleRequestActivate = useCallback(() => {
    setError(null);
    if (!userUuid) return;
    const deviceName =
      typeof navigator !== "undefined"
        ? navigator.userAgent.slice(0, 50)
        : "unknown";
    requestActivate.mutate(
      { userUuid, data: { device_name: deviceName } },
      {
        onSuccess: (res) => {
          setSecret(res.data.secret);
          setProvisioningUri(res.data.provisioning_uri);
          setConfigUuid(res.data.two_factor_config_uuid);
          setActivateStep("setup");
        },
        onError: (err) =>
          setError(extractApiErrorMessage(err, "خطا در شروع فرآیند 2FA.")),
      }
    );
  }, [userUuid, requestActivate]);

  const handleConfirmActivate = useCallback(
    (providedOtp?: string) => {
      setError(null);
      const otpToConfirm = providedOtp ?? otpCode;
      if (otpToConfirm.length !== 6 || !configUuid || !userUuid) return;
      confirmActivate.mutate(
        {
          userUuid,
          data: { two_factor_config_uuid: configUuid, totp_code: otpToConfirm },
        },
        {
          onSuccess: () => {
            toast.success("ورود دو عاملی فعال شد.", {
              icon: <CheckCircle className="size-4 text-green-600" />,
            });
            setIsConfirmModalOpen(false);
            setConfirmModalStep("restoreCode");
            setActivateStep("idle");
            setOtpCode("");
            invalidateUser();
          },
          onError: (err) => {
            const displayType = resolveDisplayType(getApiErrorDetail(err));
            if (displayType === "VALIDATION") {
              setError(getApiErrorMessage(err, "fa", "کد تأیید نادرست است."));
            }
          },
        }
      );
    },
    [otpCode, configUuid, userUuid, confirmActivate, invalidateUser]
  );

  const copySecret = useCallback(() => {
    if (typeof navigator === "undefined" || !secret) return;
    void navigator.clipboard.writeText(secret);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [secret]);

  const handleConfirmModalOpenChange = useCallback((open: boolean) => {
    setIsConfirmModalOpen(open);
    if (!open) {
      setConfirmModalStep("restoreCode");
      setOtpCode("");
      setError(null);
    }
  }, []);

  useEffect(() => {
    if (!isLoading && is2FAActive) {
      router.replace("/profile/security");
    }
  }, [is2FAActive, isLoading, router]);

  const isPending = requestActivate.isPending || confirmActivate.isPending;

  if (!isLoading && is2FAActive) {
    return null;
  }

  return (
    <div
      className="mx-auto flex w-[calc(100vw-32px)] max-w-[392px] flex-col gap-6"
      dir="rtl"
    >
      {!is2FAActive && activateStep === "idle" && (
        <div className="flex h-[calc(100vh-100px)] flex-col items-center lg:h-auto">
          <p className="mb-4 text-xl text-foreground">ورود دو عاملی</p>
          <GoogleAuthenticatorBrandIcon className="size-10 text-muted-foreground" />
          <p className="mt-2 mb-4 text-sm font-bold text-foreground">
            Google Authenticator
          </p>
          <p className="max-w-[212px] text-center text-xs text-muted-foreground">
            ابتدا نرم افزار Google Authenticator را از منابع معتبر زیر دانلود
            کنید:
          </p>
          <div className="mt-4 flex gap-2">
            <div
              onClick={() => {
                window.open(
                  "https://apps.apple.com/us/app/google-authenticator/id388497605",
                  "_blank"
                );
              }}
              className="flex h-[82px] w-[115px] cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl bg-secondary p-2"
              data-attr="profile-security-two-factor-app-store-card-download-authenticator"
              id="profile-security-two-factor-app-store-card-download-authenticator"
            >
              <AppStoreBrandIcon className="size-4 text-foreground" />
              <p className="text-xs font-medium text-foreground">
                دانلود برای آیفون
              </p>
            </div>
            <div
              onClick={() => {
                window.open(
                  "https://play.google.com/store/apps/details?id=com.google.android.apps.authenticator2",
                  "_blank"
                );
              }}
              className="flex h-[82px] w-[115px] cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl bg-secondary p-2"
              data-attr="profile-security-two-factor-google-play-card-download-authenticator"
              id="profile-security-two-factor-google-play-card-download-authenticator"
            >
              <GooglePlayBrandIcon className="size-4 text-foreground" />
              <p className="text-xs font-medium text-foreground">
                دانلود برای اندروید
              </p>
            </div>
          </div>

          <div
            onClick={() => {
              window.open(
                "https://cafebazaar.ir/app/com.google.android.apps.authenticator2",
                "_blank"
              );
            }}
            className="mt-4 mb-6 flex h-[82px] w-[115px] cursor-pointer flex-col items-center justify-center gap-2 self-center justify-self-center rounded-2xl bg-secondary p-2"
            data-attr="profile-security-two-factor-cafebazaar-card-download-authenticator"
            id="profile-security-two-factor-cafebazaar-card-download-authenticator"
          >
            <AppStoreAltBrandIcon className="size-4 text-foreground" />
            <p className="text-xs font-medium text-foreground">
              دانلود از کافه بازار
            </p>
          </div>

          <Button
            className="mt-auto w-full lg:h-14"
            onClick={handleRequestActivate}
            data-attr="profile-security-two-factor-intro-btn-request-activation"
            id="profile-security-two-factor-intro-btn-request-activation"
          >
            مرحله بعد
          </Button>
        </div>
      )}

      {!is2FAActive && activateStep === "setup" && (
        <div className="flex flex-col space-y-4">
          <p className="text-xl font-bold text-foreground">افزودن تنظیمات</p>
          <p className="text-sm text-muted-foreground">
            در اپلیکیشن Google Authenticator دکمه مثبت را در پایین صفحه بزنید و
            کد QR زیر را اسکن کنید.
          </p>

          <div className="w-full">
            <ThemedImage
              src="/assets/images/profile/security/two-factory/google-auth-images.webp"
              alt="Google Authenticator"
              width={328}
              height={73}
              className="w-full"
            />
          </div>

          {provisioningUri && (
            <div className="flex justify-center">
              <div className="rounded-2xl bg-white p-3">
                <QRCode value={provisioningUri} size={160} />
              </div>
            </div>
          )}

          <div className="flex items-center gap-2 rounded-xl bg-muted/40 p-3">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 shrink-0"
              onClick={copySecret}
              data-attr="profile-security-two-factor-secret-copy-btn-copy-secret"
              id="profile-security-two-factor-secret-copy-btn-copy-secret"
            >
              {copied ? (
                <Check className="h-4 w-4 text-green-500" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
            </Button>
            <code
              dir="ltr"
              className="flex-1 text-left text-xs break-all text-foreground select-all"
            >
              {secret}
            </code>
          </div>

          <Button
            className="h-14 w-full"
            variant="secondary"
            onClick={() => {
              setError(null);
              setOtpCode("");
              setConfirmModalStep("restoreCode");
              setIsConfirmModalOpen(true);
            }}
            data-attr="profile-security-two-factor-secret-btn-go-to-restore-code"
            id="profile-security-two-factor-secret-btn-go-to-restore-code"
          >
            مرحله بعد
          </Button>
        </div>
      )}

      {error && (
        <Alert variant="destructive" dir="rtl">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <DrawerOrModal
        open={isConfirmModalOpen}
        onOpenChange={handleConfirmModalOpenChange}
        title={
          confirmModalStep === "restoreCode"
            ? "کد بازیابی شما"
            : "تایید Google Authenticator"
        }
        dialogContentClassName="max-w-[392px]"
      >
        {confirmModalStep === "restoreCode" ? (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              کد بازیابی زیر را نزد خود در جای امنی نگه دارید تا در صورت بروز
              هرگونه مشکل، بتوانید حساب خود را در اپلیکیشن Google Authenticator
              بازیابی نمایید.
            </p>
            <div className="flex items-center gap-2 rounded-xl bg-muted/40 p-3">
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 shrink-0"
                onClick={copySecret}
                data-attr="profile-security-two-factor-restore-code-copy-btn-copy-restore-code"
                id="profile-security-two-factor-restore-code-copy-btn-copy-restore-code"
              >
                {copied ? (
                  <Check className="h-4 w-4 text-green-500" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </Button>
              <code
                dir="ltr"
                className="flex-1 text-left text-xs break-all text-foreground select-all"
              >
                {secret}
              </code>
            </div>
            <Button
              className="h-11 w-full"
              onClick={() => {
                setError(null);
                setConfirmModalStep("otp");
              }}
              data-attr="profile-security-two-factor-restore-code-btn-go-to-otp"
              id="profile-security-two-factor-restore-code-btn-go-to-otp"
            >
              ادامه
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              در نرم افزار Google Authenticator یک کد 6 رقمی هر 30 ثانیه به شما
              نمایش داده می‌شود. آن را اینجا وارد کنید.
            </p>
            <div className="space-y-2">
              <p className="text-sm font-medium text-foreground">
                کد ورود دو عاملی
              </p>
              <InputOTP
                autoFocus
                maxLength={6}
                pattern={REGEXP_LOCALIZED_DIGITS}
                className="w-full"
                value={otpCode}
                onChange={(value) => setOtpCode(digitsOnly(value).slice(0, 6))}
                onComplete={(value) => handleConfirmActivate(digitsOnly(value))}
                disabled={confirmActivate.isPending}
                pushPasswordManagerStrategy="none"
                name="otp"
                id="profile-security-two-factor-otp-input-enter-code"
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
              {error ? (
                <div className="mt-3 w-full text-xs text-destructive">
                  {error}
                </div>
              ) : null}
            </div>

            <Button
              className="mt-4 h-11 w-full"
              disabled={otpCode.length !== 6 || isPending}
              onClick={() => handleConfirmActivate()}
              data-attr="profile-security-two-factor-otp-btn-confirm-activation"
              id="profile-security-two-factor-otp-btn-confirm-activation"
            >
              {confirmActivate.isPending ? (
                <Spinner className="h-4 w-4" />
              ) : (
                "فعال سازی"
              )}
            </Button>
          </div>
        )}
      </DrawerOrModal>
    </div>
  );
}
