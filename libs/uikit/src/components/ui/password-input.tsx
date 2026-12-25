"use client";

import * as React from "react";
import { AlertCircle } from "lucide-react";
import { cn } from "../../lib/utils";
import { Input } from "./input";

function isNonEnglishChar(char: string): boolean {
  if (!char || char.length === 0) return false;
  const code = char.charCodeAt(0);
  return (
    (code >= 0x0600 && code <= 0x06ff) ||
    (code >= 0x0750 && code <= 0x077f) ||
    (code >= 0x08a0 && code <= 0x08ff) ||
    (code >= 0xfb50 && code <= 0xfdff) ||
    (code >= 0xfe70 && code <= 0xfeff) ||
    (code >= 0x0590 && code <= 0x05ff)
  );
}

const CAPS_LOCK_MESSAGES = {
  fa: "Caps Lock روشن است",
  en: "Caps Lock is on",
} as const;

const KEYBOARD_WARNING_MESSAGES = {
  fa: "لطفا از صفحه کلید انگلیسی استفاده کنید",
  en: "Please use English keyboard",
} as const;

export interface PasswordInputProps extends Omit<
  React.ComponentProps<typeof Input>,
  "type"
> {
  /** When true, input type is "text" (visible); otherwise "password" */
  showPassword?: boolean;
  /** If true, show warning when non-English (e.g. Persian/Arabic) characters are entered */
  checkEnglishKeyboard?: boolean;
  /** Locale for warning messages: 'fa' | 'en' */
  locale?: "fa" | "en";
  /** Custom caps lock warning (overrides locale default) */
  capsLockWarning?: string;
  /** Custom keyboard language warning (overrides locale default) */
  keyboardWarning?: string;
}

const PasswordInput = React.forwardRef<HTMLInputElement, PasswordInputProps>(
  (
    {
      className,
      showPassword = false,
      checkEnglishKeyboard = true,
      locale = "fa",
      capsLockWarning,
      keyboardWarning,
      onKeyDown,
      onKeyUp,
      onBlur,
      onChange,
      autoComplete,
      ...props
    },
    ref
  ) => {
    const [capsLockOn, setCapsLockOn] = React.useState(false);
    const [keyboardWarningOn, setKeyboardWarningOn] = React.useState(false);

    const handleKeyDown = React.useCallback(
      (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.getModifierState?.("CapsLock")) {
          setCapsLockOn(true);
        } else {
          setCapsLockOn(false);
        }
        if (
          checkEnglishKeyboard &&
          e.key &&
          e.key.length === 1 &&
          isNonEnglishChar(e.key)
        ) {
          setKeyboardWarningOn(true);
        } else {
          setKeyboardWarningOn(false);
        }
        onKeyDown?.(e);
      },
      [onKeyDown, checkEnglishKeyboard]
    );

    const handleKeyUp = React.useCallback(
      (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.getModifierState?.("CapsLock")) {
          setCapsLockOn(true);
        } else {
          setCapsLockOn(false);
        }
        onKeyUp?.(e);
      },
      [onKeyUp]
    );

    const handleBlur = React.useCallback(
      (e: React.FocusEvent<HTMLInputElement>) => {
        setCapsLockOn(false);
        setKeyboardWarningOn(false);
        onBlur?.(e);
      },
      [onBlur]
    );

    const handleChange = React.useCallback(
      (e: React.ChangeEvent<HTMLInputElement>) => {
        if (checkEnglishKeyboard) {
          const value = e.target.value;
          const hasNonEnglish = value
            .split("")
            .some((char) => isNonEnglishChar(char));
          setKeyboardWarningOn(hasNonEnglish);
        }
        onChange?.(e);
      },
      [onChange, checkEnglishKeyboard]
    );

    const showWarning = capsLockOn || keyboardWarningOn;
    const warningMessage = keyboardWarningOn
      ? (keyboardWarning ?? KEYBOARD_WARNING_MESSAGES[locale])
      : capsLockOn
        ? (capsLockWarning ?? CAPS_LOCK_MESSAGES[locale])
        : "";

    return (
      <div className="space-y-0">
        <Input
          ref={ref}
          type={showPassword ? "text" : "password"}
          lang="en"
          dir="rtl"
          autoComplete={
            autoComplete ?? (showPassword ? "off" : "current-password")
          }
          className={cn(className)}
          onKeyDown={handleKeyDown}
          onKeyUp={handleKeyUp}
          onBlur={handleBlur}
          onChange={handleChange}
          {...props}
        />
        {showWarning && (
          <div
            className="mt-2 gap-2 text-sm text-yellow-600 dark:text-yellow-500 flex items-center"
            dir="rtl"
            role="alert"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{warningMessage}</span>
          </div>
        )}
      </div>
    );
  }
);

PasswordInput.displayName = "PasswordInput";

export { PasswordInput };
