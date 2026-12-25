import {
  ChainCodeType,
  CurrencyType,
  type DepositCurrencyOptionNormalized,
  type DepositNetworkOptionNormalized,
} from "@narbit/data";
import type {
  CryptoDepositDraft,
  CryptoDepositNetworkSelection,
  CryptoDepositStepId,
} from "./types";

export function selectActiveCurrencies(
  items: DepositCurrencyOptionNormalized[] | undefined
): DepositCurrencyOptionNormalized[] {
  if (!items) return [];
  return items.filter((item) => item.is_active);
}

export function selectAllCurrencies(
  items: DepositCurrencyOptionNormalized[] | undefined
): DepositCurrencyOptionNormalized[] {
  return items ?? [];
}

export function findCurrencyOption(
  items: DepositCurrencyOptionNormalized[] | undefined,
  currency: CurrencyType
): DepositCurrencyOptionNormalized | null {
  if (!items) return null;
  return items.find((item) => item.currency_type === currency) ?? null;
}

export function networksForCurrency(
  items: DepositCurrencyOptionNormalized[] | undefined,
  currency: CurrencyType | null
): DepositNetworkOptionNormalized[] {
  if (!currency) return [];
  const option = findCurrencyOption(items, currency);
  if (!option) return [];
  return option.networks;
}

export function activeNetworksForCurrency(
  items: DepositCurrencyOptionNormalized[] | undefined,
  currency: CurrencyType | null
): DepositNetworkOptionNormalized[] {
  return networksForCurrency(items, currency).filter((n) => n.is_active);
}

export function findNetworkOption(
  items: DepositCurrencyOptionNormalized[] | undefined,
  currency: CurrencyType,
  chain: ChainCodeType
): DepositNetworkOptionNormalized | null {
  const networks = networksForCurrency(items, currency).filter(
    (n) => n.chain === chain
  );
  // A chain can appear more than once (MAINNET / TESTNET) and deep links
  // only carry the chain — prefer an active network over the first match.
  return networks.find((n) => n.is_active) ?? networks[0] ?? null;
}

export function toNetworkSelection(
  network: DepositNetworkOptionNormalized
): CryptoDepositNetworkSelection {
  return {
    chain: network.chain,
    network_type: network.network_type,
    virtual_machine_type: network.virtual_machine_type,
    network_currency_type: network.network_currency_type,
    is_active: network.is_active,
    minimum_deposit_amount: network.minimum_deposit_amount,
    required_confirmations: network.required_confirmations,
    requires_memo_tag: network.requires_memo_tag,
  };
}

export function canProceedCurrency(draft: CryptoDepositDraft): boolean {
  return draft.currency !== null && draft.currencyMeta !== null;
}

export function canProceedNetwork(draft: CryptoDepositDraft): boolean {
  return (
    draft.currency !== null && draft.network !== null && draft.network.is_active
  );
}

export function filterCurrenciesByQuery(
  items: DepositCurrencyOptionNormalized[],
  query: string
): DepositCurrencyOptionNormalized[] {
  const q = query.trim().toLowerCase();
  if (!q) return items;
  return items.filter((item) => {
    const meta = item.currency_type_meta;
    return (
      meta.code.toLowerCase().includes(q) ||
      meta.english_name.toLowerCase().includes(q) ||
      meta.persian_name.includes(query.trim()) ||
      item.currency_type.toLowerCase().includes(q)
    );
  });
}

export function filterNetworksByQuery(
  items: DepositNetworkOptionNormalized[],
  query: string,
  labelFor: (network: DepositNetworkOptionNormalized) => string
): DepositNetworkOptionNormalized[] {
  const q = query.trim().toLowerCase();
  if (!q) return items;
  return items.filter((item) => {
    const label = labelFor(item).toLowerCase();
    return (
      label.includes(q) ||
      item.chain.toLowerCase().includes(q) ||
      item.network_currency_type.toLowerCase().includes(q) ||
      item.virtual_machine_type.toLowerCase().includes(q)
    );
  });
}

function isCurrencyType(value: string): value is CurrencyType {
  return Object.values(CurrencyType).includes(value as CurrencyType);
}

function isChainCodeType(value: string): value is ChainCodeType {
  return Object.values(ChainCodeType).includes(value as ChainCodeType);
}

export interface DepositDeepLinkResult {
  /** Draft to adopt, or null when the link resolves to nothing usable. */
  draft: CryptoDepositDraft | null;
  /** Set when the draft lands on wallet_address and needs an address request. */
  fetchFor: {
    currency: CurrencyType;
    network: CryptoDepositNetworkSelection;
  } | null;
  /** A currency/chain was asked for but is unknown or inactive. */
  isUnavailable: boolean;
}

const NO_DEEP_LINK: DepositDeepLinkResult = {
  draft: null,
  fetchFor: null,
  isUnavailable: false,
};

const UNAVAILABLE_DEEP_LINK: DepositDeepLinkResult = {
  draft: null,
  fetchFor: null,
  isUnavailable: true,
};

/** URL step aliases. `wallet_address` is long; the query string stays short. */
const STEP_FROM_PARAM: Record<string, CryptoDepositStepId> = {
  currency: "currency",
  network: "network",
  address: "wallet_address",
  wallet_address: "wallet_address",
};

export function depositStepFromParam(
  value: string | null | undefined
): CryptoDepositStepId | null {
  if (!value) return null;
  return STEP_FROM_PARAM[value] ?? null;
}

export function depositStepToParam(step: CryptoDepositStepId): string {
  return step === "wallet_address" ? "address" : step;
}

/**
 * Resolves `?currency=`, `?chain=` and `?step=` against the options response.
 *
 * - currency + chain, both active  → that network
 * - currency only                 → the first *active* network for it, so a
 *                                   link from the wallet lands ready to go
 * - explicit `step`               → honoured when the selection supports it,
 *                                   which is how a refresh restores position
 * - otherwise                     → wallet_address when a network resolved,
 *                                   network step when none did
 */
export function resolveDepositDeepLink(
  items: DepositCurrencyOptionNormalized[],
  rawCurrency: string | null | undefined,
  rawChain: string | null | undefined,
  rawStep?: string | null
): DepositDeepLinkResult {
  if (!rawCurrency) return NO_DEEP_LINK;
  if (!isCurrencyType(rawCurrency)) return UNAVAILABLE_DEEP_LINK;

  const currencyOption = findCurrencyOption(items, rawCurrency);
  if (!currencyOption?.is_active) return UNAVAILABLE_DEEP_LINK;

  let networkOption: DepositNetworkOptionNormalized | null = null;
  if (rawChain) {
    if (!isChainCodeType(rawChain)) return UNAVAILABLE_DEEP_LINK;
    networkOption = findNetworkOption(items, rawCurrency, rawChain);
    if (!networkOption?.is_active) return UNAVAILABLE_DEEP_LINK;
  } else {
    networkOption = activeNetworksForCurrency(items, rawCurrency)[0] ?? null;
  }

  const network = networkOption ? toNetworkSelection(networkOption) : null;
  const requestedStep = depositStepFromParam(rawStep);
  // Never restore past a selection that is not there.
  const step: CryptoDepositStepId =
    requestedStep === "wallet_address" || requestedStep === null
      ? network
        ? "wallet_address"
        : "network"
      : requestedStep;

  return {
    draft: {
      currency: rawCurrency,
      currencyMeta: currencyOption.currency_type_meta,
      network,
      addressResult: null,
      step,
    },
    fetchFor:
      step === "wallet_address" && network
        ? { currency: rawCurrency, network }
        : null,
    isUnavailable: false,
  };
}
