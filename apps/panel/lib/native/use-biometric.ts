"use client";

/**
 * Biometric-login state for the security surfaces and the sign-in button.
 *
 * Outside the app WebView every field is inert (`isSupported: false`), which is
 * what keeps the feature off the website.
 *
 * The device record (`getBiometricCredential`) says a key is enrolled here.
 * When `userUuid` is passed, that record is checked against
 * `GET /users/{uuid}/credentials` filtered by this `credentialUuid`. If that
 * row is no longer active, the device key is deleted. The list is queried
 * per credential id: the panel cache keeps the previous search for 60s, and
 * reading it after a revoke would treat the new registration as missing and
 * delete the key that was just saved. The login screen omits `userUuid` (the
 * visitor is signed out) and trusts the device record alone. `credentialId`
 * is the public-key hash and is not compared here.
 */

import { useCallback, useEffect, useMemo, useRef } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ActivationStatusType, CredentialType } from "@narbit/data/model";
import {
  getApiRouterTypeAUTHENTICATIONSearchAuthCredentialsQueryKey,
  useApiRouterTypeAUTHENTICATIONSearchAuthCredentials,
} from "@narbit/data/hooks/authentication";
import {
  BIOMETRIC_UNAVAILABLE,
  getBiometricCapability,
  getBiometricCopy,
  getStoredBiometricCredential,
  removeBiometricCredential,
  type BiometricCapability,
  type BiometricCopy,
  type StoredBiometricCredential,
} from "./biometric";
import { useIsNativeApp } from "./use-native-app";

const CAPABILITY_QUERY_KEY = ["native-biometric-capability"] as const;

export const biometricCredentialQueryKey = (userUuid?: string | null) =>
  ["native-biometric-credential", userUuid || null] as const;

export interface UseBiometricResult {
  /** Inside the app WebView. */
  isNativeApp: boolean;
  /** Inside the app, sensor enrolled, and the shell can sign with a key. */
  isSupported: boolean;
  /** Still asking the shell about the sensor or the stored credential. */
  isLoading: boolean;
  capability: BiometricCapability;
  /** Persian copy matching the sensor (fingerprint vs face). */
  copy: BiometricCopy;
  /** This device has both credential ids cached for the current filter. */
  isEnabled: boolean;
  credential: StoredBiometricCredential | null;
  /** Re-read the device record after enable, disable, or a rejected login. */
  invalidate: () => void;
}

export function useBiometric(userUuid?: string | null): UseBiometricResult {
  const isNativeApp = useIsNativeApp();
  const queryClient = useQueryClient();
  const accountId = userUuid || null;

  const capabilityQuery = useQuery({
    queryKey: CAPABILITY_QUERY_KEY,
    queryFn: getBiometricCapability,
    enabled: isNativeApp,
    staleTime: Infinity,
  });

  const credentialQuery = useQuery({
    queryKey: biometricCredentialQueryKey(accountId),
    queryFn: () =>
      getStoredBiometricCredential(
        accountId ? { userUuid: accountId } : undefined
      ),
    enabled: isNativeApp,
    staleTime: Infinity,
  });

  const capability = isNativeApp
    ? (capabilityQuery.data ?? BIOMETRIC_UNAVAILABLE)
    : BIOMETRIC_UNAVAILABLE;
  const credential = isNativeApp ? (credentialQuery.data ?? null) : null;

  const deviceUuid = credential?.deviceUuid ?? null;
  const credentialUuid = credential?.credentialUuid ?? null;
  const searchParams = useMemo(
    () => ({
      credential_types: [CredentialType.NATIVE_BIOMETRIC],
      ...(deviceUuid ? { device_uuid: deviceUuid } : {}),
      ...(credentialUuid ? { credential_uuid: credentialUuid } : {}),
    }),
    [credentialUuid, deviceUuid]
  );

  // Signed-in only. A 401 here would be the login screen, which does not pass
  // a user id, so the query stays disabled there. `staleTime: 0` overrides the
  // panel default (60s) so a revoke is not hidden behind the previous list.
  const search = useApiRouterTypeAUTHENTICATIONSearchAuthCredentials(
    accountId ?? "",
    searchParams,
    {
      query: {
        queryKey: getApiRouterTypeAUTHENTICATIONSearchAuthCredentialsQueryKey(
          accountId ?? "",
          searchParams
        ),
        enabled: Boolean(isNativeApp && accountId && credential),
        staleTime: 0,
      },
    }
  );

  const dropped = useRef<string | null>(null);

  useEffect(() => {
    if (!accountId || !credential || !search.isSuccess || search.isFetching) {
      return;
    }
    const items = search.data?.data.items ?? [];
    const stillActive = items.some(
      (item) =>
        item.auth_credential_uuid === credential.credentialUuid &&
        item.status_type === ActivationStatusType.ACTIVE
    );
    if (stillActive) return;
    if (dropped.current === credential.credentialUuid) return;
    dropped.current = credential.credentialUuid;
    void removeBiometricCredential({ userUuid: accountId }).finally(() => {
      void queryClient.invalidateQueries({
        queryKey: ["native-biometric-credential"],
      });
    });
  }, [
    accountId,
    credential,
    queryClient,
    search.data,
    search.isFetching,
    search.isSuccess,
  ]);

  const invalidate = useCallback(() => {
    void queryClient.invalidateQueries({
      queryKey: ["native-biometric-credential"],
    });
    void queryClient.invalidateQueries({ queryKey: CAPABILITY_QUERY_KEY });
  }, [queryClient]);

  const isLoading =
    isNativeApp && (capabilityQuery.isLoading || credentialQuery.isLoading);

  return {
    isNativeApp,
    isSupported:
      isNativeApp && capability.isAvailable && capability.supportsKeys,
    isLoading,
    capability,
    copy: getBiometricCopy(capability.kind),
    isEnabled: credential !== null,
    credential,
    invalidate,
  };
}
