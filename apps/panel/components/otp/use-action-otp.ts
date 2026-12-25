"use client";

import { useCallback, useState } from "react";
import { extractApiErrorMessage } from "@/lib/api/error-message";
import { resolveOtpExpiryTimestamp } from "@/lib/auth/flow-utils";

interface OtpSender {
  /** Seconds, or the absolute timestamp some endpoints return. */
  mutateAsync: () => Promise<{ expiresIn: number | string }>;
  isPending: boolean;
}

interface ActionOtpOptions {
  /** Runs when sending fails; return true to close the sheet as well. */
  onSendError?: (error: unknown) => boolean;
}

/**
 * Open/expiry/error state for one ActionOtpSheet, with send + resend.
 * `sendOtp` is the domain's send-code mutation (e.g. `useSendCardOtp()`).
 */
export function useActionOtp(sendOtp: OtpSender, options?: ActionOtpOptions) {
  const [open, setOpen] = useState(false);
  const [expiresAt, setExpiresAt] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const onSendError = options?.onSendError;

  const request = useCallback(async () => {
    setError(null);
    try {
      const { expiresIn } = await sendOtp.mutateAsync();
      setExpiresAt(resolveOtpExpiryTimestamp(expiresIn));
      setOpen(true);
      return true;
    } catch (err) {
      setError(extractApiErrorMessage(err, "ارسال کد تأیید ناموفق بود."));
      if (onSendError?.(err)) setOpen(false);
      return false;
    }
  }, [sendOtp, onSendError]);

  const close = useCallback(() => {
    setOpen(false);
    setError(null);
  }, []);

  return {
    open,
    expiresAt,
    error,
    setError,
    isSending: sendOtp.isPending,
    request,
    close,
  };
}
