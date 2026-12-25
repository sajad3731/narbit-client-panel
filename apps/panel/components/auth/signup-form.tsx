"use client";

/**
 * Sign Up Form Component
 * Handles user registration with phone, password, referral code.
 * Submits to POST /api/v1/auth/send-totp and saves nonce for OTP step.
 */

import React, { useState, useCallback, useEffect, useMemo } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Input,
  Button,
  Spinner,
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
  Popover,
  PopoverContent,
  PopoverAnchor,
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  PasswordInput,
  cn,
} from "@narbit/uikit";
import { ChevronDown, Eye, EyeOff, ClipboardPaste } from "lucide-react";
import {
  useApiRouterTypeAUTHENTICATIONSendRegisterTotp,
  useApiRouterTypeREFERRALValidateReferralCode,
  getApiRouterTypeREFERRALValidateReferralCodeQueryKey,
} from "@narbit/data";
import { PasswordStrengthChecker } from "./password-strength-checker";
import { saveSignupOtpData } from "@/lib/auth/signup-otp-storage";
import {
  normalizeIranianMobileInput,
  resolveOtpExpiryTimestamp,
  readUtmParams,
} from "@/lib/auth/flow-utils";

interface SignupFormProps {
  onSubmit?: (data: SignupFormData) => Promise<void>;
  onSuccess?: (data: SignupFormData) => void;
}

interface SignupFormData {
  phoneNumber: string;
  password: string;
  referralCode?: string;
}

