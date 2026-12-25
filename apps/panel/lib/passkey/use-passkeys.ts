"use client";

/**
 * Passkey list, enroll and revoke for the signed-in user.
 *
 * Enroll: verify-password (register_passkey) → registration/begin → OS sheet
 * → registration/finish. Revoke: verify-password (revoke_auth_credential) →
 * DELETE credential. Every call opts out of the global error toast; callers
 * render the returned `reason` inline. The credentials list is invalidated by
 * its URL prefix, so the biometric hook's filtered searches refresh too.
 */

import { useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  CredentialType,
  VerifyPasswordType,
  getApiErrorDetail,
  getApiErrorStatus,
  getApiRouterTypeAUTHENTICATIONSearchAuthCredentialsQueryKey,
  useApiRouterTypeAUTHENTICATIONBeginPasskeyRegistration,
  useApiRouterTypeAUTHENTICATIONFinishPasskeyRegistration,
  useApiRouterTypeAUTHENTICATIONRevokeAuthCredential,
  useApiRouterTypeAUTHENTICATIONSearchAuthCredentials,
  useApiRouterTypeAUTHENTICATIONVerifyPassword,
  type PasskeyRegistrationFinishOutputDTOV1,
} from "@narbit/data";
import {
  SUPPRESS_ERROR_TOAST,
  SUPPRESS_QUERY_ERROR_TOAST,
} from "@/lib/api/query-client";
import { usePasskeyStore } from "./passkey-store";
import { trackPasskey } from "./telemetry";
import {
  PasskeyOptionsError,
  createPasskey,
  signalPasskeyRemoved,
  toCreationOptions,
  type PasskeyFailureCode,
} from "./webauthn";

const LIST_PARAMS = { credential_types: [CredentialType.PASSKEY] };

export type PasskeyEnrollFailure =
  | "invalid_password"
  | "already_registered"
  | "disabled"
  | "unsupported"
  | "unknown";

export type PasskeyEnrollOutcome =
  | {
      status: "ok";
      credential: PasskeyRegistrationFinishOutputDTOV1;
      /**
       * The credential this browser held before, revoked because the
       * authenticator replaced it (one discoverable passkey per account).
       */
      replacedCredentialUuid?: string;
    }
  | { status: "cancelled" }
  /** `error` is the server error when there is one, for its message. */
  | { status: "failed"; reason: PasskeyEnrollFailure; error?: unknown };

/** Where enroll is, so the UI can show the OS-sheet state while it is up. */
export type PasskeyEnrollPhase = "verifying" | "prompting" | "finishing";

export type PasskeyRevokeFailure =
  | "invalid_password"
  | "last_method"
  | "unknown";

export type PasskeyRevokeOutcome =
  /** `removedFromDevice`: the authenticator was told to drop it as well. */
  | { status: "ok"; removedFromDevice: boolean }
  | { status: "failed"; reason: PasskeyRevokeFailure; error?: unknown };

function serverEnrollFailure(err: unknown): PasskeyEnrollFailure {
  switch (getApiErrorDetail(err)?.code) {
    case "INVALID_CURRENT_PASSWORD":
      return "invalid_password";
    case "AUTH_CREDENTIAL_ALREADY_EXISTS":
      return "already_registered";
    case "PASSKEY_DISABLED":
      return "disabled";
    default:
      return "unknown";
  }
}

function browserEnrollFailure(code: PasskeyFailureCode): PasskeyEnrollFailure {
  if (code === "already_registered" || code === "unsupported") return code;
  return "unknown";
}

/**
 * `temp_token` is single-use and short-lived. A 404, or a 400 that is not an
 * attestation failure, after a slow OS sheet means it expired.
 */
function isExpiredTempToken(err: unknown): boolean {
  const status = getApiErrorStatus(err);
  const code = getApiErrorDetail(err)?.code;
  if (status === 404) return true;
  return status === 400 && code !== "PASSKEY_REGISTRATION_FAILED";
}

function isAlreadyGone(err: unknown): boolean {
  const code = getApiErrorDetail(err)?.code;
  return (
    getApiErrorStatus(err) === 404 ||
    code === "AUTH_CREDENTIAL_NOT_FOUND" ||
    code === "NOT_FOUND"
  );
}

