"use client";

import React, { useState, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Input,
  Button,
  Label,
  Spinner,
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
  Textarea,
  Progress,
} from "@narbit/uikit";
import { ChevronRight, ChevronDown, Loader } from "lucide-react";
import {
  useApiRouterTypeKYCInqueryPostalCode,
  useApiRouterTypeKYCKycAddressInfo,
  getApiErrorMessage,
} from "@narbit/data";
import { digitsOnly, isValidIranianPostalCode } from "@narbit/utils";
import { useAuthStore } from "@/lib/auth/auth-store";
import { getStoredUserUuid } from "@/lib/auth/mobile-bridge";
import { useInvalidateProfileUser } from "@/components/profile";
import {
  useVerificationStepGate,
  VerificationStepLoading,
} from "@/components/verification/use-verification-step-gate";
import { nextRouteAfterPostal, type Level2MethodType } from "../_lib/routes";

interface VerificationLevel2PostalPageProps {
  methodType: Level2MethodType;
}

export default function VerificationLevel2PostalStep({
  methodType,
}: VerificationLevel2PostalPageProps) {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const inqueryPostalCodeMutation = useApiRouterTypeKYCInqueryPostalCode();
  const addressInfoMutation = useApiRouterTypeKYCKycAddressInfo();
  const invalidateProfileUser = useInvalidateProfileUser();
  const { showLoading, kycInfo } = useVerificationStepGate((info) => {
    if (!info?.address) return null;
    return nextRouteAfterPostal(methodType, info.national_card_serial_number);
  });

  const [postalCode, setPostalCode] = useState("");
  const [addressFromApi, setAddressFromApi] = useState<string | null>(null);
  const [homePhone, setHomePhone] = useState("");
  const [addressExtra, setAddressExtra] = useState("");
  const [extraOpen, setExtraOpen] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [postalCodeApiError, setPostalCodeApiError] = useState<string | null>(
    null
  );

  const userUuid = user?.id ?? getStoredUserUuid();
  const addressLoading = inqueryPostalCodeMutation.isPending;
  const isSubmitting = addressInfoMutation.isPending;
  const address = addressFromApi;
  const isPostalCodeValid =
    postalCode.length === 10 && isValidIranianPostalCode(postalCode);
  const showPostalCodeError =
    postalCode.length === 10 && !isValidIranianPostalCode(postalCode);
  const shouldFetchAddress = isPostalCodeValid && Boolean(userUuid);
  const [prevShouldFetchAddress, setPrevShouldFetchAddress] =
    useState(shouldFetchAddress);
  if (!shouldFetchAddress && prevShouldFetchAddress) {
    setPrevShouldFetchAddress(false);
    setAddressFromApi(null);
    setPostalCodeApiError(null);
  } else if (shouldFetchAddress !== prevShouldFetchAddress) {
    setPrevShouldFetchAddress(shouldFetchAddress);
  }

  // Fetch address when postal code is valid (10 digits and passes validation)
  useEffect(() => {
    if (!shouldFetchAddress) return;
    let cancelled = false;
    inqueryPostalCodeMutation
      .mutateAsync({ userUuid: userUuid!, data: { postal_code: postalCode } })
      .then((res) => {
        if (!cancelled) {
          setAddressFromApi(res.data.address);
          setPostalCodeApiError(null);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setAddressFromApi(null);
          // KYC inquery_postal_code returns Jibit-mapped ALERT + dynamic codes
          // (docs/API_ERRORS.md §8); shown inline at the postal-code field.
          setPostalCodeApiError(
            getApiErrorMessage(err, "fa", "خطایی رخ داد. دوباره تلاش کنید.")
          );
        }
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only refetch when postalCode or userUuid changes
  }, [postalCode, userUuid, shouldFetchAddress]);

  const handleBack = useCallback(() => {
    router.back();
  }, [router]);

  const nationalCardSerial = kycInfo?.national_card_serial_number;

  const handleNext = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setSubmitError(null);
      if (!isPostalCodeValid || !address) return;
      if (!userUuid) {
        setSubmitError("لطفاً ابتدا وارد شوید.");
        return;
      }
      try {
        await addressInfoMutation.mutateAsync({
          userUuid,
          data: {
            postal_code: postalCode,
            address,
            extra_address: addressExtra.trim() || null,
            landline_number: homePhone.trim() || null,
          },
        });
        await invalidateProfileUser();
        router.push(nextRouteAfterPostal(methodType, nationalCardSerial));
      } catch (err) {
        setSubmitError(
          getApiErrorMessage(err, "fa", "خطایی رخ داد. دوباره تلاش کنید.")
        );
      }
    },
    [
      isPostalCodeValid,
      postalCode,
      address,
      addressExtra,
      homePhone,
      userUuid,
      router,
      addressInfoMutation,
      invalidateProfileUser,
      methodType,
      nationalCardSerial,
    ]
  );

  if (showLoading) {
    return <VerificationStepLoading />;
  }

  return (
    <div className="flex h-full flex-col gap-6" dir="rtl">
      <div className="flex items-center justify-between">
        <Button
          variant="ghost"
          size="sm"
          onClick={handleBack}
          className="gap-1"
          data-attr="kyc-level2-postal-back-btn-go-back"
          id="kyc-level2-postal-back-btn-go-back"
        >
          <ChevronRight className="h-4 w-4 stroke-1" />
          بازگشت
        </Button>
      </div>

      <div>
        <div className="flex items-center justify-between gap-2">
          <h1 className="text-xl font-bold text-foreground">اطلاعات پستی</h1>
          <p className="text-base font-bold text-muted-foreground">1/3</p>
        </div>
        <Progress value={25} className="mt-2 h-2 rtl:rotate-180" />
      </div>

      <form onSubmit={handleNext} className="flex h-full flex-col gap-4">
        <div className="rounded-md bg-muted p-4">
          <Label
            htmlFor="kyc-level2-postal-code-input-enter-postal-code"
            className="pb-2 text-sm font-medium text-foreground"
          >
            کد پستی
          </Label>
          <div className="relative mt-1">
            <Input
              id="kyc-level2-postal-code-input-enter-postal-code"
              data-attr="kyc-level2-postal-code-input-enter-postal-code"
              type="text"
              inputMode="numeric"
              placeholder={"۱۲۳۴۵۶۷۸۹۰"}
              value={postalCode}
              onChange={(e) =>
                setPostalCode(digitsOnly(e.target.value).slice(0, 10))
              }
              className={`mt-1 bg-muted ${showPostalCodeError || postalCodeApiError ? "border-destructive" : ""}`}
              maxLength={10}
              aria-invalid={
                showPostalCodeError || !!postalCodeApiError ? true : undefined
              }
            />
            {addressLoading && (
              <Loader className="absolute top-3 left-2 h-4 w-4 animate-spin text-muted-foreground" />
            )}
          </div>
          {showPostalCodeError && (
            <p className="mt-2 text-xs text-destructive">
              کد پستی وارد شده معتبر نیست.
            </p>
          )}
          {postalCodeApiError && (
            <p className="mt-2 text-xs text-destructive" role="alert">
              {postalCodeApiError}
            </p>
          )}
          {!showPostalCodeError &&
            !postalCodeApiError &&
            !address &&
            (addressLoading ? (
              <p className="mt-2 text-xs text-muted-foreground">
                در حال جستجو...
              </p>
            ) : (
              <p className="mt-2 text-xs text-muted-foreground">
                کد پستی ۱۰ رقمی خود را وارد کنید.
              </p>
            ))}
          {address && !addressLoading && (
            <p className="mt-2 text-xs text-muted-foreground">
              آدرس: {address}
            </p>
          )}
          {address && !addressLoading && (
            <Collapsible open={extraOpen} onOpenChange={setExtraOpen}>
              <CollapsibleTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  className="mt-8 h-4 w-full justify-between bg-muted px-0 py-0 text-xs text-muted-foreground"
                  data-attr="kyc-level2-postal-address-extra-btn-toggle-address-details"
                  id="kyc-level2-postal-address-extra-btn-toggle-address-details"
                >
                  توضیحات تکمیلی آدرس
                  {extraOpen ? (
                    <ChevronDown className="h-4 w-4 stroke-1" />
                  ) : (
                    <ChevronRight className="h-4 w-4 rotate-180 stroke-1" />
                  )}
                </Button>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <div>
                  <Label className="sr-only text-sm font-medium text-foreground">
                    توضیحات تکمیلی آدرس
                  </Label>
                  <Textarea
                    placeholder={"توضیحات را اینجا وارد کنید..."}
                    value={addressExtra}
                    onChange={(e) => setAddressExtra(e.target.value)}
                    className="mt-1 min-h-[80px] bg-muted"
                    dir="rtl"
                    id="kyc-level2-postal-address-extra-textarea-enter-address-details"
                    data-attr="kyc-level2-postal-address-extra-textarea-enter-address-details"
                  />
                </div>
              </CollapsibleContent>
            </Collapsible>
          )}
        </div>

        <div>
          <Label
            htmlFor="kyc-level2-postal-home-phone-input-enter-landline"
            className="text-sm font-medium text-foreground"
          >
            شماره تلفن ثابت (اختیاری)
          </Label>
          <Input
            id="kyc-level2-postal-home-phone-input-enter-landline"
            data-attr="kyc-level2-postal-home-phone-input-enter-landline"
            type="tel"
            inputMode="tel"
            placeholder={"۰۲۱۴۵۶۷۸۹۰۱"}
            value={homePhone}
            onChange={(e) =>
              setHomePhone(digitsOnly(e.target.value).slice(0, 11))
            }
            className="mt-1 h-10"
            dir="rtl"
          />
        </div>

        {submitError && (
          <div className="text-sm text-destructive" role="alert">
            {submitError}
          </div>
        )}

        <Button
          type="submit"
          size="lg"
          className="mt-auto h-12 w-full"
          disabled={
            !isPostalCodeValid || !address || addressLoading || isSubmitting
          }
          data-attr="kyc-level2-postal-submit-btn-submit-postal-info"
          id="kyc-level2-postal-submit-btn-submit-postal-info"
        >
          {isSubmitting ? <Spinner className="h-4 w-4" /> : "مرحله بعد"}
        </Button>
      </form>
    </div>
  );
}