const getPasswordErrorText = (password: string) => {
  if (password.length < 8) {
    return "رمز عبور باید حداقل شامل 8 کاراکتر باشد";
  } else if (!/[A-Z]/.test(password)) {
    return "رمز عبور باید حداقل حاوی یک حرف بزرگ انگلیسی باشد";
  } else if (!/[a-z]/.test(password)) {
    return "رمز عبور باید حداقل حاوی یک حرف کوچک انگلیسی باشد";
  } else if (!/\d/.test(password)) {
    return "رمز عبور باید شامل حداقل یک عدد باشد";
  } else if (!/[!@#$%?&*]/.test(password)) {
    return "رمز عبور باید حداقل شامل یک کاراکتر ویژه (!@#$%؟&*) باشد";
  }
};

export function SignupForm({ onSubmit, onSuccess }: SignupFormProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // UTM attribution params captured from the signup URL (sent on register).
  const utmParams = useMemo(
    () => readUtmParams(new URLSearchParams(searchParams.toString())),
    [searchParams]
  );

  const referralFromQuery = searchParams.get("referral") ?? "";

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [referralCodeOpen, setReferralCodeOpen] = useState(!!referralFromQuery);
  const [showPassword, setShowPassword] = useState(false);
  const [debouncedReferral, setDebouncedReferral] = useState(referralFromQuery);
  const [showRequirements, setShowRequirements] = useState(false);
  const sendTotpMutation = useApiRouterTypeAUTHENTICATIONSendRegisterTotp();

  // Password validation functions
  const passwordRequirements = [
    {
      id: 1,
      label: "حداقل 8 کاراکتر",
      check: (pwd: string) => pwd.length >= 8,
    },
    {
      id: 2,
      label: "حاوی حداقل یک عدد و حروف کوچک و بزرگ انگلیسی",
      check: (pwd: string) => {
        const hasNumber = /\d/.test(pwd);
        const hasUpper = /[A-Z]/.test(pwd);
        const hasLower = /[a-z]/.test(pwd);
        return hasNumber && hasUpper && hasLower;
      },
    },
    {
      id: 3,
      label: "حداقل یک کاراکتر ویژه (مثلا: !@#$%؟&*)",
      check: (pwd: string) => /[!@#$%?&*]/.test(pwd),
    },
  ];

  // Zod schema
  const signupSchema = z.object({
    phoneNumber: z
      .string()
      .min(1, "شماره موبایل اجباری است")
      .regex(/^09\d{9}$/, "شماره موبایل معتبر نیست"),
    password: z
      .string()
      .min(8, " ")
      .regex(/[A-Z]/, " ")
      .regex(/[a-z]/, " ")
      .regex(/\d/, " ")
      .regex(/[!@#$%?&*]/, " ")
      .refine(
        (val) => !/[آ-ی]/.test(val),
        "استفاده از حروف فارسی در رمز عبور مجاز نیست"
      ),
    // Referral validity is checked via API (non-blocking indicator only); never block submit.
    referralCode: z.string().optional(),
  });

  const form = useForm<SignupFormData>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      phoneNumber: "",
      password: "",
      referralCode: referralFromQuery,
    },
    mode: "onChange",
  });

  const password = useWatch({ control: form.control, name: "password" });
  const phoneNumber = useWatch({ control: form.control, name: "phoneNumber" });
  const referralCode =
    useWatch({ control: form.control, name: "referralCode" }) ?? "";

  // Keep the `referral` query param in sync with the input and debounce validation.
  useEffect(() => {
    const trimmed = referralCode.trim();

    const params = new URLSearchParams(searchParams.toString());
    if (trimmed) {
      params.set("referral", trimmed);
    } else {
      params.delete("referral");
    }
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, {
      scroll: false,
    });

    const handle = setTimeout(() => setDebouncedReferral(trimmed), 400);
    return () => clearTimeout(handle);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- sync URL and debounce only when the referral input changes
  }, [referralCode]);

  // Validate the referral code (non-blocking: only drives the validity indicator).
  const { data: referralValidation, isFetching: isValidatingReferral } =
    useApiRouterTypeREFERRALValidateReferralCode(
      { refer_code: debouncedReferral },
      {
        query: {
          queryKey: getApiRouterTypeREFERRALValidateReferralCodeQueryKey({
            refer_code: debouncedReferral,
          }),
          enabled: debouncedReferral.length > 0,
          retry: false,
          staleTime: 60_000,
        },
      }
    );

  const referralIsValid =
    debouncedReferral.length > 0 && !isValidatingReferral
      ? (referralValidation?.data.is_valid ?? false)
      : null;

  // Handle phone number input with Persian number conversion (same as signin)
  const handlePhoneChange = useCallback(
    (
      e: React.ChangeEvent<HTMLInputElement>,
      onChange: (value: string) => void
    ) => {
      onChange(normalizeIranianMobileInput(e.target.value));
    },
    []
  );

  // Handle paste for referral code
  const handlePasteReferralCode = useCallback(async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text && text.length >= 8) {
        form.setValue("referralCode", text.trim());
      }
    } catch {
      // Clipboard access denied or not available
    }
  }, [form]);

  // Handle form submission — POST /api/v1/auth/send-totp
  const handleSubmit = form.handleSubmit(async (data) => {
    setIsSubmitting(true);
    form.clearErrors("root");
    try {
      if (onSubmit) {
        await onSubmit(data);
        return;
      }

      const response = await sendTotpMutation.mutateAsync({
        data: {
          phone_number: data.phoneNumber,
        },
      });

      const { data: resData } = response;
      const expiredAt = resolveOtpExpiryTimestamp(resData.expires_in);

      if (
        saveSignupOtpData({
          phoneNumber: data.phoneNumber,
          nonceCode: resData.nonce_code,
          expiredAt,
          referralCode: data.referralCode,
          password: data.password,
          utm: utmParams,
        })
      ) {
        onSuccess?.(data);
      } else {
        form.setError("root", {
          type: "manual",
          message: "خطایی رخ داد. لطفا دوباره تلاش کنید.",
        });
      }
    } catch (error) {
      const err = error as Error & { data?: unknown };
      const detail = err.data as
        | {
            detail?: { message_en?: string; message_fa?: string };
          }
        | undefined;
      const message =
        detail?.detail?.message_fa ??
        detail?.detail?.message_en ??
        "خطایی رخ داد. لطفا دوباره تلاش کنید.";
      form.setError("root", { type: "manual", message });
    } finally {
      setIsSubmitting(false);
    }
  });

  // Check if form is valid
  const isFormValid =
    phoneNumber.length === 11 &&
    phoneNumber.startsWith("09") &&
    password.length >= 8 &&
    /[A-Z]/.test(password) &&
    /[a-z]/.test(password) &&
    /\d/.test(password) &&
    /[!@#$%?&*]/.test(password);

  return (
    <Form {...form}>
      <form onSubmit={handleSubmit} className="">
        {/* Phone Number Input */}
        <FormField
          control={form.control}
          name="phoneNumber"
          render={({ field }) => (
            <FormItem>
              <FormLabel htmlFor="auth-signup-phone-input-enter-phone">
                شماره موبایل
              </FormLabel>
              <FormControl id="auth-signup-phone-input-enter-phone">
                <Input
                  {...field}
                  type="tel"
                  inputMode="numeric"
                  placeholder="09xxxxxxxx"
                  className="h-10"
                  dir="rtl"
                  maxLength={11}
                  onChange={(e) => handlePhoneChange(e, field.onChange)}
                  data-attr="auth-signup-phone-input-enter-phone"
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
          render={({ field, fieldState }) => (
            <FormItem className="mt-6 h-[90px]">
              <FormLabel htmlFor="auth-signup-password-input-enter-password">
                رمز عبور
              </FormLabel>
              {/* No `id` here: FormControl slots its props onto the PopoverAnchor
                  wrapper below, not the input. The id goes on PasswordInput so
                  PostHog (and the label) address the real field. */}
              <FormControl>
                <Popover
                  open={showRequirements}
                  onOpenChange={setShowRequirements}
                >
                  <PopoverAnchor asChild>
                    <div className="relative">
                      <PasswordInput
                        {...field}
                        showPassword={showPassword}
                        placeholder="رمز عبور خود را اینجا وارد کنید."
                        className={cn(
                          "h-10",
                          fieldState.error &&
                            field.value &&
                            "border-destructive!"
                        )}
                        style={
                          !showPassword && password
                            ? {
                                fontFamily: "monospace",
                                letterSpacing: "0.1em",
                              }
                            : undefined
                        }
                        onChange={(e) => field.onChange(e.target.value)}
                        onFocus={() => setShowRequirements(true)}
                        onBlur={() => {
                          field.onBlur();
                          setShowRequirements(false);
                        }}
                        checkEnglishKeyboard
                        locale="fa"
                        id="auth-signup-password-input-enter-password"
                        data-attr="auth-signup-password-input-enter-password"
                      />
                      <button
                        type="button"
                        onMouseDown={(e) => e.preventDefault()} // keep input focused when toggling
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute end-3 top-2 text-xs text-primary hover:underline"
                        aria-label={
                          showPassword ? "مخفی کردن رمز عبور" : "نمایش رمز عبور"
                        }
                        data-attr="auth-signup-password-visibility-btn-toggle-password"
                        id="auth-signup-password-visibility-btn-toggle-password"
                      >
                        {showPassword ? (
                          <EyeOff strokeWidth={1} className="h-6 w-6" />
                        ) : (
                          <Eye strokeWidth={1} className="h-6 w-6" />
                        )}
                      </button>
                      {!showRequirements && fieldState.error && field.value && (
                        <div className="mt-2 text-xs text-destructive">
                          {getPasswordErrorText(password)}
                        </div>
                      )}
                    </div>
                  </PopoverAnchor>
                  <PopoverContent
                    side="top"
                    align="start"
                    onOpenAutoFocus={(e) => e.preventDefault()}
                    onCloseAutoFocus={(e) => e.preventDefault()}
                    className="w-full"
                  >
                    <PasswordStrengthChecker
                      password={password}
                      requirements={passwordRequirements}
                    />
                  </PopoverContent>
                </Popover>
              </FormControl>
              {!showRequirements && <FormMessage />}
            </FormItem>
          )}
        />

        {/* Referral Code Collapsible */}
        <Collapsible
          open={referralCodeOpen}
          onOpenChange={setReferralCodeOpen}
          className="mt-2"
        >
          <CollapsibleTrigger className="flex w-full items-center justify-between gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground">
            <span>کد معرف دارید؟ (اختیاری)</span>
            <ChevronDown
              className={cn(
                "h-4 w-4 transition-transform",
                referralCodeOpen && "rotate-180"
              )}
            />
          </CollapsibleTrigger>
          <CollapsibleContent className="mt-3">
            <FormField
              control={form.control}
              name="referralCode"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <div className="relative">
                      <Input
                        {...field}
                        type="text"
                        placeholder="کد معرف را وارد کنید"
                        className="h-12 pe-16"
                        maxLength={20}
                        id="auth-signup-referral-code-input-enter-referral-code"
                        data-attr="auth-signup-referral-code-input-enter-referral-code"
                      />
                      {referralIsValid !== null && (
                        <span
                          className={cn(
                            "absolute end-9 top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full",
                            referralIsValid ? "bg-green-500" : "bg-red-500"
                          )}
                          aria-label={
                            referralIsValid
                              ? "کد معرف معتبر است"
                              : "کد معرف نامعتبر است"
                          }
                        />
                      )}
                      <button
                        type="button"
                        onClick={handlePasteReferralCode}
                        className="absolute end-3 top-1/2 -translate-y-1/2 text-xs text-primary hover:underline"
                        data-attr="auth-signup-referral-code-paste-btn-paste-referral-code"
                        id="auth-signup-referral-code-paste-btn-paste-referral-code"
                      >
                        <ClipboardPaste className="absolute end-0 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                      </button>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CollapsibleContent>
        </Collapsible>

        {/* Submit Button */}
        <div className="fixed right-0 bottom-0 left-0 z-10 mt-6 mb-0 bg-background p-4 lg:static lg:mb-[inherit] lg:p-0">
          <Button
            type="submit"
            size="lg"
            className="h-12 w-full text-base font-semibold"
            disabled={!isFormValid || isSubmitting}
            data-attr="auth-signup-submit-btn-create-account"
            id="auth-signup-submit-btn-create-account"
          >
            {isSubmitting ? (
              <>
                <Spinner className="mr-2 h-4 w-4" />
                در حال پردازش...
              </>
            ) : (
              "ثبت نام"
            )}
          </Button>
        </div>

        {/* Terms text and link under button */}
        <div className="mt-6 text-center text-xs text-muted-foreground">
          ثبت نام شما به معنای پذیرش{" "}
          <a
            href={`${process.env.NEXT_PUBLIC_LANDING_URL}/terms-of-use`}
            className="font-medium text-primary hover:underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            قوانین و مقررات
          </a>{" "}
          است.
        </div>
      </form>
    </Form>
  );
}
