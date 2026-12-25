"use client";

/**
 * Forgot Password Page
 * Step 1 (request): phone → request OTP → verify OTP → receive short-lived signature
 * Step 2 (new-password): consume signature to set new password
 * Both steps are persisted in sessionStorage so refresh keeps the user in the right step.
 */

import React, { useState, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  formatPhoneNumberForDisplay,
  digitsOnly,
  REGEXP_LOCALIZED_DIGITS,
} from "@narbit/utils";
import {
  Input,
  Button,
  Spinner,
  Label,
  Alert,
  AlertDescription,
  AlertTitle,
  PasswordInput,
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
  cn,
} from "@narbit/uikit";
import { ChevronRight, CircleAlert, Eye, EyeOff } from "lucide-react";
import { PasswordStrengthChecker } from "@/components/auth";
import {
  saveForgotPasswordOtpData,
  getForgotPasswordOtpData,
  clearForgotPasswordOtpData,
  isForgotPasswordOtpExpired,
  setForgotPasswordNewPasswordStep,
  getForgotPasswordNewPasswordStep,
  getForgotPasswordSignatureRemainingSeconds,
  isForgotPasswordSignatureExpired,
  clearAllForgotPasswordData,
  type ForgotPasswordNewPasswordData,
} from "@/lib/auth/forgot-password-storage";
import {
  useApiRouterTypeAUTHENTICATIONRequestForgotPassword,
  useApiRouterTypeAUTHENTICATIONVerifyForgotPasswordOtp,
  useApiRouterTypeAUTHENTICATIONSetForgotPassword,
} from "@narbit/data";
import { toast } from "sonner";
import {
  normalizeIranianMobileInput,
  resolveOtpExpiryTimestamp,
} from "@/lib/auth/flow-utils";
import { extractApiErrorMessage } from "@/lib/api/error-message";
import { SUPPRESS_ERROR_TOAST } from "@/lib/api/query-client";
import { useCountdown } from "@/lib/hooks/use-countdown";
import { useIosInstallGuide } from "@/lib/pwa";

type Step = "request" | "new-password";

function readForgotPasswordInitialState(): {
  step: Step;
  phoneNumber: string;
  otpSent: boolean;
  /** Expiry of the stored OTP (ms since epoch), 0 when there is none. */
  otpExpiredAt: number;
} {
  const newPasswordData = getForgotPasswordNewPasswordStep();
  const hasValidSignature =
    !!newPasswordData?.phoneNumber &&
    !!newPasswordData?.signature &&
    !isForgotPasswordSignatureExpired();

  if (hasValidSignature) {
    return {
      step: "new-password",
      phoneNumber: "",
      otpSent: false,
      otpExpiredAt: 0,
    };
  }

  const otpData = getForgotPasswordOtpData();
  if (otpData) {
    return {
      step: "request",
      phoneNumber: formatPhoneNumberForDisplay(otpData.phoneNumber),
      otpSent: true,
      otpExpiredAt: otpData.expiredAt,
    };
  }

  return { step: "request", phoneNumber: "", otpSent: false, otpExpiredAt: 0 };
}

