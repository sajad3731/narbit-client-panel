import type {
  AddressNormalized,
  ChainCodeType,
  CurrencyMeta,
  CurrencyType,
  NetworkCurrencyType,
  NetworkType,
  VirtualMachineType,
} from "@narbit/data";

export type CryptoDepositStepId = "currency" | "network" | "wallet_address";

export interface CryptoDepositNetworkSelection {
  chain: ChainCodeType;
  network_type: NetworkType;
  virtual_machine_type: VirtualMachineType;
  network_currency_type: NetworkCurrencyType;
  is_active: boolean;
  minimum_deposit_amount: string;
  required_confirmations: number;
  requires_memo_tag?: boolean;
}

export interface CryptoDepositDraft {
  currency: CurrencyType | null;
  currencyMeta: CurrencyMeta | null;
  network: CryptoDepositNetworkSelection | null;
  addressResult: AddressNormalized | null;
  step: CryptoDepositStepId;
}

export const EMPTY_DRAFT: CryptoDepositDraft = {
  currency: null,
  currencyMeta: null,
  network: null,
  addressResult: null,
  step: "currency",
};

export type AddressRequestStatus = "idle" | "pending" | "error" | "success";
