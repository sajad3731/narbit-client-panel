"use client";

import { useCallback, useMemo } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useApiRouterTypeUSERGetUser,
  getApiRouterTypeUSERGetUserQueryKey,
  KYCLevelType,
} from "@narbit/data";
import { formatPhoneNumberForDisplay } from "@narbit/utils";
import moment from "jalali-moment";
import { useAuthStore } from "@/lib/auth";
import { getStoredUserUuid } from "@/lib/auth/mobile-bridge";
import { getProfileKycCta, getProfileKycStatus } from "./kyc-status";

/**
 * Returns a callback that invalidates the current user's info query, forcing a
 * refetch. Call this after any verification/KYC mutation so the rest of the app
 * (dashboard alert, KYC cards, verification guard, …) sees the new state
 * instead of a stale snapshot.
 */
export function useInvalidateProfileUser() {
  const queryClient = useQueryClient();
  const authUser = useAuthStore((s) => s.user);

  return useCallback(() => {
    const userUuid = authUser?.id ?? getStoredUserUuid() ?? "";
    return queryClient.invalidateQueries({
      queryKey: getApiRouterTypeUSERGetUserQueryKey(userUuid),
    });
  }, [queryClient, authUser?.id]);
}

const KYC_LABELS: Record<KYCLevelType, { fa: string; en: string }> = {
  [KYCLevelType.ZEROTH]: { fa: "بدون احراز هویت", en: "No verification" },
  [KYCLevelType.BASIC]: { fa: "پایه", en: "Basic" },
  [KYCLevelType.ONE]: { fa: "سطح یک", en: "Level 1" },
  [KYCLevelType.TWO]: { fa: "سطح دو", en: "Level 2" },
  [KYCLevelType.LEGAL]: { fa: "حساب سازمانی", en: "Organizational Account" },
  [KYCLevelType.VIP]: { fa: "ویژه", en: "VIP" },
};

/**
 * Centralized hook that returns current user + derived display values.
 * React Query deduplicates the request across consumers, so using this
 * in layout + child pages does not trigger duplicate network calls.
 */
export function useProfileUser() {
  const authUser = useAuthStore((s) => s.user);
  const userUuid = authUser?.id ?? getStoredUserUuid() ?? "";

  const query = useApiRouterTypeUSERGetUser(userUuid, {
    query: {
      queryKey: getApiRouterTypeUSERGetUserQueryKey(userUuid),
      // User info (KYC level, assess statuses, …) changes as the user moves
      // through verification flows, so treat it as always-stale: a fresh mount
      // or an explicit invalidation (see useInvalidateProfileUser) refetches it.
      //
      // NOTE: do NOT add `refetchOnMount: 'always'` here. This hook is mounted
      // in many always-present places (header, dashboard cards, …); 'always'
      // forces a refetch on every mount/remount and floods the API with
      // GetUser requests. `staleTime: 0` already refetches stale data on mount.
      staleTime: 0,
    },
  });

  const apiUser = query.data?.data;

  const derived = useMemo(() => {
    const fullName =
      [apiUser?.first_name, apiUser?.last_name].filter(Boolean).join(" ") ||
      "اطلاعات کاربری";
    const phoneNumberRaw = apiUser?.phone_number ?? "";
    const phoneNumber = phoneNumberRaw
      ? formatPhoneNumberForDisplay(phoneNumberRaw)
      : "—";
    const email = apiUser?.email ?? "";
    const nationalCode = apiUser?.national_code ?? "—";
    const birthday = apiUser?.date_of_birth
      ? moment(apiUser.date_of_birth).locale("fa").format("jYYYY/jMM/jDD")
      : "—";
    const address = apiUser?.kyc_info?.address ?? "";
    const kycLevel = apiUser?.kyc_level_type ?? KYCLevelType.BASIC;
    const kycLabelFa = KYC_LABELS[kycLevel]?.fa ?? kycLevel;
    const kycLabelEn = KYC_LABELS[kycLevel]?.en ?? "";
    const emailVerificationStatusType = apiUser?.email_verification_status_type;
    const kycStatus = getProfileKycStatus(kycLevel, apiUser?.kyc_info);

    return {
      fullName,
      phoneNumber,
      phoneNumberRaw,
      email,
      nationalCode,
      birthday,
      address,
      kycLevel,
      kycLabelFa,
      kycLabelEn,
      kycStatus,
      kycCta: getProfileKycCta(kycStatus),
      emailVerificationStatusType,
      kycInfo: apiUser?.kyc_info,
    };
  }, [apiUser]);

  return {
    userUuid,
    apiUser,
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: query.refetch,
    ...derived,
  };
}