export default function ForgotPasswordPage() {
  const router = useRouter();
  // Nothing may raise the keyboard behind the iOS add-to-home-screen guide.
  const isGuideOpen = useIosInstallGuide();
  const requestForgotPasswordMutation =
    useApiRouterTypeAUTHENTICATIONRequestForgotPassword(SUPPRESS_ERROR_TOAST);
  const verifyForgotPasswordOtpMutation =
    useApiRouterTypeAUTHENTICATIONVerifyForgotPasswordOtp(SUPPRESS_ERROR_TOAST);

  const [step, setStep] = useState<Step>(
    () => readForgotPasswordInitialState().step
  );
  const [phoneNumber, setPhoneNumber] = useState(
    () => readForgotPasswordInitialState().phoneNumber
  );
  const [otpSent, setOtpSent] = useState(
    () => readForgotPasswordInitialState().otpSent
  );
  const [otp, setOtp] = useState("");
  const [requestError, setRequestError] = useState<string | null>(null);
  const [verifyError, setVerifyError] = useState<string | null>(null);
  // Counts down to the stored OTP expiry (from `expires_in`), so a refresh
  // resumes where it was.
  const {
    remaining: remainingSeconds,
    startUntil: startCountdownUntil,
    reset: resetCountdown,
  } = useCountdown(() => readForgotPasswordInitialState().otpExpiredAt);
  const [isSending, setIsSending] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);

  useEffect(() => {
    router.prefetch("/signin");
  }, [router]);

  const handlePhoneChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setPhoneNumber(normalizeIranianMobileInput(e.target.value));
    },
    []
  );

  const sendOrResendOtp = useCallback(async () => {
    if (phoneNumber.length !== 11 || !phoneNumber.startsWith("09")) return;
    setIsSending(true);
    setRequestError(null);
    try {
      const response = await requestForgotPasswordMutation.mutateAsync({
        data: { phone_number: phoneNumber },
      });
      const { data: resData } = response;
      const expiredAt = resolveOtpExpiryTimestamp(resData.expires_in);

      if (
        saveForgotPasswordOtpData({
          phoneNumber: resData.phone_number ?? phoneNumber,
          nonceCode: resData.nonce_code,
          expiredAt,
        })
      ) {
        setOtpSent(true);
        startCountdownUntil(expiredAt);
      } else {
        setRequestError("خطا در ثبت کد یکبار مصرف. دوباره تلاش کنید.");
      }
    } catch (err: unknown) {
      const e = err as {
        detail?: { message_fa?: string; message_en?: string };
        data?: { detail?: { message_fa?: string; message_en?: string } };
      };
      const detail = e.detail ?? e.data?.detail;
      const message =
        detail?.message_fa ??
        detail?.message_en ??
        (err as Error).message ??
        "خطا در ارسال کد. دوباره تلاش کنید.";
      setRequestError(message);
    } finally {
      setOtp("");
      setIsSending(false);
    }
  }, [phoneNumber, requestForgotPasswordMutation, startCountdownUntil]);

  const handleVerifyOtp = useCallback(async () => {
    if (otp.length !== 6) return;
    const otpData = getForgotPasswordOtpData();
    if (!otpData) {
      setVerifyError(
        "کد یکبار مصرف منقضی شده است. لطفاً دوباره کد را دریافت کنید."
      );
      setOtp("");
      setOtpSent(false);
      resetCountdown();
      return;
    }
    setIsVerifying(true);
    setVerifyError(null);
    try {
      const response = await verifyForgotPasswordOtpMutation.mutateAsync({
        data: {
          phone_number: otpData.phoneNumber,
          totp_code: otp,
          nonce_code: otpData.nonceCode,
        },
      });
      const { signature, expires_in } = response.data;
      if (!signature) {
        setVerifyError("پاسخ نامعتبر از سرور دریافت شد. دوباره تلاش کنید.");
        return;
      }
      const signatureExpiredAt = resolveOtpExpiryTimestamp(expires_in);
      const persisted = setForgotPasswordNewPasswordStep({
        phoneNumber: otpData.phoneNumber,
        nonceCode: otpData.nonceCode,
        totpCode: otp,
        signature,
        signatureExpiredAt,
      });
      if (!persisted) {
        setVerifyError("خطا در ذخیره اطلاعات. لطفاً دوباره تلاش کنید.");
        return;
      }
      clearForgotPasswordOtpData();
      setOtp("");
      setStep("new-password");
    } catch (err: unknown) {
      setVerifyError(extractApiErrorMessage(err, "کد وارد شده نامعتبر است."));
    } finally {
      setIsVerifying(false);
    }
  }, [otp, verifyForgotPasswordOtpMutation, resetCountdown]);

  const handleBackFromRequest = useCallback(() => {
    clearAllForgotPasswordData();
    setOtpSent(false);
    setOtp("");
    setPhoneNumber("");
    setStep("request");
    router.push("/signin");
  }, [router]);

  const handleBackFromNewPassword = useCallback(() => {
    clearAllForgotPasswordData();
    setOtp("");
    setPhoneNumber("");
    setStep("request");
  }, []);

  const isRequestValid =
    phoneNumber.length === 11 && phoneNumber.startsWith("09");
  const phoneValidationError =
    phoneNumber.length > 0 && !/^09\d{9}$/.test(phoneNumber)
      ? "شماره موبایل را به صورت صحیح وارد کنید."
      : null;
  const isOtpExpired = isForgotPasswordOtpExpired();

  // --- Request step ---
  if (step === "request") {
    return (
      <div className="flex h-full flex-col space-y-6">
        <div className="flex items-center justify-between">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleBackFromRequest}
            className="gap-1"
            data-attr="auth-forgot-password-back-btn-return-to-signin"
            id="auth-forgot-password-back-btn-return-to-signin"
          >
            <ChevronRight className="h-4 w-4 stroke-1" />
            بازگشت
          </Button>
        </div>

        <div>
          <h6 className="text-xl font-bold" dir="rtl">
            فراموشی رمز عبور
          </h6>
          <p className="mt-1 text-sm text-muted-foreground" dir="rtl">
            با وارد کردن شماره خود کد یکبار مصرف را دریافت و وارد کنید.
          </p>
        </div>

        <div className="flex flex-col gap-4">
          {/* Phone + Resend in row */}
          <div className="flex flex-row gap-2">
            <div className="flex-1">
              <Label
                htmlFor="auth-forgot-password-phone-input-enter-phone"
                className="mb-2 flex text-sm font-medium text-foreground"
              >
                شماره موبایل
              </Label>
              <div className="flex items-center gap-2">
                <Input
                  id="auth-forgot-password-phone-input-enter-phone"
                  data-attr="auth-forgot-password-phone-input-enter-phone"
                  type="tel"
                  inputMode="numeric"
                  placeholder="09xxxxxxxx"
                  value={phoneNumber}
                  onChange={handlePhoneChange}
                  className="h-10"
                  dir="rtl"
                  maxLength={11}
                />
                <Button
                  type="button"
                  size="lg"
                  className="mb-0.5 h-9 shrink-0"
                  disabled={
                    !isRequestValid ||
                    isSending ||
                    (otpSent && remainingSeconds > 0)
                  }
                  onClick={sendOrResendOtp}
                  data-attr="auth-forgot-password-send-otp-btn-request-code"
                  id="auth-forgot-password-send-otp-btn-request-code"
                >
                  {isSending ? (
                    <Spinner className="h-4 w-4" />
                  ) : otpSent && remainingSeconds > 0 ? (
                    `ارسال مجدد کد (${remainingSeconds})`
                  ) : otpSent ? (
                    "ارسال مجدد کد"
                  ) : (
                    "ارسال"
                  )}
                </Button>
              </div>

              {phoneValidationError && (
                <p className="mt-1 text-sm text-destructive" dir="rtl">
                  {phoneValidationError}
                </p>
              )}
            </div>
          </div>

          <>
            <div>
              <Label
                className={cn(
                  "text-sm font-medium text-foreground",
                  !otpSent && "text-muted-foreground"
                )}
              >
                کد یک بار مصرف
              </Label>
              <InputOTP
                maxLength={6}
                pattern={REGEXP_LOCALIZED_DIGITS}
                value={otp}
                onChange={(value) => {
                  setVerifyError(null);
                  setOtp(digitsOnly(value).slice(0, 6));
                }}
                onComplete={handleVerifyOtp}
                disabled={isVerifying || isOtpExpired}
                className="w-full"
                pushPasswordManagerStrategy="none"
                autoFocus={!isGuideOpen}
                name="otp"
                id="auth-forgot-password-otp-input-enter-code"
              >
                <InputOTPGroup className="mt-2 flex w-full flex-row-reverse">
                  {[0, 1, 2, 3, 4, 5].map((i) => (
                    <InputOTPSlot
                      key={i}
                      index={i}
                      className={cn(
                        "h-12 flex-1 border first:rounded-l-md first:rounded-r-none last:rounded-l-none last:rounded-r-md",
                        verifyError && "border-destructive"
                      )}
                    />
                  ))}
                </InputOTPGroup>
              </InputOTP>
            </div>

            {verifyError && (
              <p className="text-sm text-destructive" dir="rtl">
                {verifyError}
              </p>
            )}
            <Button
              type="button"
              size="lg"
              className="h-12 w-full"
              disabled={otp.length !== 6 || isVerifying || isOtpExpired}
              onClick={() => handleVerifyOtp()}
              data-attr="auth-forgot-password-verify-otp-btn-confirm-code"
              id="auth-forgot-password-verify-otp-btn-confirm-code"
            >
              {isVerifying ? <Spinner className="h-4 w-4" /> : "تایید"}
            </Button>
          </>
        </div>

        {requestError && (
          <Alert variant="destructive" dir="rtl">
            <AlertTitle>خطا</AlertTitle>
            <AlertDescription>{requestError}</AlertDescription>
          </Alert>
        )}

        <Alert
          variant={otpSent ? "info" : "default"}
          className={
            !otpSent
              ? "border-yellow-500 text-yellow-600 [&>svg]:text-yellow-600"
              : undefined
          }
          dir="rtl"
        >
          <CircleAlert className="h-4 w-4" />
          <AlertTitle>
            {otpSent
              ? "کد یکبار مصرف ارسال شد."
              : "محدودیت  برداشت تا 24 ساعت!"}
          </AlertTitle>
          <AlertDescription>
            {otpSent
              ? "کد ارسال شده به شماره موبایل را وارد کنید."
              : "به دلایل امنیتی با تغییر رمز عبور تا مدت 24 ساعت شما قادر به برداشت نخواهید بود."}
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  // --- New password step ---
  return (
    <ForgotPasswordNewPasswordForm
      onBack={handleBackFromNewPassword}
      stepData={getForgotPasswordNewPasswordStep()}
    />
  );
}

