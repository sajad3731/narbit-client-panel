"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { toast } from "sonner";
import {
  type ChainCodeType,
  type CurrencyType,
  useApiRouterTypeWALLETGetAddressNormalized,
  useApiRouterTypeWALLETGetDepositOptionsNormalized,
  type CurrencyMeta,
  type DepositCurrencyOptionNormalized,
  type DepositNetworkOptionNormalized,
} from "@narbit/data";
import { useProfileUser } from "@/components/profile";
import { useResetOnActivityHide } from "@/hooks/use-reset-on-activity-hide";
import { extractApiErrorMessage } from "@/lib/api/error-message";
import { useBackStack } from "@/lib/back-stack";
import { useLatestRef } from "../../../_shared/crypto-flow/use-latest-ref";
import {
  readWizardParamsFromLocation,
  replaceWizardUrl,
} from "../../../_shared/crypto-flow/url-state";
import {
  activeNetworksForCurrency,
  canProceedCurrency,
  canProceedNetwork,
  depositStepToParam,
  resolveDepositDeepLink,
  toNetworkSelection,
} from "../_data/deposit-options";
import {
  buildGetAddressBody,
  canRequestAddress,
} from "../_data/get-deposit-address";
import { messages } from "../_data/messages";
import {
  EMPTY_DRAFT,
  type AddressRequestStatus,
  type CryptoDepositDraft,
  type CryptoDepositNetworkSelection,
  type CryptoDepositStepId,
} from "../_data/types";

interface CryptoDepositMeta {
  options: {
    items: DepositCurrencyOptionNormalized[];
    isLoading: boolean;
    isError: boolean;
    errorMessage: string | null;
    refetch: () => void;
    /** No userUuid → the query never runs; render a reason, not a spinner. */
    isProfileUnavailable: boolean;
  };
  address: {
    status: AddressRequestStatus;
    errorMessage: string | null;
  };
  requiresTag: boolean;
  canProceedCurrency: boolean;
  canProceedNetwork: boolean;
}

interface CryptoDepositActions {
  selectCurrency: (currency: CurrencyType, meta: CurrencyMeta) => void;
  selectNetwork: (network: DepositNetworkOptionNormalized) => void;
  goNext: () => void;
  goBack: () => void;
  reset: () => void;
  ensureAddress: () => void;
  retryAddress: () => void;
}

interface CryptoDepositStateValue {
  state: CryptoDepositDraft;
  meta: CryptoDepositMeta;
}

/**
 * Two contexts, deliberately: the draft changes on every keystroke-level
 * interaction, the action object never does. Components that only dispatch
 * subscribe to the actions context and stay out of those re-renders.
 */
const CryptoDepositStateContext = createContext<CryptoDepositStateValue | null>(
  null
);

const CryptoDepositActionsContext = createContext<CryptoDepositActions | null>(
  null
);

/** Address requests are identified by the pair the API is keyed on. */
function addressRequestKey(
  currency: CurrencyType,
  chain: ChainCodeType
): string {
  return `${currency}:${chain}`;
}

interface AddressRequestState {
  key: string;
  status: AddressRequestStatus;
  errorMessage: string | null;
}

interface CryptoDepositProviderProps {
  children: React.ReactNode;
  initialCurrency?: string | null;
  initialChain?: string | null;
  initialStep?: string | null;
}

