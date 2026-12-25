"use client";

/**
 * Enable biometric login (fingerprint or face, whichever the device reports).
 *
 * APP-ONLY. The sensor lives behind the native bridge, so in a browser this
 * route has nothing to offer and sends the user back to the security menu —
 * the entry point is hidden there too, so this is only reachable by URL.
 *
 * Flow: password → verify-password → registration/begin → OS prompt (the shell
 * creates a key and signs the challenge) → registration/finish → save
 * `credentialId` (hash of the public key) and `credentialUuid` (server id)
 * on the device.
 */

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Label, PasswordInput, Spinner } from "@narbit/uikit";
import { Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import {
  CredentialType,
  VerifyPasswordType,
  apiRouterTypeAUTHENTICATIONSearchAuthCredentials,
  getApiErrorDetail,
  getApiErrorMessage,
  getApiErrorStatus,
  useApiRouterTypeAUTHENTICATIONBeginBiometricRegistration,
  useApiRouterTypeAUTHENTICATIONFinishBiometricRegistration,
  useApiRouterTypeAUTHENTICATIONRevokeAuthCredential,
  useApiRouterTypeAUTHENTICATIONVerifyPassword,
} from "@narbit/data";
import { useProfileUser } from "@/components/profile";
import { SUPPRESS_ERROR_TOAST } from "@/lib/api/query-client";
import {
  credentialIdFromPublicKey,
  registerBiometricKey,
  removeBiometricCredential,
  saveBiometricCredential,
  useBiometric,
} from "@/lib/native";
import { BiometricScanView } from "../_components/BiometricScanView";

const ENABLE_FAILED = "فعال‌سازی انجام نشد. دوباره تلاش کنید.";
const ALREADY_REGISTERED = "AUTH_CREDENTIAL_ALREADY_EXISTS";

export default function BiometricLoginPage() {
  const router = useRouter();
  const { userUuid } = useProfileUser();
  const {
    isNativeApp,
    isSupported,
    isLoading,
    capability,
    copy,
    isEnabled,
    invalidate,
  } = useBiometric(userUuid);

  const verifyPassword =
    useApiRouterTypeAUTHENTICATIONVerifyPassword(SUPPRESS_ERROR_TOAST);
  const beginRegistration =
    useApiRouterTypeAUTHENTICATIONBeginBiometricRegistration(
      SUPPRESS_ERROR_TOAST
    );
  const finishRegistration =
    useApiRouterTypeAUTHENTICATIONFinishBiometricRegistration(
      SUPPRESS_ERROR_TOAST
    );
  const revokeCredential =
    useApiRouterTypeAUTHENTICATIONRevokeAuthCredential(SUPPRESS_ERROR_TOAST);

  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isScanning, setIsScanning] = useState(false);

  // Nothing to do here on the web, or once it is already on.
  // A debug line holds the page so the credential values stay readable.
  useEffect(() => {
    if (isLoading) return;
    if (!isNativeApp || isEnabled) router.replace("/profile/security");
  }, [isEnabled, isLoading, isNativeApp, router]);

  const handleEnable = useCallback(async () => {
    if (!password || !userUuid || isVerifying || isScanning) return;
    setError(null);
    setIsVerifying(true);

    let proof: string;
    try {
      const verified = await verifyPassword.mutateAsync({
        userUuid,
        data: {
          password,
          type: VerifyPasswordType.register_biometric,
        },
      });
      proof = verified.data.signature;
    } catch (err) {
      setIsVerifying(false);
      setError(getApiErrorMessage(err, "fa", "رمز عبور نادرست است."));
      return;
    }

    setIsVerifying(false);
    setIsScanning(true);
    let keyCreated = false;
    try {
      // A second pass runs only when the server still has this device's
      // credential (revoke did not clear it, or a previous attempt saved one
      // and then the device key was dropped). One replacement, then stop.
      let registrationProof = proof;
      for (let attempt = 0; attempt < 2; attempt += 1) {
        const started = await beginRegistration.mutateAsync({
          userUuid,
          data: {
            signature: registrationProof,
            ...(capability.deviceUuid
              ? { device_uuid: capability.deviceUuid }
              : {}),
          },
        });

        const key = await registerBiometricKey({
          challenge: started.data.challenge,
          userUuid,
        });
        if (!key.ok) {
          // A dismissed prompt is not an error. Anything else may have staged a
          // key the server does not know about — drop it.
          if (!key.cancelled) {
            await removeBiometricCredential({ userUuid });
            setError(key.message);
          }
          return;
        }

        keyCreated = true;

        try {
          const done = await finishRegistration.mutateAsync({
            userUuid,
            data: {
              temp_token: started.data.temp_token,
              public_key: key.publicKey,
              signature: key.signature,
              device_uuid: key.deviceUuid,
              ...(key.algorithm ? { signature_algorithm: key.algorithm } : {}),
            },
          });
          const credentialId = credentialIdFromPublicKey(key.publicKey);

          const saved = await saveBiometricCredential({
            userUuid,
            credentialId: credentialId,
            credentialUuid: done.data.auth_credential_uuid,
          });
          if (!saved) {
            await removeBiometricCredential({ userUuid });
            setError(ENABLE_FAILED);
            return;
          }

          invalidate();
          toast.success(copy.enabledToast);
          return;
        } catch (err) {
          const canReplace =
            attempt === 0 &&
            getApiErrorDetail(err)?.code === ALREADY_REGISTERED;
          if (!canReplace) throw err;
          const cleared = await revokeBiometricOnDevice(
            userUuid,
            password,
            key.deviceUuid
          );
          if (!cleared) throw err;
          const again = await verifyPassword.mutateAsync({
            userUuid,
            data: {
              password,
              type: VerifyPasswordType.register_biometric,
            },
          });
          registrationProof = again.data.signature;
        }
      }
    } catch (err) {
      if (keyCreated) await removeBiometricCredential({ userUuid });
      setError(getApiErrorMessage(err, "fa", ENABLE_FAILED));
    } finally {
      setIsScanning(false);
    }

    async function revokeBiometricOnDevice(
      accountId: string,
      accountPassword: string,
      deviceUuid: string
    ): Promise<boolean> {
      const listed = await apiRouterTypeAUTHENTICATIONSearchAuthCredentials(
        accountId,
        {
          credential_types: [CredentialType.NATIVE_BIOMETRIC],
          device_uuid: deviceUuid,
          include_inactive: true,
        }
      );
      const items = listed.data.items;
      if (items.length === 0) return false;

      for (const item of items) {
        const verified = await verifyPassword.mutateAsync({
          userUuid: accountId,
          data: {
            password: accountPassword,
            type: VerifyPasswordType.revoke_auth_credential,
          },
        });
        try {
          await revokeCredential.mutateAsync({
            userUuid: accountId,
            authCredentialUuid: item.auth_credential_uuid,
            data: { signature: verified.data.signature },
          });
        } catch (err) {
          const alreadyGone =
            getApiErrorStatus(err) === 404 ||
            getApiErrorDetail(err)?.code === "NOT_FOUND";
          if (!alreadyGone) throw err;
        }
      }
      return true;
    }
  }, [
    beginRegistration,
    capability.deviceUuid,
    copy.enabledToast,
    finishRegistration,
    invalidate,
    isScanning,
    isVerifying,
    password,
    revokeCredential,
    userUuid,
    verifyPassword,
  ]);

  if (!isNativeApp || isEnabled) return null;

  return (
    <div
      className="mx-auto flex h-[calc(100dvh-80px)] w-[calc(100vw-32px)] max-w-[686px] flex-col gap-4 py-2 lg:px-4"
      dir="rtl"
    >
      {isScanning ? (
        <BiometricScanView kind={capability.kind} title={copy.scanningTitle} />
      ) : (
        <>
          <div className="flex flex-col gap-4">
            <p className="text-xl font-bold tracking-[-0.6px] text-foreground">
              {copy.enableTitle}
            </p>
            <p className="text-xs text-muted-foreground">{copy.enableHint}</p>
          </div>

          {isLoading ? (
            <div className="flex justify-center py-10">
              <Spinner className="h-5 w-5" />
            </div>
          ) : !isSupported ? (
            <p className="py-10 text-center text-sm text-muted-foreground">
              دستگاه شما از این قابلیت پشتیبانی نمی‌کند یا اثر انگشتی ثبت نشده
              است.
            </p>
          ) : (
            <>
              <div>
                <Label className="text-sm font-medium">رمز عبور</Label>
                <div className="relative mt-2">
                  <PasswordInput
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="h-10"
                    showPassword={showPassword}
                    checkEnglishKeyboard
                    disabled={isVerifying}
                    id="profile-security-biometric-enable-input-enter-password"
                    data-attr="profile-security-biometric-enable-input-enter-password"
                  />
                  <button
                    type="button"
                    className="absolute end-3 top-2"
                    onClick={() => setShowPassword((v) => !v)}
                    tabIndex={-1}
                    aria-label={
                      showPassword ? "پنهان کردن رمز عبور" : "نمایش رمز عبور"
                    }
                    data-attr="profile-security-biometric-enable-btn-toggle-password"
                    id="profile-security-biometric-enable-btn-toggle-password"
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
                className="mt-auto h-12 w-full text-base font-semibold"
                onClick={handleEnable}
                disabled={!password || !userUuid || isVerifying}
                data-attr="profile-security-biometric-enable-btn-activate"
                id="profile-security-biometric-enable-btn-activate"
              >
                {isVerifying ? <Spinner className="h-4 w-4" /> : "فعال‌سازی"}
              </Button>
            </>
          )}
        </>
      )}
    </div>
  );
}
