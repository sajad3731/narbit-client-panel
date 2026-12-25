"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  type CurrencyType,
  KYCLevelType,
  useApiRouterTypeCRYPTOGetWithdrawOptionsNormalized,
  useApiRouterTypeFIATGetUserLimitationsNormalized,
  type WithdrawCurrencyOptionNormalized,
  type WithdrawNetworkOptionNormalized,
} from "@narbit/data";
import {
  formatNumberWithCommas,
  isUnlimitedLimit,
  type Irt,
} from "@narbit/utils";
import { useProfileUser } from "@/components/profile";
import { extractApiErrorMessage } from "@/lib/api/error-message";
import { useBackStack } from "@/lib/back-stack";
import { useLatestRef } from "../../../_shared/crypto-flow/use-latest-ref";
import {
  clearSessionDraft,
  readSessionDraft,
  sessionDraftScope,
  writeSessionDraft,
} from "../../../_shared/crypto-flow/session-draft";
import { replaceWizardUrl } from "../../../_shared/crypto-flow/url-state";
import { messages } from "../_data/messages";
import { useWithdrawMeta } from "../_data/use-withdraw-meta";
import { useWithdrawRequest } from "../_data/use-withdraw-request";
import {
  amountFromPercent,
  canProceedCurrency,
  canProceedNetwork,
  findCurrencyOption,
  hasWithdrawableBalance,
  isCurrencyWithdrawable,
  resolveWithdrawDeepLink,
  toNetworkSelection,
  withdrawableNetworksForCurrency,
  withdrawStepToParam,
} from "../_data/withdraw-options";
import {
  EMPTY_DRAFT,
  type CryptoWithdrawDraft,
  type CryptoWithdrawPendingRequest,
  type CryptoWithdrawStepId,
  type WithdrawMutationStatus,
} from "../_data/types";

interface CryptoWithdrawMeta {
  options: {
    items: WithdrawCurrencyOptionNormalized[];
    isLoading: boolean;
    isError: boolean;
    errorMessage: string | null;
    refetch: () => void;
    /** No userUuid → the query never runs; render a reason, not a spinner. */
    isProfileUnavailable: boolean;
    isWithdrawEnabled: boolean;
    dailyWithdrawCapIrt: Irt | null;
    dailyRemainingIrt: Irt | null;
    isDailyCapUnlimited: boolean;
  };
  selectedCurrency: WithdrawCurrencyOptionNormalized | null;
  availableBalance: string | null;
  balanceValueIrt: Irt | null;
  fee: string | null;
  minWithdraw: string | null;
  finalAmount: string;
  amountError: string | null;
  addressError: string | null;
  tagError: string | null;
  showFormErrors: boolean;
  isDailyLimited: boolean;
  isLowBalance: boolean;
  /**
   * Profile or options still loading on first mount, before the deep link and
   * the low-balance gate have picked a step. Render a skeleton, not a step.
   */
  isInitializing: boolean;
  isKycNeeded: boolean;
  requiresDestinationTag: boolean;
  canProceedCurrency: boolean;
  canProceedNetwork: boolean;
  canSubmitWithdraw: boolean;
  phoneNumber: string;
  request: {
    status: WithdrawMutationStatus;
    errorMessage: string | null;
  };
  confirm: {
    status: WithdrawMutationStatus;
    errorMessage: string | null;
  };
}

interface CryptoWithdrawActions {
  selectCurrency: (currency: CurrencyType) => void;
  selectNetwork: (network: WithdrawNetworkOptionNormalized) => void;
  setAmount: (displayAmount: string) => void;
  setAmountFromPercent: (percent: number) => void;
  setDestinationAddress: (address: string) => void;
  setDestinationTag: (tag: string) => void;
  attemptSubmitWithdrawDetail: () => boolean;
  goNext: () => void;
  goBack: () => void;
  reset: () => void;
  requestWithdraw: () => Promise<boolean>;
  confirmWithdraw: (totpCode: string) => Promise<boolean>;
  resendOtp: () => Promise<boolean>;
  invalidatePendingRequest: () => void;
  dismissWithdrawLimit: () => void;
  dismissKycModal: () => void;
}

interface CryptoWithdrawStateValue {
  state: CryptoWithdrawDraft;
  meta: CryptoWithdrawMeta;
  ui: {
    isWithdrawLimitOpen: boolean;
    isKycModalOpen: boolean;
  };
}

