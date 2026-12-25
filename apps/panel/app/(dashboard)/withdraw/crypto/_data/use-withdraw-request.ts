"use client";

import { useCallback, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import {
  useApiRouterTypeCRYPTOConfirmWithdrawNormalized,
  useApiRouterTypeCRYPTORequestWithdrawSerialized,
} from "@narbit/data";
import { extractApiErrorMessage } from "@/lib/api/error-message";
import {
  invalidateCryptoWithdrawHistory,
  invalidateUserBalances,
  invalidateUserLimitations,
} from "@/lib/api";
import { useLatestRef } from "../../../_shared/crypto-flow/use-latest-ref";
import { messages } from "./messages";
import { buildRequestWithdrawBody } from "./request-withdraw";
import type {
  CryptoWithdrawDraft,
  CryptoWithdrawPendingRequest,
  WithdrawMutationStatus,
} from "./types";

interface UseWithdrawRequestArgs {
  userUuid: string;
  /** Latest draft; read through a ref so the actions stay referentially stable. */
  draft: CryptoWithdrawDraft;
  onPendingRequest: (pending: CryptoWithdrawPendingRequest) => void;
  clearPendingRequest: () => void;
  /** Fired once the withdraw is accepted, before navigating to the result. */
  onConfirmed: () => void;
}

export interface WithdrawRequestLifecycle {
  requestWithdraw: () => Promise<boolean>;
  resendOtp: () => Promise<boolean>;
  confirmWithdraw: (totpCode: string) => Promise<boolean>;
  invalidatePendingRequest: () => void;
  resetRequestErrors: () => void;
  request: {
    status: WithdrawMutationStatus;
    errorMessage: string | null;
  };
  confirm: {
    status: WithdrawMutationStatus;
    errorMessage: string | null;
  };
}

/**
 * Owns the request → OTP → confirm mutation lifecycle for a crypto withdraw.
 * The provider composes this; it does not re-implement it.
 */
export function useWithdrawRequest({
  userUuid,
  draft,
  onPendingRequest,
  clearPendingRequest,
  onConfirmed,
}: UseWithdrawRequestArgs): WithdrawRequestLifecycle {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [requestError, setRequestError] = useState<string | null>(null);
  const [confirmError, setConfirmError] = useState<string | null>(null);

  const draftRef = useLatestRef(draft);
  const userUuidRef = useLatestRef(userUuid);
  const onPendingRequestRef = useLatestRef(onPendingRequest);
  const clearPendingRequestRef = useLatestRef(clearPendingRequest);
  const onConfirmedRef = useLatestRef(onConfirmed);

  const requestMutation = useApiRouterTypeCRYPTORequestWithdrawSerialized();
  const confirmMutation = useApiRouterTypeCRYPTOConfirmWithdrawNormalized();
  const { mutateAsync: mutateRequest } = requestMutation;
  const { mutateAsync: mutateConfirm } = confirmMutation;
  const {
    isError: requestIsError,
    isPending: requestIsPending,
    isSuccess: requestIsSuccess,
  } = requestMutation;
  const {
    isError: confirmIsError,
    isPending: confirmIsPending,
    isSuccess: confirmIsSuccess,
  } = confirmMutation;

  const runRequestWithdraw = useCallback(async (): Promise<boolean> => {
    const uuid = userUuidRef.current;
    if (!uuid) return false;
    const body = buildRequestWithdrawBody(draftRef.current);
    if (!body) return false;
    setRequestError(null);
    try {
      const response = await mutateRequest({ userUuid: uuid, data: body });
      onPendingRequestRef.current({
        signature: response.data.signature,
        nonce_code: response.data.nonce_code,
        expires_in: response.data.expires_in,
      });
      return true;
    } catch (error) {
      setRequestError(
        extractApiErrorMessage(error, messages.confirm.requestError)
      );
      return false;
    }
  }, [draftRef, mutateRequest, onPendingRequestRef, userUuidRef]);

  const requestWithdraw = useCallback(
    () => runRequestWithdraw(),
    [runRequestWithdraw]
  );

  const resendOtp = useCallback(
    () => runRequestWithdraw(),
    [runRequestWithdraw]
  );

  const confirmWithdraw = useCallback(
    async (totpCode: string): Promise<boolean> => {
      const uuid = userUuidRef.current;
      const pending = draftRef.current.pendingRequest;
      if (!uuid || !pending) return false;
      setConfirmError(null);
      try {
        const response = await mutateConfirm({
          userUuid: uuid,
          data: {
            signature: pending.signature,
            totp_code: totpCode,
            nonce_code: pending.nonce_code,
          },
        });
        const uuidResult = response.data.crypto_withdraw_uuid;
        // The confirm debits the wallet, so every ledger read is stale: the
        // withdraw form's own balance, the wallet page, the header wallet menu,
        // the dashboard portfolio card. The withdraw also consumes daily
        // allowance, and it adds a row the history list does not have yet.
        // Not awaited — the result page renders none of these, and awaiting
        // would delay the navigation behind refetches this screen throws away.
        void invalidateUserBalances(queryClient, uuid);
        void invalidateUserLimitations(queryClient, uuid);
        void invalidateCryptoWithdrawHistory(queryClient, uuid);
        onConfirmedRef.current();
        router.push(`/withdraw/crypto/result/${uuidResult}`);
        return true;
      } catch (error) {
        setConfirmError(
          extractApiErrorMessage(error, messages.otp.confirmError)
        );
        return false;
      }
    },
    [draftRef, mutateConfirm, onConfirmedRef, queryClient, router, userUuidRef]
  );

  // The signature/nonce pair expires server-side. Drop it locally when its
  // window closes so confirm cannot be attempted against a dead request.
  const invalidatePendingRequest = useCallback(() => {
    clearPendingRequestRef.current();
  }, [clearPendingRequestRef]);

  const resetRequestErrors = useCallback(() => {
    setRequestError(null);
    setConfirmError(null);
  }, []);

  const hasPendingRequest = draft.pendingRequest !== null;

  const requestStatus: WithdrawMutationStatus = requestIsPending
    ? "pending"
    : requestIsError || requestError
      ? "error"
      : requestIsSuccess && hasPendingRequest
        ? "success"
        : "idle";

  const confirmStatus: WithdrawMutationStatus = confirmIsPending
    ? "pending"
    : confirmIsError || confirmError
      ? "error"
      : confirmIsSuccess
        ? "success"
        : "idle";

  // Kept as memoized objects so the provider's context value stays stable
  // across renders where neither status nor error changed.
  const request = useMemo(
    () => ({ status: requestStatus, errorMessage: requestError }),
    [requestError, requestStatus]
  );
  const confirm = useMemo(
    () => ({ status: confirmStatus, errorMessage: confirmError }),
    [confirmError, confirmStatus]
  );

  return {
    requestWithdraw,
    resendOtp,
    confirmWithdraw,
    invalidatePendingRequest,
    resetRequestErrors,
    request,
    confirm,
  };
}
