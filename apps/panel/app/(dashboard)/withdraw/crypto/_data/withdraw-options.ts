import {
  ChainCodeType,
  CurrencyType,
  type WithdrawCurrencyOptionNormalized,
  type WithdrawNetworkOptionNormalized,
} from "@narbit/data";
import {
  compareIrt,
  convertPersianNumberToEnglishNumber,
  decimalize,
  isUnlimitedLimit,
  isZeroIrt,
  mulIrt,
  divIrt,
  type Irt,
} from "@narbit/utils";
import type {
  CryptoWithdrawDraft,
  CryptoWithdrawNetworkSelection,
  CryptoWithdrawStepId,
} from "./types";
import { interpolate, messages } from "./messages";

export function selectAllCurrencies(
  items: WithdrawCurrencyOptionNormalized[] | undefined
): WithdrawCurrencyOptionNormalized[] {
  return items ?? [];
}

export function findCurrencyOption(
  items: WithdrawCurrencyOptionNormalized[] | undefined,
  currency: CurrencyType
): WithdrawCurrencyOptionNormalized | null {
  if (!items) return null;
  return items.find((item) => item.currency_type === currency) ?? null;
}

export function networksForCurrency(
  items: WithdrawCurrencyOptionNormalized[] | undefined,
  currency: CurrencyType | null
): WithdrawNetworkOptionNormalized[] {
  if (!currency) return [];
  const option = findCurrencyOption(items, currency);
  if (!option) return [];
  return option.networks;
}

export function findNetworkOption(
  items: WithdrawCurrencyOptionNormalized[] | undefined,
  currency: CurrencyType,
  chain: ChainCodeType
): WithdrawNetworkOptionNormalized | null {
  const networks = networksForCurrency(items, currency).filter(
    (n) => n.chain === chain
  );
  // A chain can appear more than once (MAINNET / TESTNET) and deep links
  // only carry the chain — prefer an active network over the first match.
  return networks.find((n) => n.is_active) ?? networks[0] ?? null;
}

export function toNetworkSelection(
  network: WithdrawNetworkOptionNormalized
): CryptoWithdrawNetworkSelection {
  return {
    chain: network.chain,
    network_type: network.network_type,
    virtual_machine_type: network.virtual_machine_type,
    network_currency_type: network.network_currency_type,
    is_active: network.is_active,
    minimum_withdraw_amount: network.minimum_withdraw_amount,
    withdraw_fee: network.withdraw_fee,
    address_regex: network.address_regex,
    requires_memo_tag: network.requires_memo_tag,
  };
}

/**
 * Smallest `minimum_withdraw_amount` across the currency's *active* networks.
 * An inactive network can't be picked, so its minimum must not unlock the
 * coin. Null when no network is active.
 */
export function minimumWithdrawAmountForCurrency(
  option: WithdrawCurrencyOptionNormalized
): string | null {
  return option.networks.reduce<string | null>((min, network) => {
    if (!network.is_active) return min;
    if (min === null) return network.minimum_withdraw_amount;
    return compareIrt(network.minimum_withdraw_amount, min) < 0
      ? network.minimum_withdraw_amount
      : min;
  }, null);
}

/** A network can be picked when it is active and the balance covers its minimum. */
export function isNetworkWithdrawable(
  network: Pick<
    WithdrawNetworkOptionNormalized,
    "is_active" | "minimum_withdraw_amount"
  >,
  availableBalance: string | null | undefined
): boolean {
  if (!network.is_active || availableBalance == null) return false;
  return compareIrt(availableBalance, network.minimum_withdraw_amount) >= 0;
}

export function withdrawableNetworksForCurrency(
  items: WithdrawCurrencyOptionNormalized[] | undefined,
  currency: CurrencyType | null
): WithdrawNetworkOptionNormalized[] {
  if (!currency) return [];
  const balance = findCurrencyOption(items, currency)?.available_balance;
  return networksForCurrency(items, currency).filter((n) =>
    isNetworkWithdrawable(n, balance)
  );
}

export function isCurrencyLowBalance(
  option: WithdrawCurrencyOptionNormalized
): boolean {
  if (
    isZeroIrt(option.available_balance) ||
    compareIrt(option.available_balance, "0") <= 0
  ) {
    return true;
  }
  const min = minimumWithdrawAmountForCurrency(option);
  return min !== null && compareIrt(option.available_balance, min) < 0;
}

/**
 * A currency can be picked when it is active and balance >= the smallest
 * active-network minimum — exactly when the network step has at least one
 * pickable network.
 */
export function isCurrencyWithdrawable(
  option: WithdrawCurrencyOptionNormalized
): boolean {
  if (!option.is_active || isCurrencyLowBalance(option)) return false;
  return minimumWithdrawAmountForCurrency(option) !== null;
}

