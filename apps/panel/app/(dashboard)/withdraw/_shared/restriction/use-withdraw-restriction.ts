"use client";

import { useEffect } from "react";
import {
  type RestrictionReasonType,
  useApiRouterTypeUSERGetRestrictionStatus,
} from "@narbit/data";
import { useProfileUser } from "@/components/profile";

interface WithdrawRestrictionState {
  isRestricted: boolean;
  reasonType: RestrictionReasonType | null;
  expiresAt: string | null;
}

/**
 * Restriction status for the current user (GET /users/{uuid}/restrictions/status).
 *
 * The countdown shown in the restriction sheet is derived from `expires_at`;
 * `remaining_seconds` is intentionally ignored because it can be 0 while
 * `is_restricted` is still true. When the restriction window ends, the status
 * is refetched so `is_restricted` flips off without a reload.
 */
export function useWithdrawRestriction(): WithdrawRestrictionState {
  const { userUuid } = useProfileUser();
  const { data, refetch } = useApiRouterTypeUSERGetRestrictionStatus(userUuid);

  const status = data?.data;
  const isRestricted = status?.is_restricted ?? false;
  const reasonType = status?.reason_type ?? null;
  const expiresAt = status?.expires_at ?? null;

  useEffect(() => {
    if (!isRestricted || !expiresAt) return;
    const remainingMs = Date.parse(expiresAt) - Date.now();
    if (Number.isNaN(remainingMs) || remainingMs <= 0) return;
    // Small buffer so the backend has flipped the flag by the time we refetch.
    const timeout = setTimeout(() => void refetch(), remainingMs + 1000);
    return () => clearTimeout(timeout);
  }, [isRestricted, expiresAt, refetch]);

  return { isRestricted, reasonType, expiresAt };
}
