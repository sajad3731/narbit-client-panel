"use client";

/**
 * Sign In Page
 * User login with phone number and password
 * Uses POST /api/v1/auth/login via @narbit/data
 */

import React, { useState, useCallback, useEffect, useRef } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter } from "next/navigation";
import {
  Input,
  Button,
  Spinner,
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Alert,
  AlertDescription,
  PasswordInput,
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
  cn,
} from "@narbit/uikit";
import {
  Info,
  Eye,
  EyeOff,
  ChevronRight,
  Phone,
  MessageCircleMore,
} from "lucide-react";
import { useAuthStore, mobileBridge } from "@/lib/auth";
import {
  useApiRouterTypeAUTHENTICATIONUserLogin,
  useApiRouterTypeAUTHENTICATIONVerify2fa,
  useApiRouterTypeAUTHENTICATIONGetSecurityAlert,
  getApiRouterTypeAUTHENTICATIONGetSecurityAlertQueryKey,
  getApiErrorMessage,
  useContentGetSiteContent,
  resolveDisplayType,
  getApiErrorDetail,
  type UserLoginOutputDTOV1,
} from "@narbit/data";
import { useApiFormError } from "@/lib/api/use-api-form-error";
import { normalizeIranianMobileInput } from "@/lib/auth/flow-utils";
import { readRedirectParam } from "@/lib/auth/redirect-param";
import { openGoftino } from "../../_components/support-modal";
import { BiometricLoginButton } from "../_components/BiometricLoginButton";
import { PasskeyLoginButton } from "../_components/PasskeyLoginButton";
import { markPasskeyNudgePending } from "@/lib/passkey";
import { digitsOnly, REGEXP_LOCALIZED_DIGITS } from "@narbit/utils";
import { useBiometric } from "@/lib/native";
import { useIsClient } from "@/lib/pwa/use-is-client";
import { useIosInstallGuide } from "@/lib/pwa";
import { FormErrorAlert } from "@/components/api-error";
import { isCookieAuthMode } from "@/lib/bff/auth-mode";

interface SigninFormData {
  phoneNumber: string;
  password: string;
}

type SigninStep = "signin" | "verify-2fa";
const stripHtml = (value?: string) =>
  value ? value.replace(/<[^>]*>/g, "").trim() : "";

