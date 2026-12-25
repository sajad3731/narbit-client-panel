"use client";

/**
 * Sign-up OTP Input Component
 * OTP verification for sign-up: register (POST /api/v1/auth/register) on verify,
 * resend via POST /api/v1/auth/send-register-totp.
 */

import React, { useState, useCallback, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  Button,
  Field,
  FieldLabel,
  Spinner,
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@narbit/uikit";
import { RefreshCw, Edit2 } from "lucide-react";
import {
  useApiRouterTypeAUTHENTICATIONRegisterUser,
  useApiRouterTypeAUTHENTICATIONSendRegisterTotp,
} from "@narbit/data";
import {
  getSignupOtpData,
  clearSignupOtpData,
  saveSignupOtpData,
  type SignupOtpData,
} from "@/lib/auth/signup-otp-storage";
import { useAuthStore, mobileBridge } from "@/lib/auth";
import {
  buildRegisterUtm,
  resolveOtpExpiryTimestamp,
} from "@/lib/auth/flow-utils";
import { useCountdown } from "@/lib/hooks/use-countdown";
import { useIosInstallGuide } from "@/lib/pwa";
import { useIsNativeApp } from "@/lib/native";
import { digitsOnly, REGEXP_LOCALIZED_DIGITS } from "@narbit/utils";

/** Register API success payload for post-register steps (e.g. create-totp) */
export interface RegisterSuccessPayload {
  access_token: string;
  refresh_token: string;
  user_uuid: string;
  phoneNumber: string;
  referralCode?: string;
}

interface SignupOtpInputProps {
  /** Called when OTP is verified (register API success). If not set, stores tokens and redirects. */
  onVerify?: (otp: string, data: SignupOtpData) => Promise<void>;
  /** Called after register succeeds with tokens and otp data. If set, caller handles create-totp/verify-totp and redirect. */
  onRegisterSuccess?: (payload: RegisterSuccessPayload) => void | Promise<void>;
  /** Called to resend OTP. If not set, uses send-totp API. */
  onResend?: (phoneNumber: string) => Promise<SignupOtpData>;
  /** When provided, back/edit phone calls this instead of redirecting to signup */
  onBack?: () => void;
}

export function SignupOtpInput({
  onVerify,
  onRegisterSuccess,
  onResend,
  onBack,
}: SignupOtpInputProps) {
  const router = useRouter();
  const completeLogin = useAuthStore((s) => s.completeLogin);
  const setPostAuthRedirect = useAuthStore((s) => s.setPostAuthRedirect);
  const registerMutation = useApiRouterTypeAUTHENTICATIONRegisterUser();
  const sendTotpMutation = useApiRouterTypeAUTHENTICATIONSendRegisterTotp();
  const isNativeApp = useIsNativeApp();

  const [otpData, setOtpData] = useState<SignupOtpData | null>(() =>
    getSignupOtpData()
  );
  // Nothing may raise the keyboard behind the iOS add-to-home-screen guide.
  const isGuideOpen = useIosInstallGuide();
  const [otp, setOtp] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Counts down to the OTP expiry (from `expires_in`); resend unlocks at 0.
  const { remaining: remainingSeconds, startUntil: startCountdownUntil } =
    useCountdown(() => otpData?.expiredAt ?? 0);
  const isExpired = remainingSeconds <= 0;
  const hasSubmittedRef = useRef(false);

  useEffect(() => {
    router.prefetch("/signup");
    router.prefetch("/signin");
    router.prefetch("/verification/level1/onboarding");
  }, [router]);

  // No OTP data in session storage: nothing to verify, go back to the form.
  useEffect(() => {
    if (otpData) return;
    if (onBack) {
      onBack();
    } else {
      router.replace("/signup");
    }
  }, [otpData, router, onBack]);

  /**
   * Handle OTP change
   */
  const handleOtpChange = useCallback((value: string) => {
    setOtp(digitsOnly(value).slice(0, 6));
    setError(null);
    hasSubmittedRef.current = false;
  }, []);

  /**
   * Auto-submit when OTP is complete
   */
  // useEffect(() => {
  //   if (otp.length === 6 && !hasSubmittedRef.current && !isVerifying && !isExpired && otpData) {
  //     hasSubmittedRef.current = true;
  //     handleVerify(otp);
  //   }
  // }, [otp, isVerifying, isExpired, otpData]);

  /**
   * Handle OTP verification — POST /api/v1/auth/register
   */
  const handleVerify = useCallback(
    async (code: string) => {
      if (!otpData) return;
      const password = otpData.password;
      if (!password) {
        setError("جلسه منقضی شده است. لطفا دوباره شروع کنید.");
        return;
      }

      setIsVerifying(true);
      setError(null);

      try {
        if (onVerify) {
          await onVerify(code, otpData);
          return;
        }

        const response = await registerMutation.mutateAsync({
          data: {
            phone_number: otpData.phoneNumber,
            password,
            referral_code: otpData.referralCode ?? null,
            totp_code: code,
            nonce_code: otpData.nonceCode,
            ...buildRegisterUtm(otpData.utm, isNativeApp),
          },
        });

        const { data: resData } = response;

        if (onRegisterSuccess) {
          void onRegisterSuccess({
            access_token: resData.access_token,
            refresh_token: resData.refresh_token ?? "",
            user_uuid: resData.user_uuid ?? "",
            phoneNumber: otpData.phoneNumber,
            referralCode: otpData.referralCode,
          });
          return;
        }

        await mobileBridge.storeTokens({
          accessToken: resData.access_token,
          refreshToken: resData.refresh_token ?? "",
          userUuid: resData.user_uuid ?? "",
        });
        clearSignupOtpData();
        // Tell GuestGuard where to send the user once authenticated, then flip
        // isAuthenticated via completeLogin. GuestGuard (which wraps this page)
        // performs the redirect and clears the intent — owning the navigation in
        // one place avoids racing the guard, which would otherwise bounce the
        // user to the dashboard. Set the intent BEFORE completeLogin.
        setPostAuthRedirect("/verification/level1/onboarding");
        completeLogin({
          id: resData.user_uuid ?? "",
          phoneNumber: otpData.phoneNumber,
          createdAt: Date.now(),
        });
      } catch (err: unknown) {
        const e = err as Error & {
          data?: { detail?: { message_fa?: string; message_en?: string } };
        };
        const message =
          e.data?.detail?.message_fa ??
          e.data?.detail?.message_en ??
          e.message ??
          "کد تایید معتبر نیست";
        setError(message);
        // Do not reset hasSubmittedRef here: the auto-submit effect would see otp.length===6 and
        // !hasSubmittedRef and call handleVerify again, causing an infinite loop on 400. User can
        // retry by changing the OTP (handleOtpChange resets hasSubmittedRef) or via manual submit.
      } finally {
        setIsVerifying(false);
      }
    },
    [
      otpData,
      isNativeApp,
      onVerify,
      onRegisterSuccess,
      registerMutation,
      completeLogin,
      setPostAuthRedirect,
    ]
  );

  /**
   * Handle resend OTP — POST /api/v1/auth/send-register-totp
   */
  const handleResend = useCallback(async () => {
    if (!otpData || isResending) return;

    setIsResending(true);
    setError(null);
    setOtp("");
    hasSubmittedRef.current = false;

    try {
      if (onResend) {
        const newData = await onResend(otpData.phoneNumber);
        setOtpData(newData);
        startCountdownUntil(newData.expiredAt);
        return;
      }

      const response = await sendTotpMutation.mutateAsync({
        data: {
          phone_number: otpData.phoneNumber,
        },
      });

      const { data: resData } = response;
      const expiredAt = resolveOtpExpiryTimestamp(resData.expires_in);
      const newData: SignupOtpData = {
        ...otpData,
        nonceCode: resData.nonce_code,
        expiredAt,
      };
      saveSignupOtpData(newData);
      setOtpData(newData);
      startCountdownUntil(expiredAt);
    } catch (err: unknown) {
      const e = err as Error & {
        data?: { detail?: { message_fa?: string; message_en?: string } };
      };
      setError(
        e.data?.detail?.message_fa ??
          e.data?.detail?.message_en ??
          e.message ??
          "Failed to resend OTP. Please try again."
      );
    } finally {
      setIsResending(false);
    }
  }, [otpData, isResending, onResend, sendTotpMutation, startCountdownUntil]);

  /**
   * Handle edit phone number / back
   */
  const handleEditPhone = useCallback(() => {
    clearSignupOtpData();
    if (onBack) {
      onBack();
    } else {
      router.push("/signup");
    }
  }, [router, onBack]);

  /**
   * Handle manual submit
   */
  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();

      if (otp.length !== 6) {
        setError("کد تایید 6 رقمی را وارد کنید");
        return;
      }

      if (!hasSubmittedRef.current && otpData) {
        hasSubmittedRef.current = true;
        void handleVerify(otp);
      }
    },
    [otp, otpData, handleVerify]
  );

  // Don't render if no OTP data
  if (!otpData) {
    return null;
  }

  return (
    <div className="flex h-full flex-col space-y-6">
      <div className="flex items-center justify-between">
        <h6 className="text-xl font-bold">{"تایید شماره همراه"}</h6>
        <Button
          variant="outline"
          size="sm"
          onClick={() => router.push("/signin")}
          className="w-16"
          data-attr="auth-signup-otp-signin-btn-go-to-signin"
          id="auth-signup-otp-signin-btn-go-to-signin"
        >
          ورود
        </Button>
      </div>
      <form onSubmit={handleSubmit} className="w-full space-y-6">
        {/* Edit Phone Number - only when no onBack (standalone verify page) */}
        {!onBack && (
          <button
            type="button"
            onClick={handleEditPhone}
            className="flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
            disabled={isVerifying}
            data-attr="auth-signup-otp-edit-phone-btn-change-phone"
            id="auth-signup-otp-edit-phone-btn-change-phone"
          >
            <Edit2 className="h-4 w-4" />
            ویرایش شماره موبایل
          </button>
        )}

        {/* OTP Input - 6 digits */}
        <Field className="w-full">
          <FieldLabel
            className="text-sm font-medium text-foreground"
            htmlFor="auth-signup-otp-input-enter-code"
          >
            {"کد تایید یک بار مصرف"}
          </FieldLabel>
          <InputOTP
            autoFocus={!isGuideOpen}
            id="auth-signup-otp-input-enter-code"
            maxLength={6}
            pattern={REGEXP_LOCALIZED_DIGITS}
            className="w-full"
            value={otp}
            onChange={handleOtpChange}
            onComplete={(value) => handleVerify(digitsOnly(value))}
            disabled={isVerifying || isExpired}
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
        </Field>

        {/* Error Message */}
        {error && (
          <p className="animate-in text-center text-sm text-destructive fade-in-0 slide-in-from-top-1">
            {error}
          </p>
        )}

        {/* Submit Button */}
        <div className="fixed right-0 bottom-0 left-0 z-10 mb-0 bg-background p-4 lg:static lg:mb-[inherit] lg:p-0">
          <Button
            type="submit"
            size="lg"
            className="h-12 w-full text-base font-semibold"
            disabled={isVerifying || otp.length !== 6 || isExpired}
            data-attr="auth-signup-otp-submit-btn-verify-and-create-account"
            id="auth-signup-otp-submit-btn-verify-and-create-account"
          >
            {isVerifying ? (
              <>
                <Spinner className="mr-2 h-4 w-4" />
                در حال تایید...
              </>
            ) : (
              "ثبت نام"
            )}
          </Button>
        </div>

        {/* Text: OTP sent to phone number - above resend */}
        <p className="mt-6 text-center text-xs text-muted-foreground" dir="rtl">
          کد تایید یک بار مصرف به شماره
          <span className="font-bold">{otpData?.phoneNumber ?? ""}</span>
          ارسال شد.
        </p>

        {/* Resend OTP */}
        <div className="flex flex-col items-center gap-3 pt-2">
          {isVerifying && (
            <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
              <Spinner className="h-4 w-4" />
              در حال تایید...
            </div>
          )}
          {isExpired ? (
            <Button
              type="button"
              variant="link"
              size="sm"
              onClick={handleResend}
              disabled={isResending || isVerifying}
              className="h-auto gap-2 p-0"
              dir="rtl"
              data-attr="auth-signup-otp-resend-expired-btn-request-new-code"
              id="auth-signup-otp-resend-expired-btn-request-new-code"
            >
              {isResending ? (
                <>
                  <Spinner className="h-4 w-4" />
                  در حال ارسال...
                </>
              ) : (
                <>
                  <RefreshCw className="h-4 w-4" />
                  ارسال مجدد کد
                </>
              )}
            </Button>
          ) : (
            <Button
              type="button"
              variant="link"
              size="sm"
              onClick={handleResend}
              disabled={isResending || isVerifying || remainingSeconds > 0}
              className="h-auto gap-2 p-0"
              dir="rtl"
              data-attr="auth-signup-otp-resend-btn-request-new-code"
              id="auth-signup-otp-resend-btn-request-new-code"
            >
              {"ارسال مجدد کد" +
                (remainingSeconds > 0 ? ` (${remainingSeconds})` : "")}
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}