export function hasWithdrawableBalance(
  items: WithdrawCurrencyOptionNormalized[] | undefined
): boolean {
  return selectAllCurrencies(items).some(isCurrencyWithdrawable);
}

export function canProceedCurrency(draft: CryptoWithdrawDraft): boolean {
  return draft.currency !== null;
}

export function canProceedNetwork(
  draft: CryptoWithdrawDraft,
  availableBalance: string | null | undefined
): boolean {
  return (
    draft.currency !== null &&
    draft.network !== null &&
    isNetworkWithdrawable(draft.network, availableBalance)
  );
}

export function parseAmountInput(displayAmount: string): string {
  return convertPersianNumberToEnglishNumber(displayAmount)
    .replace(/٫/g, ".")
    .replace(/[,٬']/g, "")
    .trim();
}

export function computeFinalAmount(
  amount: string,
  fee: string | null | undefined
): string {
  const amountRaw = parseAmountInput(amount);
  if (!amountRaw) return "0";
  const feeRaw = fee ?? "0";
  const result = decimalize(amountRaw).minus(decimalize(feeRaw));
  if (result.isNegative()) return "0";
  return result.toFixed();
}

export function estimateAmountValueIrt(
  amount: string,
  availableBalance: string | null | undefined,
  balanceValueIrt: Irt | null | undefined
): Irt {
  const amountRaw = parseAmountInput(amount);
  if (!amountRaw || !availableBalance || !balanceValueIrt) {
    return "0" as Irt;
  }
  if (isZeroIrt(availableBalance)) return "0" as Irt;
  return mulIrt(amountRaw, divIrt(balanceValueIrt, availableBalance));
}

export function isAmountOverDailyRemaining(
  amountValueIrt: Irt,
  dailyRemainingIrt: Irt | null | undefined
): boolean {
  if (dailyRemainingIrt == null) return false;
  if (isUnlimitedLimit(dailyRemainingIrt)) return false;
  return compareIrt(amountValueIrt, dailyRemainingIrt) > 0;
}

export function matchesAddressRegex(
  address: string,
  addressRegex: string | null | undefined
): boolean {
  if (!addressRegex) return true;
  try {
    return new RegExp(addressRegex).test(address);
  } catch {
    return true;
  }
}

export function validateDestinationAddress(
  draft: CryptoWithdrawDraft
): string | null {
  const address = draft.destinationAddress.trim();
  if (!address) return messages.detail.destinationRequired;
  if (!matchesAddressRegex(address, draft.network?.address_regex)) {
    return messages.detail.destinationInvalid;
  }
  return null;
}

export function validateDestinationTag(
  draft: CryptoWithdrawDraft
): string | null {
  if (!draft.network?.requires_memo_tag) return null;
  if (!draft.destinationTag?.trim()) return messages.detail.memoRequired;
  return null;
}

export function validateWithdrawAmount(
  draft: CryptoWithdrawDraft,
  availableBalance: string | null | undefined
): string | null {
  const amountRaw = parseAmountInput(draft.amount);
  if (!amountRaw) return messages.amount.required;
  if (decimalize(amountRaw).lte(0)) return messages.amount.invalid;
  if (draft.network) {
    const min = draft.network.minimum_withdraw_amount;
    if (compareIrt(amountRaw, min) < 0) {
      return interpolate(messages.amount.belowMinimum, {
        amount: min,
        currency: draft.currency ?? "",
      });
    }
  }
  if (availableBalance != null && compareIrt(amountRaw, availableBalance) > 0) {
    return messages.amount.insufficient;
  }
  const fee = draft.network?.withdraw_fee ?? "0";
  if (decimalize(amountRaw).minus(decimalize(fee)).lte(0)) {
    return messages.amount.finalNotPositive;
  }
  return null;
}

export function canSubmitWithdraw(
  draft: CryptoWithdrawDraft,
  availableBalance: string | null | undefined,
  dailyRemainingIrt: Irt | null | undefined,
  balanceValueIrt: Irt | null | undefined
): boolean {
  if (!canProceedNetwork(draft, availableBalance)) return false;
  if (validateDestinationAddress(draft)) return false;
  if (validateDestinationTag(draft)) return false;
  if (validateWithdrawAmount(draft, availableBalance)) return false;
  const amountValue = estimateAmountValueIrt(
    draft.amount,
    availableBalance,
    balanceValueIrt
  );
  if (isAmountOverDailyRemaining(amountValue, dailyRemainingIrt)) return false;
  return true;
}

export function amountFromPercent(
  availableBalance: string,
  percent: number
): string {
  if (percent <= 0) return "";
  if (percent >= 100) return availableBalance;
  return decimalize(availableBalance).mul(percent).div(100).toFixed();
}

export function percentFromAmount(
  amount: string,
  availableBalance: string | null | undefined
): number {
  const amountRaw = parseAmountInput(amount);
  if (!amountRaw || !availableBalance || isZeroIrt(availableBalance)) return 0;
  const pct = decimalize(amountRaw).div(decimalize(availableBalance)).mul(100);
  if (pct.isNegative()) return 0;
  if (pct.gt(100)) return 100;
  return pct.toNumber();
}

export function filterCurrenciesByQuery(
  items: WithdrawCurrencyOptionNormalized[],
  query: string
): WithdrawCurrencyOptionNormalized[] {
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
  items: WithdrawNetworkOptionNormalized[],
  query: string,
  labelFor: (network: WithdrawNetworkOptionNormalized) => string
): WithdrawNetworkOptionNormalized[] {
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

export interface WithdrawDeepLinkResult {
  /** Currency to preselect, or null when the link resolves to nothing usable. */
  currency: CurrencyType | null;
  /** Network to preselect — the requested chain, or the first active one. */
  network: CryptoWithdrawNetworkSelection | null;
  /** Step to land on. */
  step: CryptoWithdrawStepId;
  /** A currency/chain was asked for but is unknown or inactive. */
  isUnavailable: boolean;
}

const NO_DEEP_LINK: WithdrawDeepLinkResult = {
  currency: null,
  network: null,
  step: "currency",
  isUnavailable: false,
};

const UNAVAILABLE_DEEP_LINK: WithdrawDeepLinkResult = {
  ...NO_DEEP_LINK,
  isUnavailable: true,
};

/** URL step aliases. `withdraw_detail` is long; the query string stays short. */
const STEP_FROM_PARAM: Record<string, CryptoWithdrawStepId> = {
  currency: "currency",
  network: "network",
  detail: "withdraw_detail",
  withdraw_detail: "withdraw_detail",
};

export function withdrawStepFromParam(
  value: string | null | undefined
): CryptoWithdrawStepId | null {
  if (!value) return null;
  return STEP_FROM_PARAM[value] ?? null;
}

/**
 * The step the flow will most likely land on for these URL params, known
 * before the options load. Only picks the loading skeleton's shape;
 * `resolveWithdrawDeepLink` is still the source of truth.
 */
export function expectedWithdrawStep(
  rawCurrency: string | null | undefined,
  rawStep: string | null | undefined
): CryptoWithdrawStepId {
  if (!rawCurrency) return "currency";
  return withdrawStepFromParam(rawStep) ?? "withdraw_detail";
}

export function withdrawStepToParam(step: CryptoWithdrawStepId): string {
  return step === "withdraw_detail" ? "detail" : step;
}

function isChainCodeType(value: string): value is ChainCodeType {
  return Object.values(ChainCodeType).includes(value as ChainCodeType);
}

/**
 * Resolves `?currency=`, `?chain=` and `?step=` against the options response.
 * Mirrors `resolveDepositDeepLink`: a currency without a chain preselects the
 * first *withdrawable* network so a link from the wallet lands ready to go.
 */
export function resolveWithdrawDeepLink(
  items: WithdrawCurrencyOptionNormalized[],
  rawCurrency: string | null | undefined,
  rawChain?: string | null,
  rawStep?: string | null
): WithdrawDeepLinkResult {
  if (!rawCurrency) return NO_DEEP_LINK;
  if (!isCurrencyType(rawCurrency)) return UNAVAILABLE_DEEP_LINK;

  const option = findCurrencyOption(items, rawCurrency);
  if (!option || !isCurrencyWithdrawable(option)) return UNAVAILABLE_DEEP_LINK;

  let networkOption: WithdrawNetworkOptionNormalized | null = null;
  if (rawChain) {
    if (!isChainCodeType(rawChain)) return UNAVAILABLE_DEEP_LINK;
    networkOption = findNetworkOption(items, rawCurrency, rawChain);
    if (
      !networkOption ||
      !isNetworkWithdrawable(networkOption, option.available_balance)
    ) {
      return UNAVAILABLE_DEEP_LINK;
    }
  } else {
    networkOption =
      withdrawableNetworksForCurrency(items, rawCurrency)[0] ?? null;
  }

  const network = networkOption ? toNetworkSelection(networkOption) : null;
  const requestedStep = withdrawStepFromParam(rawStep);
  // Never restore past a selection that is not there.
  const step: CryptoWithdrawStepId =
    requestedStep === "withdraw_detail" || requestedStep === null
      ? network
        ? "withdraw_detail"
        : "network"
      : requestedStep;

  return { currency: rawCurrency, network, step, isUnavailable: false };
}