export default function SigninPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [step, setStep] = useState<SigninStep>("signin");
  const [otp, setOtp] = useState("");
  const [twoFaTempToken, setTwoFaTempToken] = useState<string | null>(null);
  const [twoFaPhoneNumber, setTwoFaPhoneNumber] = useState<string | null>(null);
  const [twoFaError, setTwoFaError] = useState<string | null>(null);
  const [credentialAlert, setCredentialAlert] = useState<string | null>(null);
  const phoneInputRef = useRef<HTMLInputElement>(null);
  const completeLogin = useAuthStore((s) => s.completeLogin);
  const isClient = useIsClient();
  // Nothing may raise the keyboard behind the iOS add-to-home-screen guide.
  const isGuideOpen = useIosInstallGuide();
  const {
    isNativeApp,
    isLoading: isBiometricLoading,
    isSupported: isBiometricSupported,
    isEnabled: isBiometricEnabled,
    credential: biometricCredential,
  } = useBiometric();
  const canBiometricLogin =
    isBiometricSupported && isBiometricEnabled && biometricCredential !== null;

  const loginMutation = useApiRouterTypeAUTHENTICATIONUserLogin();
  const verify2faMutation = useApiRouterTypeAUTHENTICATIONVerify2fa();
  // The address warning is for the website. The shell already owns the page.
  const showSecurityAlert = !isNativeApp;
  const { data: securityAlertResponse } =
    useApiRouterTypeAUTHENTICATIONGetSecurityAlert({
      query: {
        queryKey: getApiRouterTypeAUTHENTICATIONGetSecurityAlertQueryKey(),
        enabled: showSecurityAlert,
      },
    });
  const { data: phoneContent } = useContentGetSiteContent("phonenumber");

  const phoneNumberValue = stripHtml(phoneContent?.data?.body_html) || "-";

  useEffect(() => {
    router.prefetch("/signup");
    router.prefetch("/forgot-password");
    router.prefetch("/verification/level1/onboarding");
    // A landing CTA arrives as `/signin?redirect=…` — warm that route too.
    const deepLink = readRedirectParam();
    if (deepLink) router.prefetch(deepLink);
  }, [router]);

  // The website focuses the phone field on arrival. Inside the app, wait until
  // biometric login has either started or been ruled out — focusing earlier
  // raises the keyboard under the system prompt. `isClient` skips the
  // hydration render, where the shell flag is still the server value. While
  // the iOS install guide is open it waits, then focuses once it closes.
  useEffect(() => {
    if (!isClient || isGuideOpen || step !== "signin") return;
    if (isNativeApp && (isBiometricLoading || canBiometricLogin)) return;
    phoneInputRef.current?.focus();
  }, [
    canBiometricLogin,
    isBiometricLoading,
    isClient,
    isGuideOpen,
    isNativeApp,
    step,
  ]);

  /**
   * Where to land after a successful sign-in: a `?redirect=` deep link from the
   * landing site first, then whatever a flow staged in the store, then the
   * verification onboarding this page has always defaulted to. The staged value
   * is cleared so it cannot leak into a later sign-in.
   */
  const postAuthTarget = useCallback(() => {
    const { postAuthRedirect, setPostAuthRedirect } = useAuthStore.getState();
    if (postAuthRedirect) setPostAuthRedirect(null);
    return (
      readRedirectParam() ??
      postAuthRedirect ??
      "/verification/level1/onboarding"
    );
  }, []);

  /**
   * Shared by password, biometric and passkey login. No refresh token means
   * the account wants a 2FA code; `phone` is empty for biometric and passkey
   * (the credential does not carry it, and nothing reads it after
   * `initializeAuth` either).
   * In cookie auth mode the BFF strips both tokens from a completed login and
   * says which case it is in `requires_2fa` instead.
   */
  const finishAuthenticatedSession = useCallback(
    async (resData: UserLoginOutputDTOV1, phone: string) => {
      const needs2fa = isCookieAuthMode()
        ? resData.requires_2fa === true
        : !resData.refresh_token;
      if (needs2fa) {
        setTwoFaTempToken(resData.access_token);
        setTwoFaPhoneNumber(phone || null);
        setOtp("");
        setStep("verify-2fa");
        return;
      }

      await mobileBridge.storeTokens({
        userUuid: resData.user_uuid ?? "",
        accessToken: resData.access_token,
        refreshToken: resData.refresh_token ?? "",
      });
      completeLogin({
        id: resData.user_uuid ?? "",
        phoneNumber: phone,
        createdAt: Date.now(),
      });
      router.push(postAuthTarget());
    },
    [completeLogin, postAuthTarget, router]
  );

  // Password validation schema (same as signup)
  const passwordSchema = z
    .string()
    .min(8, "رمز عبور باید حداقل 8 کاراکتر باشد")
    .regex(/[A-Z]/, "رمز عبور باید حداقل یک حرف بزرگ انگلیسی باشد")
    .regex(/[a-z]/, "رمز عبور باید حداقل یک حرف کوچک انگلیسی باشد")
    .regex(/\d/, "رمز عبور باید حداقل یک عدد باشد")
    .refine(
      (val) => !/[آ-ی]/.test(val),
      "استفاده از حروف فارسی در رمز عبور مجاز نیست"
    )
    .regex(
      /[!@#$%?&*]/,
      "رمز عبور باید حداقل دارای یک کاراکتر ویژه (مثلا: !@#$%؟&*) باشد"
    );

  // Zod schema
  const signinSchema = z.object({
    phoneNumber: z
      .string()
      .min(1, "شماره موبایل اجباری است")
      .regex(/^09\d{9}$/, "شماره موبایل را به صورت صحیح وارد کنید."),
    password: passwordSchema,
  });

  const form = useForm<SigninFormData>({
    resolver: zodResolver(signinSchema),
    defaultValues: {
      phoneNumber: "",
      password: "",
    },
    mode: "onChange",
  });

  // INVALID_CREDENTIALS / ACCOUNT_INACTIVE / ACCOUNT_RESTRICTED are ALERT (401/403)
  // and render in-form here; TOO_MANY_ATTEMPTS (429, TOAST) surfaces via the
  // global QueryClient toaster. See docs/API_ERRORS.md §2.
  const apiError = useApiFormError(form, { alertTitle: "خطای ورود!" });

  // Passkey sign-in is a secondary option under the password submit.
  const handlePasskeyLogin = useCallback(
    (resData: UserLoginOutputDTOV1) => {
      setCredentialAlert(null);
      void finishAuthenticatedSession(resData, "");
    },
    [finishAuthenticatedSession]
  );
  const handlePasskeyError = useCallback(
    (message: string) => {
      apiError.clearAlert();
      setCredentialAlert(message);
    },
    [apiError]
  );
  const focusPhoneInput = useCallback(() => {
    phoneInputRef.current?.focus();
  }, []);

  const password = useWatch({ control: form.control, name: "password" });
  const phoneNumber = useWatch({ control: form.control, name: "phoneNumber" });

  // Handle phone number input with Persian number conversion
  const handlePhoneChange = useCallback(
    (
      e: React.ChangeEvent<HTMLInputElement>,
      onChange: (value: string) => void
    ) => {
      onChange(normalizeIranianMobileInput(e.target.value));
    },
    []
  );

  // Handle form submission - POST /api/v1/auth/login
  const onSubmit = useCallback(
    async (data: SigninFormData) => {
      apiError.clearAlert();
      setCredentialAlert(null);
      setTwoFaError(null);
      try {
        const response = await loginMutation.mutateAsync({
          data: {
            phone_number: data.phoneNumber,
            password: data.password,
          },
        });
        // A password sign-in (2FA step included) earns the one-time "set up a
        // passkey" nudge on the landing page; passkey/biometric logins do not.
        markPasskeyNudgePending();
        await finishAuthenticatedSession(response.data, data.phoneNumber);
      } catch (error) {
        apiError.handleError(error);
      }
    },
    [apiError, finishAuthenticatedSession, loginMutation]
  );

  const handleSubmit = form.handleSubmit(onSubmit);

  const handleVerify2fa = useCallback(async () => {
    if (!twoFaTempToken || otp.length !== 6) return;
    setTwoFaError(null);
    apiError.clearAlert();

    try {
      const response = await verify2faMutation.mutateAsync({
        data: {
          temp_token: twoFaTempToken,
          totp_code: otp,
        },
      });

      const { data: resData } = response;

      await mobileBridge.storeTokens({
        userUuid: resData.user_uuid ?? "",
        accessToken: resData.access_token,
        refreshToken: resData.refresh_token,
      });

      completeLogin({
        id: resData.user_uuid ?? "",
        phoneNumber: twoFaPhoneNumber ?? form.getValues("phoneNumber"),
        createdAt: Date.now(),
      });
      router.push(postAuthTarget());
    } catch (err) {
      // TWO_FACTOR_* are TOAST/401; on this (auth) route the global toaster skips
      // 401s, so render the message inline at the OTP input instead.
      const displayType = resolveDisplayType(getApiErrorDetail(err));
      if (displayType === "VALIDATION") {
        setTwoFaError(
          getApiErrorMessage(
            err,
            "fa",
            "کد تایید معتبر نیست. دوباره تلاش کنید."
          )
        );
      }
    }
  }, [
    twoFaTempToken,
    otp,
    verify2faMutation,
    completeLogin,
    twoFaPhoneNumber,
    form,
    router,
    apiError,
    postAuthTarget,
  ]);

  const handleBackFrom2fa = useCallback(() => {
    setStep("signin");
    setTwoFaTempToken(null);
    setOtp("");
    setTwoFaError(null);
  }, []);

  // Check if form is valid
  const isFormValid =
    phoneNumber.length === 11 &&
    phoneNumber.startsWith("09") &&
    password.length >= 8 &&
    /[A-Z]/.test(password) &&
    /[a-z]/.test(password) &&
    /\d/.test(password) &&
    /[!@#$%?&*]/.test(password);
  const securityAlertMessage =
    securityAlertResponse?.data?.message ??
    "مطمئن شوید در آدرس example.com هستید.";

  if (step === "verify-2fa") {
    return (
      <div className="flex h-full flex-col space-y-6">
        <div className="flex items-center justify-between">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleBackFrom2fa}
            className="gap-1"
            data-attr="auth-signin-2fa-back-btn-return-to-credentials"
            id="auth-signin-2fa-back-btn-return-to-credentials"
          >
            <ChevronRight className="h-4 w-4 stroke-1" />
            بازگشت
          </Button>
        </div>

        <div className="space-y-2" dir="rtl">
          <h6 className="text-xl font-bold">ورود دو مرحله‌ای</h6>
          <p className="text-xs text-muted-foreground">
            حساب شما توسط ورود دو عاملی ایمن شده است. کد دو عاملی را از طریق
            Google Authenticator وارد کنید.
          </p>
        </div>

        <div>
          <p className="mb-2 text-sm font-medium text-foreground">
            کد ورود دو عاملی
          </p>
          <InputOTP
            maxLength={6}
            pattern={REGEXP_LOCALIZED_DIGITS}
            value={otp}
            onChange={(value) => {
              setOtp(digitsOnly(value).slice(0, 6));
              if (twoFaError) setTwoFaError(null);
            }}
            onComplete={handleVerify2fa}
            disabled={verify2faMutation.isPending}
            className="w-full"
            pushPasswordManagerStrategy="none"
            autoFocus={!isGuideOpen}
            name="otp"
            id="auth-signin-2fa-otp-input-enter-code"
          >
            <InputOTPGroup className="flex w-full flex-row-reverse">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <InputOTPSlot
                  key={i}
                  index={i}
                  className="h-12 w-full border first:rounded-l-md first:rounded-r-none last:rounded-l-none last:rounded-r-md"
                />
              ))}
            </InputOTPGroup>
          </InputOTP>
          {twoFaError && (
            <p className="mt-3 text-xs text-destructive">{twoFaError}</p>
          )}
        </div>

        <div className="fixed right-0 bottom-0 left-0 z-10 mb-0 p-4 lg:static lg:mb-[inherit] lg:p-0">
          <Button
            type="button"
            size="lg"
            className="h-12 w-full text-base font-semibold"
            disabled={otp.length !== 6 || verify2faMutation.isPending}
            onClick={handleVerify2fa}
            data-attr="auth-signin-2fa-submit-btn-verify-and-login"
            id="auth-signin-2fa-submit-btn-verify-and-login"
          >
            {verify2faMutation.isPending ? (
              <Spinner className="mr-2 h-4 w-4" />
            ) : (
              "تایید و ورود"
            )}
          </Button>
        </div>
        <div className="mt-auto flex flex-col gap-2">
          <p className="text-xs text-foreground">نیاز به پشتیبانی دارید؟</p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              className="flex flex-1 justify-between"
              asChild
            >
              <a
                href={`tel:${phoneNumberValue}`}
                data-attr="auth-signin-2fa-support-call-link-contact-support"
                id="auth-signin-2fa-support-call-link-contact-support"
              >
                <div className="flex min-w-max items-center gap-2">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">تماس</span>
                </div>
                <span className="text-xs text-muted-foreground">
                  {phoneNumberValue}
                </span>
              </a>
            </Button>

            <Button
              onClick={openGoftino}
              variant="outline"
              className="flex-1"
              data-attr="auth-signin-2fa-support-chat-btn-open-live-chat"
              id="auth-signin-2fa-support-chat-btn-open-live-chat"
            >
              <MessageCircleMore className="h-4 w-4 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">
                گفتگوی آنلاین
              </span>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col space-y-6">
      <div className="flex items-center justify-between">
        <h6 className="text-xl font-bold">ورود</h6>
        <Button
          variant="secondary"
          className="bg-orange-500/10 text-orange-500 hover:text-orange-500"
          size="sm"
          onClick={() => router.push("/signup")}
          data-attr="auth-signin-signup-btn-go-to-signup"
          id="auth-signin-signup-btn-go-to-signup"
        >
          ثبت نام
        </Button>
      </div>

      <FormErrorAlert
        alert={
          apiError.alert ??
          (credentialAlert
            ? { title: "خطای ورود!", message: credentialAlert }
            : null)
        }
      />

      <Form {...form}>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Phone Number Input */}
          <FormField
            control={form.control}
            name="phoneNumber"
            render={({ field }) => (
              <FormItem>
                <FormLabel htmlFor="auth-signin-phone-input-enter-phone">
                  شماره موبایل
                </FormLabel>
                <FormControl id="auth-signin-phone-input-enter-phone">
                  <Input
                    {...field}
                    ref={phoneInputRef}
                    type="tel"
                    autoComplete="tel"
                    inputMode="numeric"
                    placeholder="09xxxxxxxx"
                    className=""
                    dir="rtl"
                    maxLength={11}
                    onChange={(e) => handlePhoneChange(e, field.onChange)}
                    data-attr="auth-signin-phone-input-enter-phone"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Password Input */}
          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel htmlFor="auth-signin-password-input-enter-password">
                  رمز عبور
                </FormLabel>
                {/* No `id` here: FormControl slots its props onto the wrapper
                    div below, not the input. The id goes on PasswordInput so
                    PostHog (and the label) address the real field. */}
                <FormControl>
                  <div className="relative">
                    <PasswordInput
                      {...field}
                      showPassword={showPassword}
                      placeholder="رمز عبور خود را اینجا وارد کنید."
                      className={cn("h-10")}
                      style={
                        !showPassword && password
                          ? {
                              fontFamily: "monospace",
                              letterSpacing: "0.1em",
                            }
                          : undefined
                      }
                      checkEnglishKeyboard
                      locale="fa"
                      id="auth-signin-password-input-enter-password"
                      data-attr="auth-signin-password-input-enter-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute end-3 top-2 text-xs text-primary hover:underline"
                      aria-label={
                        showPassword ? "مخفی کردن رمز عبور" : "نمایش رمز عبور"
                      }
                      data-attr="auth-signin-password-visibility-btn-toggle-password"
                      id="auth-signin-password-visibility-btn-toggle-password"
                    >
                      {showPassword ? (
                        <EyeOff strokeWidth={1} className="h-6 w-6" />
                      ) : (
                        <Eye strokeWidth={1} className="h-6 w-6" />
                      )}
                    </button>
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Submit Button */}
          <div className="fixed right-0 bottom-0 left-0 z-10 mb-0 bg-background p-4 lg:static lg:mb-[inherit] lg:p-0">
            <BiometricLoginButton
              onLoginResponse={(resData) => {
                setCredentialAlert(null);
                void finishAuthenticatedSession(resData, "");
              }}
              onError={(message) => {
                apiError.clearAlert();
                setCredentialAlert(message);
              }}
            />
            <Button
              type="submit"
              size="lg"
              className="h-12 w-full text-base font-semibold"
              disabled={!isFormValid || loginMutation.isPending}
              data-attr="auth-signin-submit-btn-login"
              id="auth-signin-submit-btn-login"
            >
              {loginMutation.isPending ? (
                <Spinner className="mr-2 h-4 w-4" />
              ) : (
                "ورود"
              )}
            </Button>
            <PasskeyLoginButton
              onNoHintContinue={focusPhoneInput}
              onLoginResponse={handlePasskeyLogin}
              onError={handlePasskeyError}
            />
          </div>
          {/* Sign Up Link */}
          <div className="text-center text-xs">
            <span className="text-muted-foreground">
              رمز عبور خود را فراموش کرده‌اید؟
            </span>
            <Button
              variant="link"
              size="sm"
              onClick={() => router.push("/forgot-password")}
              className="font-medium text-orange-500 hover:underline"
              type="button"
              data-attr="auth-signin-forgot-password-btn-recover-password"
              id="auth-signin-forgot-password-btn-recover-password"
            >
              بازیابی رمز عبور
            </Button>
          </div>
        </form>
      </Form>
      {showSecurityAlert && (
        <Alert
          variant="info"
          dir="rtl"
          className="mt-auto flex items-center gap-2"
        >
          <Info className="h-4 w-4" />
          <AlertDescription>{securityAlertMessage}</AlertDescription>
        </Alert>
      )}
    </div>
  );
}