/**
 * Two contexts, deliberately: the draft changes on every keystroke, the action
 * object never does. Components that only dispatch subscribe to the actions
 * context and stay out of those re-renders.
 */
const CryptoWithdrawStateContext =
  createContext<CryptoWithdrawStateValue | null>(null);

const CryptoWithdrawActionsContext =
  createContext<CryptoWithdrawActions | null>(null);

interface CryptoWithdrawProviderProps {
  children: React.ReactNode;
  initialCurrency?: string | null;
  initialChain?: string | null;
  initialStep?: string | null;
}

/**
 * Amount, destination address and tag are restored per tab, never from the URL
 * — see `_shared/crypto-flow/session-draft.ts`.
 */
const SESSION_KEY = "narbit:withdraw-crypto:draft";

interface PersistedWithdrawFields {
  amount: string;
  destinationAddress: string;
  destinationTag: string | null;
}

export function CryptoWithdrawProvider({
  children,
  initialCurrency,
  initialChain,
  initialStep,
}: CryptoWithdrawProviderProps) {
  const router = useRouter();
  const { goBack: backInStack } = useBackStack();
  const {
    userUuid,
    phoneNumber,
    kycLevel,
    isLoading: isLoadingProfile,
  } = useProfileUser();
  const [draft, setDraft] = useState<CryptoWithdrawDraft>(EMPTY_DRAFT);
  const [isWithdrawLimitOpen, setIsWithdrawLimitOpen] = useState(false);
  const [showFormErrors, setShowFormErrors] = useState(false);
  const draftRef = useLatestRef(draft);

  const hasProfile = Boolean(userUuid);

  const optionsQuery = useApiRouterTypeCRYPTOGetWithdrawOptionsNormalized(
    userUuid,
    undefined,
    {
      query: {
        enabled: hasProfile,
      },
    }
  );

  const { data: limitationsResponse } =
    useApiRouterTypeFIATGetUserLimitationsNormalized(userUuid, {
      query: { enabled: hasProfile },
    });

  // Destructure the primitives the context actually reads. The query object
  // itself is a new reference on every render, so keeping it in a dependency
  // list would defeat every memo below.
  const {
    data: optionsResponse,
    error: optionsError,
    isError: optionsIsError,
    isPending: optionsIsPending,
    isSuccess: optionsIsSuccess,
    refetch: optionsRefetch,
  } = optionsQuery;

  const refetchOptions = useCallback(() => {
    void optionsRefetch();
  }, [optionsRefetch]);

  const optionsErrorMessage = optionsIsError
    ? extractApiErrorMessage(optionsError, messages.currency.error)
    : null;

  const optionsData = optionsResponse?.data;
  const items = useMemo(() => optionsData?.items ?? [], [optionsData?.items]);
  const isWithdrawEnabled = optionsData?.is_withdraw_enabled ?? true;
  const dailyRemainingIrt = optionsData?.daily_remaining_value_in_irt ?? null;
  const dailyWithdrawCapIrt =
    optionsData?.daily_withdraw_cap_value_in_irt ?? null;
  const cryptoMaximumWithdrawIrt =
    limitationsResponse?.data?.crypto_maximum_withdraw_amount_24h_irt ?? null;
  const isDailyCapUnlimited =
    isUnlimitedLimit(cryptoMaximumWithdrawIrt) ||
    isUnlimitedLimit(dailyWithdrawCapIrt) ||
    isUnlimitedLimit(dailyRemainingIrt);
  const remainingForDailyChecks = isDailyCapUnlimited
    ? null
    : dailyRemainingIrt;

  const isKycNeeded =
    !isLoadingProfile &&
    (kycLevel === KYCLevelType.BASIC || kycLevel === KYCLevelType.ZEROTH);

  const isLowBalance = optionsIsSuccess && !hasWithdrawableBalance(items);
  const itemsRef = useLatestRef(items);

  const setPendingRequest = useCallback(
    (pending: CryptoWithdrawPendingRequest) => {
      setDraft((prev) => ({ ...prev, pendingRequest: pending }));
    },
    []
  );

  const clearPendingRequest = useCallback(() => {
    setDraft((prev) =>
      prev.pendingRequest === null ? prev : { ...prev, pendingRequest: null }
    );
  }, []);

  // The draft is only worth keeping until the withdraw is accepted.
  const handleConfirmed = useCallback(() => {
    clearSessionDraft(SESSION_KEY);
  }, []);

  const lifecycle = useWithdrawRequest({
    userUuid,
    draft,
    onPendingRequest: setPendingRequest,
    clearPendingRequest,
    onConfirmed: handleConfirmed,
  });
  const {
    requestWithdraw,
    resendOtp,
    confirmWithdraw,
    invalidatePendingRequest,
    resetRequestErrors,
    request,
    confirm,
  } = lifecycle;

  const derived = useWithdrawMeta({
    draft,
    items,
    dailyRemainingIrt: remainingForDailyChecks,
  });

  // Gates and the deep link are resolved together during render, the moment
  // the options query settles. No queueMicrotask, no sync effect: the draft is
  // adjusted in the same commit the data arrives in, so step 1 never flashes
  // before the gate or the deep link applies.
  const [isEntryResolved, setIsEntryResolved] = useState(false);
  const [isDeepLinkUnavailable, setIsDeepLinkUnavailable] = useState(false);

  if (!isEntryResolved && optionsIsSuccess) {
    setIsEntryResolved(true);

    if (!isWithdrawEnabled) {
      setIsWithdrawLimitOpen(true);
    }

    if (isLowBalance) {
      setDraft((prev) => ({ ...prev, step: "zero" }));
    } else if (isWithdrawEnabled) {
      const resolved = resolveWithdrawDeepLink(
        items,
        initialCurrency,
        initialChain,
        initialStep
      );
      if (resolved.currency) {
        const { currency, network, step } = resolved;
        // Restore the typed fields only when they belong to this exact
        // coin/network — a link for another asset must not carry an address
        // over from a previous attempt.
        const persisted = readSessionDraft<PersistedWithdrawFields>(
          SESSION_KEY,
          sessionDraftScope(currency, network?.chain ?? null)
        );
        setDraft((prev) => ({
          ...prev,
          currency,
          network,
          amount: persisted?.amount ?? "",
          destinationAddress: persisted?.destinationAddress ?? "",
          destinationTag: persisted?.destinationTag ?? null,
          pendingRequest: null,
          step,
        }));
      } else if (resolved.isUnavailable) {
        setIsDeepLinkUnavailable(true);
      }
    }
  }

  const isInitializing =
    !isEntryResolved &&
    !optionsIsError &&
    (isLoadingProfile || (hasProfile && optionsIsPending));

  useEffect(() => {
    if (!isDeepLinkUnavailable) return;
    toast.error(messages.deepLinkUnavailable);
  }, [isDeepLinkUnavailable]);

  // Mirror the selection into the query string so a refresh restores the
  // wizard and the URL is shareable. history.replaceState, not router.replace:
  // no RSC round trip, and one history entry for the whole flow.
  useEffect(() => {
    if (!isEntryResolved) return;
    replaceWizardUrl({
      currency: draft.currency,
      chain: draft.network?.chain ?? null,
      step: draft.step === "zero" ? null : withdrawStepToParam(draft.step),
    });
  }, [draft.currency, draft.network?.chain, draft.step, isEntryResolved]);

  // The typed fields ride along in sessionStorage, scoped to the selection.
  useEffect(() => {
    if (!isEntryResolved) return;
    if (!draft.currency) return;
    writeSessionDraft<PersistedWithdrawFields>(
      SESSION_KEY,
      sessionDraftScope(draft.currency, draft.network?.chain ?? null),
      {
        amount: draft.amount,
        destinationAddress: draft.destinationAddress,
        destinationTag: draft.destinationTag,
      }
    );
  }, [
    draft.amount,
    draft.currency,
    draft.destinationAddress,
    draft.destinationTag,
    draft.network?.chain,
    isEntryResolved,
  ]);

  const selectCurrency = useCallback(
    (currency: CurrencyType) => {
      // Inactive, or the balance is below every network's minimum.
      const option = findCurrencyOption(itemsRef.current, currency);
      if (!option || !isCurrencyWithdrawable(option)) return;
      // Re-picking the same coin keeps what the user already typed.
      if (draftRef.current.currency === currency) return;
      setShowFormErrors(false);
      resetRequestErrors();
      // Changing the currency from the detail step would otherwise leave the
      // fee, minimum and address validation with no network to read. Fall back
      // to the first withdrawable network, same rule the deep link uses.
      const isOnDetailStep = draftRef.current.step === "withdraw_detail";
      const fallback = isOnDetailStep
        ? (withdrawableNetworksForCurrency(itemsRef.current, currency)[0] ??
          null)
        : null;

      setDraft((prev) => ({
        ...prev,
        currency,
        network: fallback ? toNetworkSelection(fallback) : null,
        // A new coin means a new form: the amount, address and tag typed for
        // the previous one are not valid for this one.
        amount: "",
        destinationAddress: "",
        destinationTag: null,
        pendingRequest: null,
      }));
    },
    [draftRef, itemsRef, resetRequestErrors]
  );

  const selectNetwork = useCallback(
    (networkOption: WithdrawNetworkOptionNormalized) => {
      const network = toNetworkSelection(networkOption);
      // Re-picking the same network keeps what the user already typed, but
      // still takes the fresh fee and minimum.
      if (draftRef.current.network?.chain === network.chain) {
        setDraft((prev) => ({ ...prev, network }));
        return;
      }
      setShowFormErrors(false);
      resetRequestErrors();
      // An address (and tag) for one chain is wrong on another, and fee and
      // minimum change with the network, so start the form over.
      setDraft((prev) => ({
        ...prev,
        network,
        amount: "",
        destinationAddress: "",
        destinationTag: null,
        pendingRequest: null,
      }));
    },
    [draftRef, resetRequestErrors]
  );

  const setAmount = useCallback((displayAmount: string) => {
    setDraft((prev) => ({
      ...prev,
      amount: displayAmount,
      pendingRequest: null,
    }));
  }, []);

  const availableBalanceRef = useLatestRef(derived.availableBalance);

  const setAmountFromPercent = useCallback(
    (percent: number) => {
      const availableBalance = availableBalanceRef.current;
      if (!availableBalance) {
        setDraft((prev) => ({ ...prev, amount: "", pendingRequest: null }));
        return;
      }
      const raw = amountFromPercent(availableBalance, percent);
      setDraft((prev) => ({
        ...prev,
        amount: raw ? formatNumberWithCommas(raw) : "",
        pendingRequest: null,
      }));
    },
    [availableBalanceRef]
  );

  const setDestinationAddress = useCallback((address: string) => {
    setDraft((prev) => ({
      ...prev,
      destinationAddress: address,
      pendingRequest: null,
    }));
  }, []);

  const setDestinationTag = useCallback((tag: string) => {
    setDraft((prev) => ({
      ...prev,
      destinationTag: tag,
      pendingRequest: null,
    }));
  }, []);

  const canSubmitRef = useLatestRef(derived.canSubmitWithdraw);

  const attemptSubmitWithdrawDetail = useCallback(() => {
    setShowFormErrors(true);
    return canSubmitRef.current;
  }, [canSubmitRef]);

  const goNext = useCallback(() => {
    const draftNow = draftRef.current;
    switch (draftNow.step) {
      case "zero":
        return;
      case "currency": {
        if (!canProceedCurrency(draftNow)) return;
        setDraft((prev) => ({ ...prev, step: "network" }));
        return;
      }
      case "network": {
        if (!canProceedNetwork(draftNow, availableBalanceRef.current)) return;
        setDraft((prev) => ({ ...prev, step: "withdraw_detail" }));
        return;
      }
      case "withdraw_detail":
        return;
      default: {
        const _exhaustive: never = draftNow.step;
        void _exhaustive;
      }
    }
  }, [availableBalanceRef, draftRef]);

  const goBack = useCallback(() => {
    const step = draftRef.current.step;
    switch (step) {
      case "zero":
      case "currency":
        void backInStack("/wallet");
        return;
      case "network":
        setShowFormErrors(false);
        setDraft((prev) => ({ ...prev, step: "currency" }));
        return;
      case "withdraw_detail":
        setShowFormErrors(false);
        setDraft((prev) => ({ ...prev, step: "network" }));
        return;
      default: {
        const _exhaustive: never = step;
        void _exhaustive;
      }
    }
  }, [draftRef, backInStack]);

  const reset = useCallback(() => {
    clearSessionDraft(SESSION_KEY);
    setDraft(EMPTY_DRAFT);
    setShowFormErrors(false);
    resetRequestErrors();
  }, [resetRequestErrors]);

  // The withdrawal-restriction gate blocks the whole flow and cannot be
  // dismissed in place: its only action sends the user back to the dashboard.
  const dismissWithdrawLimit = useCallback(() => {
    router.push("/");
  }, [router]);

  // The KYC gate blocks the whole flow, so dismissing it has to lead somewhere:
  // send the user back to the wallet rather than closing onto a dead screen.
  const dismissKycModal = useCallback(() => {
    router.replace("/wallet");
  }, [router]);

  const actions = useMemo<CryptoWithdrawActions>(
    () => ({
      selectCurrency,
      selectNetwork,
      setAmount,
      setAmountFromPercent,
      setDestinationAddress,
      setDestinationTag,
      attemptSubmitWithdrawDetail,
      goNext,
      goBack,
      reset,
      requestWithdraw,
      confirmWithdraw,
      resendOtp,
      invalidatePendingRequest,
      dismissWithdrawLimit,
      dismissKycModal,
    }),
    [
      attemptSubmitWithdrawDetail,
      confirmWithdraw,
      dismissKycModal,
      dismissWithdrawLimit,
      goBack,
      goNext,
      invalidatePendingRequest,
      requestWithdraw,
      resendOtp,
      reset,
      selectCurrency,
      selectNetwork,
      setAmount,
      setAmountFromPercent,
      setDestinationAddress,
      setDestinationTag,
    ]
  );

  const stateValue = useMemo<CryptoWithdrawStateValue>(
    () => ({
      state: draft,
      meta: {
        options: {
          items,
          // A disabled query stays `isPending` forever; only report loading
          // while it can actually resolve. The profile itself loading is not
          // "unavailable" yet.
          isLoading: isLoadingProfile || (hasProfile && optionsIsPending),
          isProfileUnavailable: !isLoadingProfile && !hasProfile,
          isError: optionsIsError,
          errorMessage: optionsErrorMessage,
          refetch: refetchOptions,
          isWithdrawEnabled,
          dailyWithdrawCapIrt,
          dailyRemainingIrt,
          isDailyCapUnlimited,
        },
        selectedCurrency: derived.selectedCurrency,
        availableBalance: derived.availableBalance,
        balanceValueIrt: derived.balanceValueIrt,
        fee: derived.fee,
        minWithdraw: derived.minWithdraw,
        finalAmount: derived.finalAmount,
        amountError: derived.amountError,
        addressError: derived.addressError,
        tagError: derived.tagError,
        showFormErrors,
        isDailyLimited: derived.isDailyLimited,
        isLowBalance,
        isInitializing,
        isKycNeeded,
        requiresDestinationTag: derived.requiresDestinationTag,
        canProceedCurrency: canProceedCurrency(draft),
        canProceedNetwork: canProceedNetwork(draft, derived.availableBalance),
        canSubmitWithdraw: derived.canSubmitWithdraw,
        phoneNumber,
        request,
        confirm,
      },
      ui: {
        isWithdrawLimitOpen,
        isKycModalOpen: isKycNeeded,
      },
    }),
    [
      confirm,
      dailyRemainingIrt,
      dailyWithdrawCapIrt,
      derived,
      draft,
      hasProfile,
      isDailyCapUnlimited,
      isInitializing,
      isKycNeeded,
      isLoadingProfile,
      isLowBalance,
      isWithdrawEnabled,
      isWithdrawLimitOpen,
      items,
      optionsErrorMessage,
      optionsIsError,
      optionsIsPending,
      phoneNumber,
      refetchOptions,
      request,
      showFormErrors,
    ]
  );

  return (
    <CryptoWithdrawActionsContext.Provider value={actions}>
      <CryptoWithdrawStateContext.Provider value={stateValue}>
        {children}
      </CryptoWithdrawStateContext.Provider>
    </CryptoWithdrawActionsContext.Provider>
  );
}

export function useCryptoWithdrawState(): CryptoWithdrawStateValue {
  const ctx = useContext(CryptoWithdrawStateContext);
  if (!ctx) {
    throw new Error(
      "useCryptoWithdrawState must be used within CryptoWithdrawProvider"
    );
  }
  return ctx;
}

export function useCryptoWithdrawActions(): CryptoWithdrawActions {
  const ctx = useContext(CryptoWithdrawActionsContext);
  if (!ctx) {
    throw new Error(
      "useCryptoWithdrawActions must be used within CryptoWithdrawProvider"
    );
  }
  return ctx;
}

/** Convenience for components that genuinely need both halves. */
export function useCryptoWithdraw(): CryptoWithdrawStateValue & {
  actions: CryptoWithdrawActions;
} {
  const { state, meta, ui } = useCryptoWithdrawState();
  const actions = useCryptoWithdrawActions();
  return { state, meta, ui, actions };
}

export type { CryptoWithdrawStepId };