/** The keyboard would sit underneath the system sheet. */
function blurFocusedField(): void {
  const active = document.activeElement;
  if (active instanceof HTMLElement) active.blur();
}

export function usePasskeys(userUuid?: string | null) {
  const queryClient = useQueryClient();
  const accountId = userUuid || "";

  const list = useApiRouterTypeAUTHENTICATIONSearchAuthCredentials(
    accountId,
    LIST_PARAMS,
    {
      query: {
        queryKey: getApiRouterTypeAUTHENTICATIONSearchAuthCredentialsQueryKey(
          accountId,
          LIST_PARAMS
        ),
        enabled: Boolean(accountId),
        ...SUPPRESS_QUERY_ERROR_TOAST.query,
      },
    }
  );
  const verifyPassword =
    useApiRouterTypeAUTHENTICATIONVerifyPassword(SUPPRESS_ERROR_TOAST);
  const beginRegistration =
    useApiRouterTypeAUTHENTICATIONBeginPasskeyRegistration(
      SUPPRESS_ERROR_TOAST
    );
  const finishRegistration =
    useApiRouterTypeAUTHENTICATIONFinishPasskeyRegistration(
      SUPPRESS_ERROR_TOAST
    );
  const revokeCredential =
    useApiRouterTypeAUTHENTICATIONRevokeAuthCredential(SUPPRESS_ERROR_TOAST);
  const setHint = usePasskeyStore((state) => state.setHint);
  const clearHint = usePasskeyStore((state) => state.clearHint);

  const invalidateList = useCallback(() => {
    void queryClient.invalidateQueries({
      queryKey:
        getApiRouterTypeAUTHENTICATIONSearchAuthCredentialsQueryKey(accountId),
    });
  }, [accountId, queryClient]);

  /**
   * Best-effort server revoke of a credential this device no longer holds.
   * Password already proven once for enroll; the revoke proof is its own
   * `verify-password` type, so it is asked again here.
   */
  const revokeReplaced = useCallback(
    async (credentialUuid: string, password: string): Promise<boolean> => {
      try {
        const verified = await verifyPassword.mutateAsync({
          userUuid: accountId,
          data: { password, type: VerifyPasswordType.revoke_auth_credential },
        });
        await revokeCredential.mutateAsync({
          userUuid: accountId,
          authCredentialUuid: credentialUuid,
          data: { signature: verified.data.signature },
        });
        return true;
      } catch (err) {
        return isAlreadyGone(err);
      }
    },
    [accountId, revokeCredential, verifyPassword]
  );

  const enroll = useCallback(
    async (input: {
      password: string;
      deviceName: string;
      /**
       * The device already holds a passkey for this account: create anyway.
       * `excludeCredentials` is dropped so the authenticator overwrites its
       * passkey instead of refusing, and the credential this browser held is
       * revoked on the server afterwards.
       */
      replace?: boolean;
      onPhase?: (phase: PasskeyEnrollPhase) => void;
    }): Promise<PasskeyEnrollOutcome> => {
      if (!accountId) return { status: "failed", reason: "unknown" };
      trackPasskey(
        input.replace ? "passkey_replace_started" : "passkey_enroll_started"
      );
      const fail = (
        reason: PasskeyEnrollFailure,
        error?: unknown
      ): PasskeyEnrollOutcome => {
        trackPasskey("passkey_enroll_failed", reason);
        return { status: "failed", reason, error };
      };

      let proof: string;
      input.onPhase?.("verifying");
      try {
        const verified = await verifyPassword.mutateAsync({
          userUuid: accountId,
          data: {
            password: input.password,
            type: VerifyPasswordType.register_passkey,
          },
        });
        proof = verified.data.signature;
      } catch (err) {
        return fail(serverEnrollFailure(err), err);
      }

      // Second pass only when finish says the temp token expired while the OS
      // sheet was open; the verify-password proof is reused once.
      for (let attempt = 0; attempt < 2; attempt += 1) {
        let started;
        try {
          started = await beginRegistration.mutateAsync({
            userUuid: accountId,
            data: { signature: proof },
          });
        } catch (err) {
          return fail(serverEnrollFailure(err), err);
        }

        let options;
        try {
          options = toCreationOptions(started.data.options);
        } catch (err) {
          if (err instanceof PasskeyOptionsError) return fail("unknown");
          throw err;
        }
        if (input.replace) options = { ...options, excludeCredentials: [] };

        blurFocusedField();
        input.onPhase?.("prompting");
        const created = await createPasskey(options);
        if (!created.ok) {
          if (created.cancelled) return { status: "cancelled" };
          return fail(browserEnrollFailure(created.code));
        }

        input.onPhase?.("finishing");
        try {
          const finished = await finishRegistration.mutateAsync({
            userUuid: accountId,
            data: {
              temp_token: started.data.temp_token,
              credential_response: created.value as unknown as Record<
                string,
                unknown
              >,
              device_name: input.deviceName.trim() || null,
            },
          });
          // A platform authenticator keeps one discoverable passkey per
          // account, so the one this browser created earlier is gone from
          // the device now; drop its server record too.
          const previous = usePasskeyStore.getState().hints[accountId];
          setHint(accountId, {
            credentialUuid: finished.data.auth_credential_uuid,
            deviceName: finished.data.device_name ?? input.deviceName.trim(),
            enrolledAt: Date.now(),
            webauthnCredentialId: created.value.id,
            rpId: options.rp.id,
          });
          let replacedCredentialUuid: string | undefined;
          if (
            previous &&
            previous.credentialUuid !== finished.data.auth_credential_uuid &&
            (await revokeReplaced(previous.credentialUuid, input.password))
          ) {
            replacedCredentialUuid = previous.credentialUuid;
            trackPasskey("passkey_replace_succeeded");
          }
          invalidateList();
          trackPasskey("passkey_enroll_succeeded");
          return {
            status: "ok",
            credential: finished.data,
            replacedCredentialUuid,
          };
        } catch (err) {
          if (attempt === 0 && isExpiredTempToken(err)) continue;
          return fail(serverEnrollFailure(err), err);
        }
      }
      return fail("unknown");
    },
    [
      accountId,
      beginRegistration,
      finishRegistration,
      invalidateList,
      revokeReplaced,
      setHint,
      verifyPassword,
    ]
  );

  const revoke = useCallback(
    async (input: {
      authCredentialUuid: string;
      password: string;
    }): Promise<PasskeyRevokeOutcome> => {
      if (!accountId) return { status: "failed", reason: "unknown" };

      let proof: string;
      try {
        const verified = await verifyPassword.mutateAsync({
          userUuid: accountId,
          data: {
            password: input.password,
            type: VerifyPasswordType.revoke_auth_credential,
          },
        });
        proof = verified.data.signature;
      } catch (err) {
        const invalid =
          getApiErrorDetail(err)?.code === "INVALID_CURRENT_PASSWORD";
        return {
          status: "failed",
          reason: invalid ? "invalid_password" : "unknown",
          error: err,
        };
      }

      try {
        await revokeCredential.mutateAsync({
          userUuid: accountId,
          authCredentialUuid: input.authCredentialUuid,
          data: { signature: proof },
        });
      } catch (err) {
        if (!isAlreadyGone(err)) {
          const lastMethod =
            getApiErrorDetail(err)?.code === "CANNOT_REVOKE_LAST_AUTH_METHOD";
          return {
            status: "failed",
            reason: lastMethod ? "last_method" : "unknown",
            error: err,
          };
        }
      }

      // The passkey this browser created: also tell the authenticator it is
      // gone, so it leaves the device/password manager (where supported).
      let removedFromDevice = false;
      const hint = usePasskeyStore.getState().hints[accountId];
      if (hint?.credentialUuid === input.authCredentialUuid) {
        if (hint.webauthnCredentialId && hint.rpId) {
          removedFromDevice = await signalPasskeyRemoved({
            rpId: hint.rpId,
            credentialId: hint.webauthnCredentialId,
          });
        }
        clearHint(accountId);
      }
      invalidateList();
      return { status: "ok", removedFromDevice };
    },
    [accountId, clearHint, invalidateList, revokeCredential, verifyPassword]
  );

  return {
    list,
    items: list.data?.data.items ?? [],
    enroll,
    revoke,
    isEnrolling:
      verifyPassword.isPending ||
      beginRegistration.isPending ||
      finishRegistration.isPending,
    isRevoking: revokeCredential.isPending,
  };
}
