"use client";

/**
 * Two-step disable flow for biometric login:
 *   1. confirm  — "… فعال است." + بازگشت / غیرفعال سازی
 *   2. password — current password, then a destructive غیرفعال سازی
 *
 * Password check is `POST .../verify-password` with type
 * `revoke_auth_credential`. The returned signature authorises
 * `DELETE .../credentials/{auth_credential_uuid}`. That path is
 * `credentialUuid`, not the public-key hash. A 404 there means it is already
 * gone, which is the outcome we wanted. Either way the device key is deleted
 * afterwards.
 *
 * Mirrors the 2FA disable flow on the same page so the two read alike.
 */

import React, { useCallback, useState } from "react";
import { Button, Label, PasswordInput, Spinner } from "@narbit/uikit";
import { Eye, EyeOff } from "lucide-react";
import {
  VerifyPasswordType,
  getApiErrorDetail,
  getApiErrorMessage,
  getApiErrorStatus,
  useApiRouterTypeAUTHENTICATIONRevokeAuthCredential,
  useApiRouterTypeAUTHENTICATIONVerifyPassword,
} from "@narbit/data";
import { DrawerOrModal } from "@/components/drawer-or-modal";
import { SUPPRESS_ERROR_TOAST } from "@/lib/api/query-client";
import { removeBiometricCredential, type BiometricCopy } from "@/lib/native";

type Step = "confirm" | "password";

interface BiometricDisableSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  copy: BiometricCopy;
  userUuid: string;
  credentialUuid: string;
  /** Called after the server credential and the device key are both gone. */
  onDisabled: () => void;
}

export function BiometricDisableSheet({
  open,
  onOpenChange,
  copy,
  userUuid,
  credentialUuid,
  onDisabled,
}: BiometricDisableSheetProps) {
  const verifyPassword =
    useApiRouterTypeAUTHENTICATIONVerifyPassword(SUPPRESS_ERROR_TOAST);
  const revokeCredential =
    useApiRouterTypeAUTHENTICATIONRevokeAuthCredential(SUPPRESS_ERROR_TOAST);

  const [step, setStep] = useState<Step>("confirm");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);

  // Reset on close (not in an effect) so the sheet never reopens mid-flow.
  const handleOpenChange = useCallback(
    (next: boolean) => {
      if (!next && isPending) return;
      if (!next) {
        setStep("confirm");
        setPassword("");
        setShowPassword(false);
        setError(null);
      }
      onOpenChange(next);
    },
    [isPending, onOpenChange]
  );

  const handleDisable = useCallback(async () => {
    if (!password || !userUuid || !credentialUuid || isPending) return;
    setError(null);
    setIsPending(true);
    try {
      const verified = await verifyPassword.mutateAsync({
        userUuid,
        data: {
          password,
          type: VerifyPasswordType.revoke_auth_credential,
        },
      });

      try {
        await revokeCredential.mutateAsync({
          userUuid,
          authCredentialUuid: credentialUuid,
          data: { signature: verified.data.signature },
        });
      } catch (err) {
        const alreadyGone =
          getApiErrorStatus(err) === 404 ||
          getApiErrorDetail(err)?.code === "NOT_FOUND";
        if (!alreadyGone) throw err;
      }

      const removed = await removeBiometricCredential({ userUuid });
      if (!removed) {
        setError("غیرفعال‌سازی روی دستگاه انجام نشد. دوباره تلاش کنید.");
        return;
      }

      onDisabled();
      handleOpenChange(false);
    } catch (err) {
      setError(getApiErrorMessage(err, "fa", "رمز عبور نادرست است."));
    } finally {
      setIsPending(false);
    }
  }, [
    credentialUuid,
    handleOpenChange,
    isPending,
    onDisabled,
    password,
    revokeCredential,
    userUuid,
    verifyPassword,
  ]);

  return (
    <DrawerOrModal
      open={open}
      onOpenChange={handleOpenChange}
      title={step === "confirm" ? copy.activeTitle : copy.disableTitle}
      dialogContentClassName="max-w-[382px]"
    >
      {step === "confirm" ? (
        <div className="space-y-6" dir="rtl">
          <p className="text-xs text-foreground">{copy.activeQuestion}</p>
          <div className="flex flex-col gap-2">
            <Button
              className="h-12 w-full text-sm font-medium"
              size="lg"
              onClick={() => handleOpenChange(false)}
              data-attr="profile-security-biometric-btn-cancel-disable"
              id="profile-security-biometric-btn-cancel-disable"
            >
              بازگشت
            </Button>
            <Button
              variant="ghost"
              size="lg"
              className="h-12 w-full text-sm font-medium text-destructive"
              onClick={() => {
                setError(null);
                setStep("password");
              }}
              data-attr="profile-security-biometric-btn-start-disable"
              id="profile-security-biometric-btn-start-disable"
            >
              غیرفعال سازی
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-6" dir="rtl">
          <div>
            <Label className="text-sm font-medium">رمز عبور فعلی</Label>
            <div className="relative mt-2">
              <PasswordInput
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-10"
                showPassword={showPassword}
                checkEnglishKeyboard
                disabled={isPending}
                id="profile-security-biometric-password-input-enter-password"
                data-attr="profile-security-biometric-password-input-enter-password"
              />
              <button
                type="button"
                className="absolute end-3 top-2"
                onClick={() => setShowPassword((v) => !v)}
                tabIndex={-1}
                aria-label={
                  showPassword ? "پنهان کردن رمز عبور" : "نمایش رمز عبور"
                }
                data-attr="profile-security-biometric-password-visibility-btn-toggle-password"
                id="profile-security-biometric-password-visibility-btn-toggle-password"
              >
                {showPassword ? (
                  <EyeOff className="h-5 w-5" />
                ) : (
                  <Eye className="h-5 w-5" />
                )}
              </button>
            </div>
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}

          <Button
            variant="destructive"
            className="w-full"
            onClick={handleDisable}
            disabled={!password || isPending}
            data-attr="profile-security-biometric-btn-confirm-disable"
            id="profile-security-biometric-btn-confirm-disable"
          >
            {isPending ? <Spinner className="h-4 w-4" /> : "غیرفعال سازی"}
          </Button>
        </div>
      )}
    </DrawerOrModal>
  );
}
