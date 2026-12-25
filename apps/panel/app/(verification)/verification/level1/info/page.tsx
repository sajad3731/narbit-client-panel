"use client";

import React, { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import {
  Input,
  Button,
  Label,
  Spinner,
  Calendar,
  Popover,
  PopoverContent,
  PopoverTrigger,
  PopoverAnchor,
  AlertDescription,
  AlertTitle,
  Alert,
} from "@narbit/uikit";
import { ChevronRight, CircleAlert, CalendarDays } from "lucide-react";
import moment from "jalali-moment";
import { digitsOnly, isValidIranianNationalCode } from "@narbit/utils";
import {
  useApiRouterTypeKYCFirstKyc,
  getApiRouterTypeUSERGetUserQueryKey,
  dispatchApiError,
} from "@narbit/data";
import { getGenericApiErrorMessage } from "@/lib/api/generic-message";
import { useAuthStore } from "@/lib/auth/auth-store";
import { getStoredUserUuid } from "@/lib/auth/mobile-bridge";

export default function VerificationLevel1InfoPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const firstKycMutation = useApiRouterTypeKYCFirstKyc();

  const [nationalCode, setNationalCode] = useState("");
  const [birthday, setBirthday] = useState<Date | undefined>(undefined);
  const [email, setEmail] = useState("");
  const [birthdayOpen, setBirthdayOpen] = useState(false);
  const [alertError, setAlertError] = useState<{
    title: string;
    description: string;
  } | null>(null);
  const isSubmitting = firstKycMutation.isPending;

  // Latest birth date that is still 18+; clamp calendar dropdowns to this range.
  const maxBirthDate = moment().subtract(18, "years").endOf("day").toDate();
  const minBirthDate = moment().subtract(100, "years").startOf("day").toDate();
  // Initial calendar view only — does not affect selectable age.
  const defaultBirthMonth = moment().subtract(19, "years").toDate();

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const isEmailValid = !email.trim() || emailRegex.test(email.trim());
  const showEmailError =
    email.trim().length > 0 && !emailRegex.test(email.trim());

  const isAtLeast18 = birthday
    ? moment().isSameOrAfter(moment(birthday).add(18, "years"), "day")
    : true;
  const showBirthdayAgeError = birthday && !isAtLeast18;

  const handleBack = useCallback(() => {
    router.push("/verification/level1/onboarding");
  }, [router]);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setAlertError(null);
      if (
        !nationalCode.trim() ||
        !birthday ||
        !isValidIranianNationalCode(nationalCode) ||
        !isAtLeast18 ||
        !isEmailValid
      )
        return;
      const userUuid = user?.id ?? getStoredUserUuid();
      if (!userUuid) {
        setAlertError({
          title: "خطا",
          description: "لطفاً ابتدا وارد شوید.",
        });
        return;
      }
      const birthDateStr = moment(birthday, "YYYY-MM-DD")
        .locale("fa")
        .format("jYYYY-jMM-jDD");
      try {
        const response = await firstKycMutation.mutateAsync({
          userUuid,
          data: {
            national_code: nationalCode.trim(),
            date_of_birth: birthDateStr,
            email: email.trim() || null,
          },
        });
        sessionStorage.setItem("kyc_level1_submitted", "1");
        await queryClient.invalidateQueries({
          queryKey: getApiRouterTypeUSERGetUserQueryKey(userUuid),
        });
        if (response.data.queued) {
          router.push("/verification/level1/result?status=pending");
        } else {
          router.push("/verification/level1/result?status=success");
        }
      } catch (err) {
        // Unified dispatch. KYC first_kyc can return MISMATCH_* (ALERT),
        // NATIONAL_CODE_ALREADY_EXISTS / INVALID_KYC_TYPE_BASIC (ACTION),
        // KYC_JIBIT_PROVIDER_ERROR (TOAST), and dynamic Jibit codes (ALERT) —
        // several undeclared in the OpenAPI `responses=` (docs/API_ERRORS.md §8, §12.2).
        // The title keys off the error `code`; the previous code compared against
        // `display_type` (always ALERT) and a corrupted `…_AND_BTMNHDATE` constant,
        // so neither branch ever matched.
        const kycTitle = (code?: string): string => {
          switch (code) {
            case "MISMATCH_NATIONAL_CODE":
              return "عدم تطابق کد ملی";
            case "MISMATCH_NATIONAL_CODE_AND_BIRTHDATE":
              return "عدم تطابق تاریخ تولد";
            default:
              return "خطا";
          }
        };
        dispatchApiError(err, "fa", getGenericApiErrorMessage(), {
          toast: () => {}, // surfaced globally by the QueryClient toaster
          alert: (description, detail) =>
            setAlertError({ title: kycTitle(detail.code), description }),
          validation: (description) =>
            setAlertError({ title: "خطا", description }),
          // TODO: handle action error — wire NATIONAL_CODE_ALREADY_EXISTS /
          // INVALID_KYC_TYPE_BASIC via the action registry when those flows land.
          action: (description, detail) =>
            setAlertError({ title: kycTitle(detail.code), description }),
          fallback: (description) =>
            setAlertError({ title: "خطا", description }),
        });
      }
    },
    [
      nationalCode,
      birthday,
      email,
      user?.id,
      router,
      firstKycMutation,
      isAtLeast18,
      isEmailValid,
      queryClient,
    ]
  );

  return (
    <div className="flex h-full flex-col gap-6" dir="rtl">
      {isSubmitting && (
        <div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 rounded-lg backdrop-blur-2xl"
          aria-live="polite"
          aria-busy="true"
        >
          <Spinner className="h-10 w-10 text-primary" />
          <div className="flex flex-col items-center gap-1 text-center">
            <p className="text-sm font-medium text-foreground">
              در حال پردازش...
            </p>
            <p className="text-xs text-muted-foreground">چند لحظه صبر کنید</p>
          </div>
        </div>
      )}
      <div className="flex items-center justify-between">
        <Button
          variant="ghost"
          size="sm"
          onClick={handleBack}
          className="gap-1"
          data-attr="kyc-level1-info-back-btn-go-back"
          id="kyc-level1-info-back-btn-go-back"
        >
          <ChevronRight className="h-4 w-4 stroke-1" />
          بازگشت
        </Button>
      </div>

      <div>
        <h1 className="text-xl font-bold text-foreground">احراز هویت</h1>
      </div>

      {alertError && (
        <Alert variant="destructive">
          <AlertTitle className="flex items-center gap-2">
            <CircleAlert className="h-4 w-4" />
            {alertError.title}
          </AlertTitle>
          <AlertDescription>{alertError.description}</AlertDescription>
        </Alert>
      )}

      <form onSubmit={handleSubmit} className="flex h-full flex-col gap-4">
        <div>
          <Label
            htmlFor="kyc-level1-info-national-code-input-enter-national-code"
            className="text-sm font-medium text-foreground"
          >
            کد ملی
          </Label>
          <Input
            id="kyc-level1-info-national-code-input-enter-national-code"
            data-attr="kyc-level1-info-national-code-input-enter-national-code"
            type="text"
            inputMode="numeric"
            placeholder="00123456789"
            value={nationalCode}
            onChange={(e) =>
              setNationalCode(digitsOnly(e.target.value).slice(0, 10))
            }
            className={`mt-1 h-10 ${nationalCode && !isValidIranianNationalCode(nationalCode) ? "border-destructive" : ""}`}
            maxLength={10}
            aria-invalid={
              nationalCode
                ? !isValidIranianNationalCode(nationalCode)
                : undefined
            }
          />
          {nationalCode && !isValidIranianNationalCode(nationalCode) ? (
            <div className="mt-1 text-xs text-destructive">
              کد ملی وارد شده معتبر نیست.
            </div>
          ) : (
            <div className="mt-1 text-xs text-muted-foreground">
              کد ملی باید متعلق به مالک شماره موبایل باشد.
            </div>
          )}
        </div>

        <div>
          <Label
            htmlFor="kyc-level1-info-birthday-btn-open-date-picker"
            className="text-sm font-medium text-foreground"
          >
            تاریخ تولد
          </Label>
          <Popover open={birthdayOpen} onOpenChange={setBirthdayOpen}>
            <PopoverTrigger asChild>
              <Button
                id="kyc-level1-info-birthday-btn-open-date-picker"
                data-attr="kyc-level1-info-birthday-btn-open-date-picker"
                type="button"
                variant="outline"
                className={`mt-1 h-10 w-full justify-start text-start font-normal ${birthday ? "text-foreground" : "text-muted-foreground"} ${showBirthdayAgeError ? "border-destructive" : ""}`}
                aria-invalid={showBirthdayAgeError ? true : undefined}
              >
                {birthday
                  ? moment(birthday, "YYYY-MM-DD")
                      .locale("fa")
                      .format("jYYYY/jMM/jDD")
                  : "انتخاب کنید"}
                <CalendarDays className="mr-auto h-6 w-6" />
              </Button>
            </PopoverTrigger>
            {/* Virtual anchor at viewport center so popover opens centered on page. */}
            <PopoverAnchor asChild>
              <span
                aria-hidden
                className="pointer-events-none fixed top-1/2 left-1/2 size-0"
              />
            </PopoverAnchor>
            <PopoverContent
              className="w-auto -translate-y-1/2 bg-background p-0"
              align="center"
              side="bottom"
              sideOffset={0}
              avoidCollisions={false}
            >
              <Calendar
                mode="single"
                captionLayout="dropdown"
                selected={birthday}
                defaultMonth={birthday ?? defaultBirthMonth}
                startMonth={minBirthDate}
                endMonth={maxBirthDate}
                disabled={{ after: maxBirthDate }}
                onSelect={(date) => {
                  setBirthday(date);
                  setBirthdayOpen(false);
                }}
                size="default"
                className="mb-6"
                initialFocus
              />
            </PopoverContent>
          </Popover>
          {showBirthdayAgeError && (
            <p className="mt-2 text-xs text-destructive" role="alert">
              سن باید ۱۸ سال یا بیشتر باشد.
            </p>
          )}
        </div>

        <div>
          <Label
            htmlFor="kyc-level1-info-email-input-enter-email"
            className="text-sm font-medium text-foreground"
          >
            ایمیل (اختیاری)
          </Label>
          <Input
            id="kyc-level1-info-email-input-enter-email"
            data-attr="kyc-level1-info-email-input-enter-email"
            type="email"
            placeholder="example@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={`mt-1 h-10 ${showEmailError ? "border-destructive" : ""}`}
            aria-invalid={showEmailError ? true : undefined}
          />
          {showEmailError && (
            <p className="mt-1 text-xs text-destructive" role="alert">
              فرمت ایمیل معتبر نیست.
            </p>
          )}
        </div>

        <Button
          type="submit"
          size="lg"
          className="mt-auto h-12 w-full"
          disabled={
            nationalCode.length !== 10 ||
            !birthday ||
            !isAtLeast18 ||
            !isEmailValid ||
            isSubmitting
          }
          data-attr="kyc-level1-info-submit-btn-submit-identity-info"
          id="kyc-level1-info-submit-btn-submit-identity-info"
        >
          {isSubmitting ? <Spinner className="h-4 w-4" /> : "ثبت و ادامه"}
        </Button>
      </form>
    </div>
  );
}
