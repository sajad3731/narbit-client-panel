"use client";

/**
 * OTP Input Component
 * 6-digit OTP verification input with auto-submit
 *
 * Features:
 * - 6 individual digit inputs
 * - Auto-focus next input on entry
 * - Backspace to previous input
 * - Paste support
 * - Auto-submit when complete
 * - Countdown timer for resend
 */

import React, { useState, useCallback, useEffect, useRef } from "react";
import {
  Button,
  Spinner,
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@narbit/uikit";
import { digitsOnly, REGEXP_LOCALIZED_DIGITS } from "@narbit/utils";
import { useAuthStore } from "@/lib/auth";
import { useIosInstallGuide } from "@/lib/pwa";
import { ArrowLeft, RefreshCw } from "lucide-react";

interface OtpInputProps {
  onSubmit: (otp: string) => Promise<void>;
  onResend: () => Promise<void>;
  onBack: () => void;
  isLoading?: boolean;
  disabled?: boolean;
}

export function OtpInput({
  onSubmit,
  onResend,
  onBack,
  isLoading = false,
  disabled = false,
}: OtpInputProps) {
  const {
    phoneNumber,
    countryCode,
    error,
    otpState,
    resendCountdown,
    expiryCountdown,
    setError,
  } = useAuthStore();

  // Nothing may raise the keyboard behind the iOS add-to-home-screen guide.
  const isGuideOpen = useIosInstallGuide();
  const [otp, setOtp] = useState("");
  const [isResending, setIsResending] = useState(false);
  const hasSubmittedRef = useRef(false);

  /**
   * Format countdown time as MM:SS
   */
  const formatTime = useCallback((seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  }, []);

  /**
   * Format phone number for display
   */
  const formattedPhone = `${countryCode} ${phoneNumber.slice(0, 3)} *** ${phoneNumber.slice(-4)}`;

  /**
   * Handle OTP change
   */
  const handleOtpChange = useCallback(
    (value: string) => {
      setOtp(digitsOnly(value).slice(0, 6));
      setError(null);
      hasSubmittedRef.current = false;
    },
    [setError]
  );

  /**
   * Auto-submit when OTP is complete
   */
  useEffect(() => {
    if (
      otp.length === 6 &&
      !hasSubmittedRef.current &&
      !isLoading &&
      !disabled
    ) {
      hasSubmittedRef.current = true;
      void onSubmit(otp);
    }
  }, [otp, isLoading, disabled, onSubmit]);

  /**
   * Handle resend OTP
   */
  const handleResend = useCallback(async () => {
    if (resendCountdown > 0 || isResending) return;

    setIsResending(true);
    setOtp("");
    hasSubmittedRef.current = false;

    try {
      await onResend();
    } finally {
      setIsResending(false);
    }
  }, [resendCountdown, isResending, onResend]);

  /**
   * Handle manual submit
   */
  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();

      if (otp.length !== 6) {
        setError("Please enter the complete 6-digit code");
        return;
      }

      if (!hasSubmittedRef.current) {
        hasSubmittedRef.current = true;
        void onSubmit(otp);
      }
    },
    [otp, onSubmit, setError]
  );

  const isExpired = otpState === "expired" || expiryCountdown === 0;

  return (
    <form onSubmit={handleSubmit} className="w-full space-y-6">
      {/* Back Button */}
      <button
        type="button"
        onClick={onBack}
        className="flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
        disabled={isLoading}
      >
        <ArrowLeft className="h-4 w-4" />
        Change Phone Number
      </button>

      {/* Header */}
      <div className="space-y-2 text-center">
        <h2 className="text-xl font-semibold text-foreground">
          Enter Verification Code
        </h2>
        <p className="text-sm text-muted-foreground">
          We sent a 6-digit code to{" "}
          <span className="font-medium text-foreground">{formattedPhone}</span>
        </p>
      </div>

      {/* OTP Input */}
      <div className="flex justify-center">
        <InputOTP
          maxLength={6}
          pattern={REGEXP_LOCALIZED_DIGITS}
          value={otp}
          onChange={handleOtpChange}
          disabled={disabled || isLoading || isExpired}
          autoFocus={!isGuideOpen}
          pushPasswordManagerStrategy="none"
          name="otp"
        >
          <InputOTPGroup className="gap-2">
            {[0, 1, 2, 3, 4, 5].map((index) => (
              <InputOTPSlot
                key={index}
                index={index}
                className="h-14 w-12 rounded-lg border-2 text-2xl"
              />
            ))}
          </InputOTPGroup>
        </InputOTP>
      </div>

      {/* Error Message */}
      {error && (
        <p className="animate-in text-center text-sm text-destructive fade-in-0 slide-in-from-top-1">
          {error}
        </p>
      )}

      {/* Expiry Warning */}
      {!isExpired && expiryCountdown <= 30 && expiryCountdown > 0 && (
        <p className="text-warning animate-pulse text-center text-sm">
          Code expires in {formatTime(expiryCountdown)}
        </p>
      )}

      {/* Expired Message */}
      {isExpired && (
        <p className="text-center text-sm text-destructive">
          Code has expired. Please request a new one.
        </p>
      )}

      {/* Loading State */}
      {isLoading && (
        <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <Spinner className="h-4 w-4" />
          Verifying...
        </div>
      )}

      {/* Resend Section */}
      <div className="flex flex-col items-center gap-3 pt-4">
        {resendCountdown > 0 ? (
          <p className="text-sm text-muted-foreground">
            Resend code in{" "}
            <span className="font-medium">{formatTime(resendCountdown)}</span>
          </p>
        ) : (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleResend}
            disabled={isLoading || isResending}
            className="gap-2"
          >
            {isResending ? (
              <>
                <Spinner className="h-4 w-4" />
                Sending...
              </>
            ) : (
              <>
                <RefreshCw className="h-4 w-4" />
                Resend Code
              </>
            )}
          </Button>
        )}
      </div>

      {/* Submit Button (for manual submit) */}
      <Button
        type="submit"
        size="lg"
        className="h-12 w-full text-base font-semibold"
        disabled={disabled || isLoading || otp.length !== 6 || isExpired}
      >
        {isLoading ? (
          <>
            <Spinner className="mr-2 h-4 w-4" />
            Verifying...
          </>
        ) : (
          "Verify"
        )}
      </Button>
    </form>
  );
}
