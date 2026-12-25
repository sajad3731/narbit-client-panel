"use client";

/**
 * Phone Input Component
 * Input field for phone number with country code selector
 *
 * Features:
 * - Country code dropdown (currently only Iran +98)
 * - Phone number validation
 * - RTL support
 * - Accessible design with proper labels
 */

import React, { useState, useCallback } from "react";
import { Input, Button, Spinner } from "@narbit/uikit";
import { digitsOnly } from "@narbit/utils";
import { useAuthStore } from "@/lib/auth";
import { ChevronDown, Phone } from "lucide-react";

/**
 * Country code option
 */
interface CountryOption {
  code: string;
  name: string;
  flag: string;
  pattern: string;
  placeholder: string;
}

/**
 * Supported countries
 */
const COUNTRIES: CountryOption[] = [
  {
    code: "+98",
    name: "Iran",
    flag: "🇮🇷",
    pattern: "^9\\d{9}$",
    placeholder: "912 345 6789",
  },
];

interface PhoneInputProps {
  onSubmit: (phoneNumber: string, countryCode: string) => Promise<void>;
  isLoading?: boolean;
  disabled?: boolean;
}

export function PhoneInput({
  onSubmit,
  isLoading = false,
  disabled = false,
}: PhoneInputProps) {
  const {
    phoneNumber,
    countryCode,
    error,
    setPhoneNumber,
    setCountryCode,
    setError,
  } = useAuthStore();
  const [localPhone, setLocalPhone] = useState(phoneNumber);
  const [prevPhoneNumber, setPrevPhoneNumber] = useState(phoneNumber);
  if (phoneNumber !== prevPhoneNumber) {
    setPrevPhoneNumber(phoneNumber);
    setLocalPhone(phoneNumber);
  }
  const [selectedCountry] = useState<CountryOption>(
    COUNTRIES.find((c) => c.code === countryCode) ?? COUNTRIES[0]
  );

  /**
   * Format phone number as user types
   * Removes non-numeric characters and formats for display
   */
  const formatPhone = useCallback((value: string): string => {
    const digits = digitsOnly(value);

    // Limit to 10 digits for Iranian numbers
    const limited = digits.slice(0, 10);

    // Format with spaces: XXX XXX XXXX
    if (limited.length <= 3) return limited;
    if (limited.length <= 6)
      return `${limited.slice(0, 3)} ${limited.slice(3)}`;
    return `${limited.slice(0, 3)} ${limited.slice(3, 6)} ${limited.slice(6)}`;
  }, []);

  /**
   * Handle phone number change
   */
  const handlePhoneChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;
      const formatted = formatPhone(value);
      setLocalPhone(formatted);
      setError(null);
    },
    [formatPhone, setError]
  );

  /**
   * Validate phone number
   */
  const validatePhone = useCallback((): boolean => {
    const digits = digitsOnly(localPhone);
    const pattern = new RegExp(selectedCountry.pattern);

    if (!digits) {
      setError("Please enter your phone number");
      return false;
    }

    if (!pattern.test(digits)) {
      setError("Please enter a valid phone number");
      return false;
    }

    return true;
  }, [localPhone, selectedCountry.pattern, setError]);

  /**
   * Handle form submission
   */
  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();

      if (!validatePhone()) return;

      // Store the phone number (digits only)
      const digits = digitsOnly(localPhone);
      setPhoneNumber(digits);
      setCountryCode(selectedCountry.code);

      await onSubmit(digits, selectedCountry.code);
    },
    [
      localPhone,
      selectedCountry.code,
      validatePhone,
      setPhoneNumber,
      setCountryCode,
      onSubmit,
    ]
  );

  return (
    <form onSubmit={handleSubmit} className="w-full space-y-6">
      {/* Phone Input Group */}
      <div className="space-y-2">
        <label
          htmlFor="phone"
          className="block text-sm font-medium text-foreground"
        >
          Phone Number
        </label>

        <div className="flex gap-2">
          {/* Country Code Selector */}
          <button
            type="button"
            className="flex h-12 min-w-[100px] items-center gap-2 rounded-lg border border-input bg-background px-3 text-foreground transition-colors hover:bg-accent"
            disabled={disabled || isLoading}
          >
            <span className="text-xl">{selectedCountry.flag}</span>
            <span className="text-sm font-medium">{selectedCountry.code}</span>
            <ChevronDown className="h-4 w-4 text-muted-foreground" />
          </button>

          {/* Phone Number Input */}
          <div className="relative flex-1">
            <Input
              id="phone"
              type="tel"
              inputMode="numeric"
              autoComplete="tel"
              placeholder={selectedCountry.placeholder}
              value={localPhone}
              onChange={handlePhoneChange}
              disabled={disabled || isLoading}
              className="h-12 ps-11 text-lg tracking-wider"
              aria-invalid={!!error}
              aria-describedby={error ? "phone-error" : undefined}
            />
            <Phone className="absolute start-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <p
            id="phone-error"
            className="mt-1 animate-in text-sm text-destructive fade-in-0 slide-in-from-top-1"
          >
            {error}
          </p>
        )}
      </div>

      {/* Submit Button */}
      <Button
        type="submit"
        size="lg"
        className="h-12 w-full text-base font-semibold"
        disabled={disabled || isLoading || !localPhone}
      >
        {isLoading ? (
          <>
            <Spinner className="mr-2 h-4 w-4" />
            Sending Code...
          </>
        ) : (
          "Continue"
        )}
      </Button>

      {/* Terms Notice */}
      <p className="text-center text-xs text-muted-foreground">
        By continuing, you agree to our{" "}
        <a href="/terms" className="underline hover:text-foreground">
          Terms of Service
        </a>{" "}
        and{" "}
        <a href="/privacy" className="underline hover:text-foreground">
          Privacy Policy
        </a>
      </p>
    </form>
  );
}
