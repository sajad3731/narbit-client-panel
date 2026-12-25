"use client";

/**
 * Passwordless sign-in for an install that already registered a biometric key.
 *
 * Renders nothing unless this is the app WebView, the sensor is enrolled, and
 * the shell reports a stored credential — so the website never shows it, and
 * an app where biometric login was never turned on never shows it either.
 *
 * Tap, and once on mount: login/begin → OS prompt (shell signs the challenge)
 * → login/finish. The finish body is the same `UserLoginOutputDTOV1` as
 * password login, including the 2FA branch (no refresh token). A dismissed
 * prompt stays silent; the button remains for another try.
 */

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Spinner } from "@narbit/uikit";
import {
  CredentialType,
  getApiErrorDetail,
  getApiErrorMessage,
  getApiErrorStatus,
  useApiRouterTypeAUTHENTICATIONBeginCredentialLogin,
  useApiRouterTypeAUTHENTICATIONFinishCredentialLogin,
  type UserLoginOutputDTOV1,
} from "@narbit/data";
import { SUPPRESS_ERROR_TOAST } from "@/lib/api/query-client";
import {
  removeBiometricCredential,
  signBiometricChallenge,
  useBiometric,
  type BiometricBridgeCode,
} from "@/lib/native";
import { BiometricScanLoop } from "@/components/icons/biometric-scan-loop";

const LOGIN_FAILED = "ورود انجام نشد. دوباره تلاش کنید.";

/** Server rejected this device's key — drop it and ask for a password login. */
const FORGET_CREDENTIAL_CODES: ReadonlySet<string> = new Set([
  "INVALID_CREDENTIALS",
  "SIGN_COUNT_REPLAY",
  "NOT_FOUND",
]);

const FORGET_BRIDGE_CODES: ReadonlySet<BiometricBridgeCode> = new Set([
  "no_credential",
  "key_invalidated",
]);

/**
 * Mounts of this button. Strict Mode drops the count to zero and restores it
 * before the login request resolves; leaving the screen leaves it at zero.
 */
let loginButtonMounts = 0;
/** Held for the whole visit so a replayed mount cannot open a second prompt. */
let loginAutoPromptClaimed = false;

function claimLoginAutoPrompt(): boolean {
  if (loginAutoPromptClaimed) return false;
  loginAutoPromptClaimed = true;
  return true;
}

function isLoginButtonMounted(): boolean {
  return loginButtonMounts > 0;
}

/** The keyboard would sit underneath the system prompt. */
function blurFocusedField(): void {
  const active = document.activeElement;
  if (active instanceof HTMLElement) active.blur();
}

interface BiometricLoginButtonProps {
  onLoginResponse: (data: UserLoginOutputDTOV1) => void;
  onError: (message: string) => void;
}

export function BiometricLoginButton({
  onLoginResponse,
  onError,
}: BiometricLoginButtonProps) {
  const { isSupported, isEnabled, isLoading, credential, copy, invalidate } =
    useBiometric();
  const beginLogin =
    useApiRouterTypeAUTHENTICATIONBeginCredentialLogin(SUPPRESS_ERROR_TOAST);
  const finishLogin =
    useApiRouterTypeAUTHENTICATIONFinishCredentialLogin(SUPPRESS_ERROR_TOAST);
  const [isPending, setIsPending] = useState(false);
  const hasAutoPrompted = useRef(false);

  useEffect(() => {
    loginButtonMounts += 1;
    return () => {
      loginButtonMounts -= 1;
      queueMicrotask(() => {
        if (loginButtonMounts === 0) loginAutoPromptClaimed = false;
      });
    };
  }, []);

  const forgetCredential = useCallback(async () => {
    if (!credential) return;
    await removeBiometricCredential({ userUuid: credential.userUuid });
    invalidate();
    onError(copy.credentialInvalid);
  }, [copy.credentialInvalid, credential, invalidate, onError]);

  const handleLogin = useCallback(async () => {
    if (!credential || isPending) return;
    setIsPending(true);
    try {
      const started = await beginLogin.mutateAsync({
        data: { credential_type: CredentialType.NATIVE_BIOMETRIC },
      });
      // The screen went away while the challenge was in flight. Opening the
      // system prompt now would cover whatever the user navigated to.
      if (!isLoginButtonMounted()) return;

      blurFocusedField();
      const signed = await signBiometricChallenge({
        challenge: started.data.challenge,
        userUuid: credential.userUuid,
      });
      if (!signed.ok) {
        if (signed.cancelled) return;
        if (FORGET_BRIDGE_CODES.has(signed.code)) {
          await forgetCredential();
          return;
        }
        onError(signed.message);
        return;
      }

      const finished = await finishLogin.mutateAsync({
        data: {
          temp_token: started.data.temp_token,
          credential_id: signed.credentialId,
          signature: signed.signature,
        },
      });
      onLoginResponse(finished.data);
    } catch (err) {
      if (!isLoginButtonMounted()) return;
      const code = getApiErrorDetail(err)?.code;
      const rejected =
        (code !== undefined && FORGET_CREDENTIAL_CODES.has(code)) ||
        getApiErrorStatus(err) === 404;
      if (rejected) {
        await forgetCredential();
        return;
      }
      onError(getApiErrorMessage(err, "fa", LOGIN_FAILED));
    } finally {
      setIsPending(false);
    }
  }, [
    beginLogin,
    credential,
    finishLogin,
    forgetCredential,
    isPending,
    onError,
    onLoginResponse,
  ]);

  useEffect(() => {
    if (hasAutoPrompted.current) return;
    if (isLoading || !isSupported || !isEnabled || !credential) return;
    hasAutoPrompted.current = true;
    if (!claimLoginAutoPrompt()) return;
    // `handleLogin` sets pending state. Doing that in this effect is a
    // synchronous setState and a cascading render; a microtask is the next turn.
    queueMicrotask(() => {
      void handleLogin();
    });
  }, [credential, handleLogin, isEnabled, isLoading, isSupported]);

  if (isLoading || !isSupported || !isEnabled || !credential) return null;

  return (
    <button
      type="button"
      onClick={handleLogin}
      disabled={isPending}
      className="mb-8 flex w-full flex-col items-center gap-2 text-foreground disabled:opacity-60"
      data-attr="auth-signin-biometric-btn-login"
      id="auth-signin-biometric-btn-login"
    >
      {isPending ? (
        <Spinner className="h-14 w-14" />
      ) : (
        <BiometricScanLoop className="text-foreground" />
      )}
      <span className="text-xs font-medium">{copy.menuTitle}</span>
    </button>
  );
}
