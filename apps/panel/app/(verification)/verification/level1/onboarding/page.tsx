"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@narbit/uikit";
import { CircleCheck, X } from "lucide-react";
import { ThemedImage } from "@/app/_components/themed-image";
import { useApiRouterTypeFIATGetKycLimitationConfigsPublic } from "@narbit/data";
import { useVerificationLeave } from "@/components/verification/verification-leave-guard";
import { OnboardingWithdrawBenefit } from "../../_lib/onboarding-withdraw-benefit";

export default function VerificationLevel1OnboardingPage() {
  const router = useRouter();
  const { requestLeave } = useVerificationLeave();

  const handleBack = () => {
    requestLeave();
  };

  const handleStart = () => {
    router.push("/verification/level1/info");
  };

  const { data: KycLimitation, isLoading: isKycLimitationLoading } =
    useApiRouterTypeFIATGetKycLimitationConfigsPublic();

  const KycLimitationLevel1 = KycLimitation?.data["ONE"];

  return (
    <div className="flex h-full flex-col md:h-[600px]" dir="rtl">
      <Button
        variant="ghost"
        size="sm"
        className="mb-6 max-w-max"
        onClick={handleBack}
        data-attr="kyc-level1-onboarding-cancel-btn-cancel-verification"
        id="kyc-level1-onboarding-cancel-btn-cancel-verification"
      >
        <X className="h-4 w-4" />
        لغو فرایند
      </Button>
      <h6 className="mt-1 mb-4 text-xl font-bold text-foreground">
        با احراز هویت سطح 1
      </h6>
      <div className="mb-6 flex flex-col gap-4">
        <div className="flex items-center gap-2">
          <CircleCheck className="h-5 w-5 fill-green-500 text-background" />
          <p className="flex gap-1 text-xs text-foreground">
            به صورت
            <span className="font-bold">نامحدود</span>
            واریز کنید!
          </p>
        </div>

        <OnboardingWithdrawBenefit
          rail="fiat"
          isLoading={isKycLimitationLoading}
          irrAmount={KycLimitationLevel1?.fiat_maximum_withdraw_amount_24h_irr}
        />

        <OnboardingWithdrawBenefit
          rail="crypto"
          isLoading={isKycLimitationLoading}
          irrAmount={
            KycLimitationLevel1?.crypto_maximum_withdraw_amount_24h_irr
          }
        />
      </div>

      <Button
        size="lg"
        className="z-10 mt-auto h-12 w-full"
        onClick={handleStart}
        data-attr="kyc-level1-onboarding-start-btn-start-verification"
        id="kyc-level1-onboarding-start-btn-start-verification"
      >
        شروع
      </Button>

      <ThemedImage
        src="/assets/images/verification/level1/onboarding-level1-low.webp"
        className="absolute bottom-0 left-0 z-0 w-full md:rounded-b-3xl"
        alt="onboarding"
        width={419}
        height={419}
      />
    </div>
  );
}
