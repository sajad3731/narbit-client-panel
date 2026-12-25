"use client";

import React, { useState } from "react";
import { Field, FieldError, FieldLabel, PasswordInput } from "@narbit/uikit";
import { Eye, EyeOff } from "lucide-react";
import { passkeyMessages as m } from "@/lib/passkey";

interface PasskeyPasswordFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error: string | null;
  disabled: boolean;
  /** `profile-security-passkey-<idPrefix>-…` for the input and its toggle. */
  idPrefix: string;
}

/** Account password with a show/hide toggle; the error renders under it. */
export function PasskeyPasswordField({
  label,
  value,
  onChange,
  error,
  disabled,
  idPrefix,
}: PasskeyPasswordFieldProps) {
  const [showPassword, setShowPassword] = useState(false);
  const inputId = `profile-security-passkey-${idPrefix}-input-enter-password`;
  const toggleId = `profile-security-passkey-${idPrefix}-btn-toggle-password`;
  const errorId = `${inputId}-error`;

  return (
    <Field data-disabled={disabled || undefined} className="gap-2">
      <FieldLabel className="text-sm font-medium" htmlFor={inputId}>
        {label}
      </FieldLabel>
      <div className="relative">
        <PasswordInput
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-10"
          showPassword={showPassword}
          checkEnglishKeyboard
          autoComplete="current-password"
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          id={inputId}
          data-attr={inputId}
        />
        <button
          type="button"
          className="absolute end-1 top-0 flex size-10 items-center justify-center rounded-md text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
          onClick={() => setShowPassword((v) => !v)}
          aria-pressed={showPassword}
          aria-label={showPassword ? m.hidePassword : m.showPassword}
          data-attr={toggleId}
          id={toggleId}
        >
          {showPassword ? (
            <EyeOff className="h-5 w-5" />
          ) : (
            <Eye className="h-5 w-5" />
          )}
        </button>
      </div>
      {error && (
        <FieldError id={errorId} className="text-xs" role="alert">
          {error}
        </FieldError>
      )}
    </Field>
  );
}