interface NewPasswordFormProps {
  onBack: () => void;
  stepData: ForgotPasswordNewPasswordData | null;
}

const newPasswordSchema = {
  password: (v: string) =>
    v.length >= 8 &&
    /[A-Z]/.test(v) &&
    /[a-z]/.test(v) &&
    /\d/.test(v) &&
    /[!@#$%?&*]/.test(v) &&
    !/[آ-ی]/.test(v),
  confirm: (v: string, p: string) => v === p && v.length >= 8,
};

function ForgotPasswordNewPasswordForm({
  onBack,
  stepData,
}: NewPasswordFormProps) {
  const router = useRouter();
  const setForgotPasswordMutation =
    useApiRouterTypeAUTHENTICATIONSetForgotPassword(SUPPRESS_ERROR_TOAST);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Prefetch the signin route so the post-success redirect navigates instantly.
  useEffect(() => {
    router.prefetch("/signin");
  }, [router]);

  // Signature countdown: tracks how long the short-lived signature is still valid.
  const [signatureRemaining, setSignatureRemaining] = useState<number>(() =>
    getForgotPasswordSignatureRemainingSeconds()
  );

  useEffect(() => {
    if (!stepData?.signatureExpiredAt) return;
    const tick = () =>
      setSignatureRemaining(getForgotPasswordSignatureRemainingSeconds());
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [stepData?.signatureExpiredAt]);

  const isSignatureExpired = signatureRemaining <= 0;

  const passwordRequirements = [
    {
      label: "حداقل 8 کاراکتر",
      check: (p: string) => p.length >= 8,
    },
    {
      label: "حاوی حداقل یک عدد و حروف کوچک و بزرگ انگلیسی",
      check: (p: string) => /\d/.test(p) && /[A-Z]/.test(p) && /[a-z]/.test(p),
    },
    {
      label: "حداقل یک کاراکتر ویژه (مثلا: !@#$%؟&*)",
      check: (p: string) => /[!@#$%?&*]/.test(p),
    },
  ];

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<{ password?: string; confirm?: string }>(
    {}
  );

  const PASSWORD_MISMATCH_MSG = "رمز عبور وارد شده و تکرار آن یکسان نیستند.";

  const isPasswordValid = newPasswordSchema.password(password);
  const isConfirmValid =
    password === confirmPassword && confirmPassword.length >= 8;
  const canSubmit =
    isPasswordValid &&
    isConfirmValid &&
    !isSignatureExpired &&
    !!stepData?.signature;

  // Show mismatch error under confirm password when they differ (and confirm has content)
  const confirmError =
    errors.confirm ??
    (confirmPassword.length > 0 && password !== confirmPassword
      ? PASSWORD_MISMATCH_MSG
      : undefined);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!stepData?.signature) {
        setSubmitError(
          "اطلاعات تایید یافت نشد. لطفاً از ابتدا فرآیند را انجام دهید."
        );
        return;
      }
      if (isSignatureExpired) {
        setSubmitError(
          "مهلت تعیین رمز عبور به پایان رسیده است. لطفاً از ابتدا فرآیند را انجام دهید."
        );
        return;
      }
      if (!canSubmit) return;

      setErrors({});
      setSubmitError(null);
      if (!newPasswordSchema.password(password)) {
        setErrors((x) => ({ ...x, password: "رمز عبور معتبر نیست." }));
        return;
      }
      if (password !== confirmPassword) {
        setErrors((x) => ({ ...x, confirm: PASSWORD_MISMATCH_MSG }));
        return;
      }
      setIsSubmitting(true);
      let succeeded = false;
      try {
        await setForgotPasswordMutation.mutateAsync({
          data: {
            signature: stepData.signature,
            new_password: password,
            confirm_password: confirmPassword,
          },
        });
        succeeded = true;
        clearAllForgotPasswordData();
        setPassword("");
        setConfirmPassword("");
        toast.success("رمز عبور جدید با موفقیت ثبت شد.");
        // Use `replace` so the user can't hit "back" into the now-empty forgot-password flow.
        router.replace("/signin");
      } catch (err: unknown) {
        setSubmitError(
          extractApiErrorMessage(
            err,
            "خطا در ثبت رمز عبور جدید. دوباره تلاش کنید."
          )
        );
      } finally {
        // On success, keep the button disabled until the new route mounts (prevents a
        // re-enable flicker between mutation resolution and the redirect taking effect).
        if (!succeeded) setIsSubmitting(false);
      }
    },
    [
      password,
      confirmPassword,
      canSubmit,
      isSignatureExpired,
      router,
      stepData,
      setForgotPasswordMutation,
    ]
  );

  const handleRestart = useCallback(() => {
    clearAllForgotPasswordData();
    onBack();
  }, [onBack]);

  return (
    <div className="flex h-full flex-col space-y-6">
      <div className="flex items-center justify-between">
        <Button
          variant="ghost"
          size="sm"
          onClick={onBack}
          className="gap-1"
          data-attr="auth-forgot-password-reset-back-btn-return-to-otp"
          id="auth-forgot-password-reset-back-btn-return-to-otp"
        >
          <ChevronRight className="h-4 w-4 stroke-1" />
          بازگشت
        </Button>
      </div>

      <div>
        <h6 className="text-xl font-bold" dir="rtl">
          تعیین رمز عبور جدید
        </h6>
        <p className="mt-1 text-xs text-muted-foreground" dir="rtl">
          رمز عبور جدید خود را وارد کنید.
        </p>
      </div>

      {isSignatureExpired && (
        <Alert variant="destructive" dir="rtl">
          <CircleAlert className="h-4 w-4" />
          <AlertTitle>مهلت تعیین رمز عبور به پایان رسیده است</AlertTitle>
          <AlertDescription className="flex flex-col gap-2">
            <span>
              برای ادامه، فرآیند فراموشی رمز عبور را از ابتدا انجام دهید.
            </span>
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="self-start"
              onClick={handleRestart}
              data-attr="auth-forgot-password-restart-btn-restart-recovery"
              id="auth-forgot-password-restart-btn-restart-recovery"
            >
              شروع مجدد فرآیند
            </Button>
          </AlertDescription>
        </Alert>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <div>
          <Label
            htmlFor="auth-forgot-password-new-password-input-enter-new-password"
            className="text-sm font-medium text-foreground"
          >
            رمز عبور جدید
          </Label>
          <div className="relative mt-1">
            <PasswordInput
              id="auth-forgot-password-new-password-input-enter-new-password"
              data-attr="auth-forgot-password-new-password-input-enter-new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="رمز عبور جدید"
              className="h-10"
              showPassword={showPassword}
              checkEnglishKeyboard
              disabled={isSignatureExpired || isSubmitting}
            />
            <button
              type="button"
              className="absolute end-3 top-2"
              onClick={() => setShowPassword(!showPassword)}
              data-attr="auth-forgot-password-new-password-visibility-btn-toggle-password"
              id="auth-forgot-password-new-password-visibility-btn-toggle-password"
            >
              {showPassword ? (
                <EyeOff className="h-5 w-5" />
              ) : (
                <Eye className="h-5 w-5" />
              )}
            </button>
          </div>
          {(errors.password ||
            (password.length > 0 && /[آ-ی]/.test(password))) && (
            <p className="mt-1 text-sm text-destructive">
              {errors.password || "استفاده از حروف فارسی در رمز عبور مجاز نیست"}
            </p>
          )}
        </div>

        <div>
          <Label
            htmlFor="auth-forgot-password-confirm-password-input-confirm-new-password"
            className="text-sm font-medium text-foreground"
          >
            تکرار رمز عبور جدید
          </Label>
          <div className="relative mt-1">
            <PasswordInput
              id="auth-forgot-password-confirm-password-input-confirm-new-password"
              data-attr="auth-forgot-password-confirm-password-input-confirm-new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="تکرار رمز عبور جدید"
              className="h-10"
              showPassword={showConfirmPassword}
              checkEnglishKeyboard
              disabled={isSignatureExpired || isSubmitting}
            />
            <button
              type="button"
              className="absolute end-3 top-2"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              data-attr="auth-forgot-password-confirm-password-visibility-btn-toggle-password"
              id="auth-forgot-password-confirm-password-visibility-btn-toggle-password"
            >
              {showConfirmPassword ? (
                <EyeOff className="h-5 w-5" />
              ) : (
                <Eye className="h-5 w-5" />
              )}
            </button>
          </div>
          {confirmError && (
            <p className="mt-1 text-sm text-destructive" dir="rtl">
              {confirmError}
            </p>
          )}
        </div>

        {submitError && (
          <Alert variant="destructive" dir="rtl">
            <AlertTitle>خطا</AlertTitle>
            <AlertDescription>{submitError}</AlertDescription>
          </Alert>
        )}

        <Button
          type="submit"
          size="lg"
          className="h-12 w-full"
          disabled={!canSubmit || isSubmitting}
          data-attr="auth-forgot-password-submit-btn-set-new-password"
          id="auth-forgot-password-submit-btn-set-new-password"
        >
          {isSubmitting ? <Spinner className="h-4 w-4" /> : "ثبت رمز عبور جدید"}
        </Button>

        <div className="mt-2 flex flex-col gap-4">
          <p className="text-sm font-medium text-foreground">
            شرط های لازم برای ایجاد رمز عبور
          </p>
          <PasswordStrengthChecker
            password={password}
            requirements={passwordRequirements}
          />
        </div>
      </form>
    </div>
  );
}
