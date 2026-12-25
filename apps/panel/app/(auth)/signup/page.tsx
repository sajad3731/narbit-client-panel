"use client";

/**
 * Sign Up Page
 * Flow: form (send-totp) → OTP (register) → TOTP (create-totp → verify-totp).
 * APIs: POST send-totp, POST register, POST create-totp, POST verify-totp.
 */

import React, { useState, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@narbit/uikit";
import { ChevronRight } from "lucide-react";
import { SignupForm, SignupOtpInput } from "@/components/auth";
import {
  clearSignupOtpData,
  getSignupOtpData,
} from "@/lib/auth/signup-otp-storage";

export default function SignupPage() {
  const router = useRouter();

  const [step, setStep] = useState<"form" | "otp" | "totp">(() =>
    getSignupOtpData() ? "otp" : "form"
  );

  useEffect(() => {
    router.prefetch("/signin");
    router.prefetch("/verification/level1/onboarding");
  }, [router]);

  const handleSignupSuccess = useCallback(() => {
    setStep("otp");
  }, []);

  const handleOtpBack = useCallback(() => {
    clearSignupOtpData();
    setStep("form");
  }, []);

  return (
    <div className="flex h-full flex-col space-y-6">
      <div className="flex items-center justify-between">
        {step === "form" ? (
          <>
            <div className="flex flex-col">
              <h6 className="text-xl font-bold">ثبت نام</h6>
              <p className="text-xs text-muted-foreground">
                به ناربیت خوش آمدید!
              </p>
            </div>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => router.push("/signin")}
              className="w-16 bg-orange-500/10 text-orange-500 hover:text-orange-500"
              data-attr="auth-signup-signin-btn-go-to-signin"
              id="auth-signup-signin-btn-go-to-signin"
            >
              ورود
            </Button>
          </>
        ) : (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              if (step === "totp") {
                setStep("otp");
              } else {
                handleOtpBack();
              }
            }}
            className="gap-1"
            data-attr="auth-signup-back-btn-return-to-previous-step"
            id="auth-signup-back-btn-return-to-previous-step"
          >
            <ChevronRight className="h-4 w-4 stroke-1" />
            {"بازگشت"}
          </Button>
        )}
      </div>

      {step === "form" && <SignupForm onSuccess={handleSignupSuccess} />}

      {step === "otp" && <SignupOtpInput onBack={handleOtpBack} />}
    </div>
  );
}
