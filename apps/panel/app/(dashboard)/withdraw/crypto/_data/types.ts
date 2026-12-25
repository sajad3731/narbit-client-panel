import type {
  ChainCodeType,
  CurrencyType,
  NetworkCurrencyType,
  NetworkType,
  VirtualMachineType,
} from "@narbit/data";

export type CryptoWithdrawStepId =
  | "zero"
  | "currency"
  | "network"
  | "withdraw_detail";

export interface CryptoWithdrawNetworkSelection {
  chain: ChainCodeType;
  network_type: NetworkType;
  virtual_machine_type: VirtualMachineType;
  network_currency_type: NetworkCurrencyType;
  is_active: boolean;
  minimum_withdraw_amount: string;
  withdraw_fee: string;
  address_regex?: string | null;
  requires_memo_tag?: boolean;
}

export interface CryptoWithdrawPendingRequest {
  signature: string;
  nonce_code: string;
  expires_in: string;
}

export interface CryptoWithdrawDraft {
  step: CryptoWithdrawStepId;
  currency: CurrencyType | null;
  network: CryptoWithdrawNetworkSelection | null;
  amount: string;
  destinationAddress: string;
  destinationTag: string | null;
  pendingRequest: CryptoWithdrawPendingRequest | null;
}

export const EMPTY_DRAFT: CryptoWithdrawDraft = {
  step: "currency",
  currency: null,
  network: null,
  amount: "",
  destinationAddress: "",
  destinationTag: null,
  pendingRequest: null,
};

export type WithdrawMutationStatus = "idle" | "pending" | "error" | "success";
