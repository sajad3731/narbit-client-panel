"use client";

/**
 * "Sign in with passkey" on /signin — WEB-ONLY.
 *
 * Renders when the public `PROFILE_PASSKEY` toggle is visible and the browser
 * has a platform authenticator outside the app WebView. Fails closed, so a
 * toggle that is missing, loading or unreachable leaves the password form
 * alone. A `PASSKEY_DISABLED` from login/begin hides it for the rest of the
 * visit.
 *
 * Tap: login/begin with only `credential_type` (discoverable credentials, so
 * no phone number is needed) → OS account picker → login/finish. The finish
 * body is the same `UserLoginOutputDTOV1` as password login, 2FA branch
 * included. No auto-prompt on mount: on the web an unprompted OS sheet on page
 * load is hostile (conditional UI / autofill is phase 2). The button carries
 * its own "یا" divider so nothing renders until the browser is known to
 * support passkeys.
 *
 * A tap on a browser that holds no passkey hint (nothing enrolled here) opens
 * `PasskeyNoHintSheet` instead of a ceremony that could only fail.
 */

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Button, Spinner } from "@narbit/uikit";
import { KeyRound } from "lucide-react";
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
import { useOnlineStatus } from "@/lib/pwa";
import {
  PasskeyOptionsError,
  getPasskeyAssertion,
  passkeyMessages as m,
  toRequestOptions,
  trackPasskey,
  useHasPasskeyHint,
  usePasskeyAvailability,
  usePasskeyStore,
} from "@/lib/passkey";
import { PasskeyNoHintSheet } from "./PasskeyNoHintSheet";

/** Server rejected the credential — drop the hint and ask for a password login. */
const FORGET_CREDENTIAL_CODES: ReadonlySet<string> = new Set([
  "INVALID_CREDENTIALS",
  "SIGN_COUNT_REPLAY",
  "NOT_FOUND",
]);

const RATE_LIMIT_COOLDOWN_MS = 30_000;

/** The keyboard would sit underneath the system sheet. */
function blurFocusedField(): void {
  const active = document.activeElement;
  if (active instanceof HTMLElement) active.blur();
}

interface PasskeyLoginButtonProps {
  onLoginResponse: (data: UserLoginOutputDTOV1) => void;
  onError: (message: string) => void;
  /** The no-hint sheet's CTA was tapped: hand focus to the password form. */
  onNoHintContinue?: () => void;
}

export function PasskeyLoginButton({
  onLoginResponse,
  onError,
  onNoHintContinue,
}: PasskeyLoginButtonProps) {
  const { isAvailable } = usePasskeyAvailability();
  const { isOffline } = useOnlineStatus();
  const hasHint = useHasPasskeyHint();
  const [isNoHintOpen, setIsNoHintOpen] = useState(false);
  const clearAllHints = usePasskeyStore((state) => state.clearAll);
  const beginLogin =
    useApiRouterTypeAUTHENTICATIONBeginCredentialLogin(SUPPRESS_ERROR_TOAST);
  const finishLogin =
    useApiRouterTypeAUTHENTICATIONFinishCredentialLogin(SUPPRESS_ERROR_TOAST);
  const [isPending, setIsPending] = useState(false);
  const [isDisabledByServer, setIsDisabledByServer] = useState(false);
  const [isCoolingDown, setIsCoolingDown] = useState(false);
  const isMounted = useRef(false);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  useEffect(() => {
    if (!isCoolingDown) return;
    const timer = setTimeout(
      () => setIsCoolingDown(false),
      RATE_LIMIT_COOLDOWN_MS
    );
    return () => clearTimeout(timer);
  }, [isCoolingDown]);

  const fail = useCallback(
    (message: string, code: string) => {
      trackPasskey("passkey_login_failed", code);
      onError(message);
    },
    [onError]
  );

  const handleLogin = useCallback(async () => {
    if (isPending) return;
    if (!hasHint) {
      trackPasskey("passkey_login_blocked_no_hint");
      setIsNoHintOpen(true);
      return;
    }
    setIsPending(true);
    trackPasskey("passkey_login_started");
    try {
      const started = await beginLogin.mutateAsync({
        data: { credential_type: CredentialType.PASSKEY },
      });
      // The screen went away while the options were in flight. Opening the
      // OS sheet now would cover whatever the user navigated to.
      if (!isMounted.current) return;

      blurFocusedField();
      const asserted = await getPasskeyAssertion(
        toRequestOptions(started.data.options)
      );
      if (!asserted.ok) {
        if (!asserted.cancelled) fail(m.login.failed, asserted.code);
        return;
      }

      const finished = await finishLogin.mutateAsync({
        data: {
          temp_token: started.data.temp_token,
          credential_response: asserted.value as unknown as Record<
            string,
            unknown
          >,
        },
      });
      trackPasskey("passkey_login_succeeded");
      onLoginResponse(finished.data);
    } catch (err) {
      if (!isMounted.current) return;
      if (err instanceof PasskeyOptionsError) {
        fail(m.login.failed, "invalid_options");
        return;
      }
      const code = getApiErrorDetail(err)?.code;
      const status = getApiErrorStatus(err);
      if (code === "PASSKEY_DISABLED") {
        setIsDisabledByServer(true);
        fail(m.login.disabled, code);
        return;
      }
      // The signed-out screen cannot tell which account the rejected passkey
      // belonged to, so every hint in this browser goes.
      if (
        (code !== undefined && FORGET_CREDENTIAL_CODES.has(code)) ||
        status === 404
      ) {
        clearAllHints();
        fail(m.login.invalid, code ?? "NOT_FOUND");
        return;
      }
      if (status === 429) setIsCoolingDown(true);
      // Network errors keep the hint: the credential is still valid.
      fail(getApiErrorMessage(err, "fa", m.login.failed), code ?? "unknown");
    } finally {
      if (isMounted.current) setIsPending(false);
    }
  }, [
    beginLogin,
    clearAllHints,
    fail,
    finishLogin,
    hasHint,
    isPending,
    onLoginResponse,
  ]);

  if (!isAvailable || isDisabledByServer) return null;

  const isDisabled = isPending || isOffline || isCoolingDown;

  return (
    <>
      {/* <AuthDivider label={m.login.divider} className="my-3" /> */}
      <Button
        type="button"
        size="lg"
        variant="secondary"
        className="mt-2 h-12 w-full text-sm transition-transform duration-150 motion-safe:animate-in motion-safe:duration-200 motion-safe:fade-in-0 motion-safe:active:scale-[0.99]"
        onClick={handleLogin}
        disabled={isDisabled}
        aria-busy={isPending}
        data-attr="auth-signin-passkey-btn-login"
        id="auth-signin-passkey-btn-login"
      >
        {isPending ? (
          <>
            <Spinner className="me-2 size-4" />
            <span aria-live="polite">{m.login.pending}</span>
          </>
        ) : (
          <>
            <KeyRound className="me-2 size-5" strokeWidth={1.75} aria-hidden />
            {m.login.button}
          </>
        )}
      </Button>
      <PasskeyNoHintSheet
        open={isNoHintOpen}
        onOpenChange={setIsNoHintOpen}
        onContinue={() => onNoHintContinue?.()}
      />
    </>
  );
}