export function CryptoDepositProvider({
  children,
  initialCurrency,
  initialChain,
  initialStep,
}: CryptoDepositProviderProps) {
  const { goBack: backInStack } = useBackStack();
  const { userUuid } = useProfileUser();
  const [draft, setDraft] = useState<CryptoDepositDraft>(EMPTY_DRAFT);
  const [addressState, setAddressState] = useState<AddressRequestState | null>(
    null
  );
  const addressRequestKeyRef = useRef<string | null>(null);
  const draftRef = useLatestRef(draft);

  const hasProfile = Boolean(userUuid);

  const optionsQuery = useApiRouterTypeWALLETGetDepositOptionsNormalized(
    userUuid,
    undefined,
    {
      query: {
        enabled: hasProfile,
      },
    }
  );

  // Destructure the primitives the context actually reads. The query object
  // itself is a new reference on every render, so keeping it in a dependency
  // list would defeat every memo below.
  const {
    data: optionsData,
    error: optionsError,
    isError: optionsIsError,
    isPending: optionsIsPending,
    isSuccess: optionsIsSuccess,
    refetch: optionsRefetch,
  } = optionsQuery;

  const refetchOptions = useCallback(() => {
    void optionsRefetch();
  }, [optionsRefetch]);

  const { mutateAsync: mutateGetAddress } =
    useApiRouterTypeWALLETGetAddressNormalized();
  const userUuidRef = useLatestRef(userUuid);

  const items = useMemo(
    () => optionsData?.data.items ?? [],
    [optionsData?.data.items]
  );

  const optionsErrorMessage = optionsIsError
    ? extractApiErrorMessage(optionsError, messages.currency.error)
    : null;

  const itemsRef = useLatestRef(items);

  const fetchAddress = useCallback(
    async (currency: CurrencyType, network: CryptoDepositNetworkSelection) => {
      const userUuid = userUuidRef.current;
      if (!userUuid) return;
      const requestKey = addressRequestKey(currency, network.chain);
      addressRequestKeyRef.current = requestKey;
      setAddressState({
        key: requestKey,
        status: "pending",
        errorMessage: null,
      });
      try {
        const response = await mutateGetAddress({
          userUuid,
          data: buildGetAddressBody(currency, network.chain),
        });
        if (addressRequestKeyRef.current !== requestKey) return;
        setAddressState({
          key: requestKey,
          status: "success",
          errorMessage: null,
        });
        setDraft((prev) => ({
          ...prev,
          addressResult: response.data,
        }));
      } catch (error) {
        // A superseded request must never paint an error over a newer, valid
        // address — drop the rejection unless this is still the live request.
        if (addressRequestKeyRef.current !== requestKey) return;
        setAddressState({
          key: requestKey,
          status: "error",
          errorMessage: extractApiErrorMessage(error, messages.address.error),
        });
      }
    },
    [mutateGetAddress, userUuidRef]
  );

  const ensureAddress = useCallback(() => {
    const draftNow = draftRef.current;
    if (!canRequestAddress(draftNow.currency, draftNow.network?.chain)) return;
    if (!draftNow.network) return;
    void fetchAddress(draftNow.currency, draftNow.network);
  }, [draftRef, fetchAddress]);

  // Deep-link, resolved during render once the options query settles. No
  // queueMicrotask, no sync effect: the draft is adjusted in the same commit
  // the data arrives in, so step 1 never flashes before the deep link applies.
  const [isDeepLinkResolved, setIsDeepLinkResolved] = useState(false);
  const [isDeepLinkUnavailable, setIsDeepLinkUnavailable] = useState(false);
  const [deepLinkFetch, setDeepLinkFetch] = useState<{
    currency: CurrencyType;
    network: CryptoDepositNetworkSelection;
  } | null>(null);

  const resetVisitState = useCallback(() => {
    addressRequestKeyRef.current = null;
    setAddressState(null);
    setDraft(EMPTY_DRAFT);
    setDeepLinkFetch(null);
    setIsDeepLinkUnavailable(false);
    setIsDeepLinkResolved(false);
  }, []);
  useResetOnActivityHide(resetVisitState);

  // Activity hide can re-render this tree while the browser is already on
  // another route. Do not resolve (or mark resolved) off /deposit/crypto —
  // stale `initial*` from the first visit would put the user back on step 2.
  const isOnDepositCryptoPath =
    typeof window === "undefined" ||
    window.location.pathname === "/deposit/crypto";

  if (!isDeepLinkResolved && optionsIsSuccess && isOnDepositCryptoPath) {
    setIsDeepLinkResolved(true);
    const live = readWizardParamsFromLocation();
    const resolved = resolveDepositDeepLink(
      items,
      live ? live.currency : initialCurrency,
      live ? live.chain : initialChain,
      live ? live.step : initialStep
    );
    if (resolved.draft) {
      setDraft(resolved.draft);
      setDeepLinkFetch(resolved.fetchFor);
    } else if (resolved.isUnavailable) {
      setIsDeepLinkUnavailable(true);
    }
  }

  // Side effect of the resolution above. `deepLinkFetch` is cleared when
  // Activity hides the route so a later visit can request a new address.
  useEffect(() => {
    if (!deepLinkFetch) return;
    // A deep link has no originating user event, so this one request has to
    // start from an effect; fetchAddress marks it pending before awaiting.
    // eslint-disable-next-line react-hooks/set-state-in-effect -- deep link has no user event to start the fetch from
    void fetchAddress(deepLinkFetch.currency, deepLinkFetch.network);
  }, [deepLinkFetch, fetchAddress]);

  useEffect(() => {
    if (!isDeepLinkUnavailable) return;
    toast.error(messages.deepLinkUnavailable);
  }, [isDeepLinkUnavailable]);

  // Mirror the selection into the query string so a refresh restores the
  // wizard and the URL is shareable. `replaceWizardUrl` writes through
  // history.replaceState — no RSC round trip, and one history entry for the
  // whole flow (DepositBackGuard already sends browser Back to /wallet).
  useEffect(() => {
    if (!isDeepLinkResolved) return;
    replaceWizardUrl({
      currency: draft.currency,
      chain: draft.network?.chain ?? null,
      step: depositStepToParam(draft.step),
    });
  }, [draft.currency, draft.network?.chain, draft.step, isDeepLinkResolved]);

  const selectCurrency = useCallback(
    (currency: CurrencyType, meta: CurrencyMeta) => {
      addressRequestKeyRef.current = null;
      // Changing the currency from the address step would otherwise leave that
      // step with no network and nothing to request an address for. Fall back
      // to the first active network, same rule the deep link uses.
      const isOnAddressStep = draftRef.current.step === "wallet_address";
      const fallback = isOnAddressStep
        ? (activeNetworksForCurrency(itemsRef.current, currency)[0] ?? null)
        : null;
      const network = fallback ? toNetworkSelection(fallback) : null;

      setDraft((prev) => ({
        ...prev,
        currency,
        currencyMeta: meta,
        network,
        addressResult: null,
      }));

      if (network) {
        void fetchAddress(currency, network);
      }
    },
    [draftRef, fetchAddress, itemsRef]
  );

  // State updaters must stay pure: React StrictMode double-invokes them in
  // development, so a fetch fired from inside `setDraft` would POST twice.
  // Read the current draft, update it, then fire the request outside.
  const selectNetwork = useCallback(
    (networkOption: DepositNetworkOptionNormalized) => {
      const draftNow = draftRef.current;
      const network = toNetworkSelection(networkOption);
      addressRequestKeyRef.current = null;
      const currency = draftNow.currency;
      const shouldFetch =
        draftNow.step === "wallet_address" &&
        currency !== null &&
        network.is_active;

      setDraft((prev) => ({
        ...prev,
        network,
        addressResult: null,
      }));

      if (shouldFetch && currency) {
        void fetchAddress(currency, network);
      }
    },
    [draftRef, fetchAddress]
  );

  const goNext = useCallback(() => {
    const draftNow = draftRef.current;
    switch (draftNow.step) {
      case "currency": {
        if (!canProceedCurrency(draftNow)) return;
        setDraft((prev) => ({ ...prev, step: "network" }));
        return;
      }
      case "network": {
        if (
          !canProceedNetwork(draftNow) ||
          !draftNow.currency ||
          !draftNow.network
        ) {
          return;
        }
        const { currency, network } = draftNow;
        setDraft((prev) => ({ ...prev, step: "wallet_address" }));
        void fetchAddress(currency, network);
        return;
      }
      case "wallet_address":
        return;
      default: {
        const _exhaustive: never = draftNow.step;
        void _exhaustive;
      }
    }
  }, [draftRef, fetchAddress]);

  const goBack = useCallback(() => {
    const step = draftRef.current.step;
    switch (step) {
      case "currency":
        void backInStack("/wallet");
        return;
      case "network":
        setDraft((prev) => ({ ...prev, step: "currency" }));
        return;
      case "wallet_address":
        setDraft((prev) => ({ ...prev, step: "network" }));
        return;
      default: {
        const _exhaustive: never = step;
        void _exhaustive;
      }
    }
  }, [draftRef, backInStack]);

  const reset = useCallback(() => {
    addressRequestKeyRef.current = null;
    setAddressState(null);
    setDraft(EMPTY_DRAFT);
  }, []);

  const retryAddress = useCallback(() => {
    ensureAddress();
  }, [ensureAddress]);

  // Status is keyed on the selection it belongs to, so a stale request that
  // resolves after the user moved on cannot describe the current selection.
  const activeAddressKey =
    draft.currency && draft.network
      ? addressRequestKey(draft.currency, draft.network.chain)
      : null;
  const activeAddressState =
    addressState && addressState.key === activeAddressKey ? addressState : null;
  const addressStatus: AddressRequestStatus =
    activeAddressState?.status ?? "idle";
  const addressErrorMessage = activeAddressState?.errorMessage ?? null;

  const requiresTag =
    Boolean(draft.network?.requires_memo_tag) ||
    Boolean(draft.addressResult?.memo_tag);

  const actions = useMemo<CryptoDepositActions>(
    () => ({
      selectCurrency,
      selectNetwork,
      goNext,
      goBack,
      reset,
      ensureAddress,
      retryAddress,
    }),
    [
      ensureAddress,
      goBack,
      goNext,
      reset,
      retryAddress,
      selectCurrency,
      selectNetwork,
    ]
  );

  const stateValue = useMemo<CryptoDepositStateValue>(
    () => ({
      state: draft,
      meta: {
        options: {
          items,
          // A disabled query stays `isPending` forever; only report loading
          // while it can actually resolve.
          isLoading: hasProfile && optionsIsPending,
          isProfileUnavailable: !hasProfile,
          isError: optionsIsError,
          errorMessage: optionsErrorMessage,
          refetch: refetchOptions,
        },
        address: {
          status: addressStatus,
          errorMessage: addressErrorMessage,
        },
        requiresTag,
        canProceedCurrency: canProceedCurrency(draft),
        canProceedNetwork: canProceedNetwork(draft),
      },
    }),
    [
      addressErrorMessage,
      addressStatus,
      draft,
      hasProfile,
      items,
      optionsErrorMessage,
      optionsIsError,
      optionsIsPending,
      refetchOptions,
      requiresTag,
    ]
  );

  return (
    <CryptoDepositActionsContext.Provider value={actions}>
      <CryptoDepositStateContext.Provider value={stateValue}>
        {children}
      </CryptoDepositStateContext.Provider>
    </CryptoDepositActionsContext.Provider>
  );
}

export function useCryptoDepositState(): CryptoDepositStateValue {
  const ctx = useContext(CryptoDepositStateContext);
  if (!ctx) {
    throw new Error(
      "useCryptoDepositState must be used within CryptoDepositProvider"
    );
  }
  return ctx;
}

export function useCryptoDepositActions(): CryptoDepositActions {
  const ctx = useContext(CryptoDepositActionsContext);
  if (!ctx) {
    throw new Error(
      "useCryptoDepositActions must be used within CryptoDepositProvider"
    );
  }
  return ctx;
}

/** Convenience for components that genuinely need both halves. */
export function useCryptoDeposit(): CryptoDepositStateValue & {
  actions: CryptoDepositActions;
} {
  const { state, meta } = useCryptoDepositState();
  const actions = useCryptoDepositActions();
  return { state, meta, actions };
}

export type { CryptoDepositStepId };
