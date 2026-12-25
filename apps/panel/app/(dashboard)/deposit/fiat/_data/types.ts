import type {
  BankAccountItemOutputDTOV1,
  TransferMethodType,
} from "@narbit/data";
import type { Irt } from "@narbit/utils";

export type DepositStep = "select" | "info" | "receipt" | "success";

export type DestinationVariant = "account" | "card";

export interface DestinationAccount {
  platform_bank_account_config_uuid: string;
  transferMethodType: TransferMethodType;
  bankNameFa: string;
  bankCode: string;
  accountTitle: string;
  accountNumber: string;
  cardNumber: string | null;
  shebaNumber: string;
  purposeFa: string;
  bankLogo: string;
  variant: DestinationVariant;
}

export interface SubmittedDeposit {
  trackingId: string;
  amountToman: Irt;
  sourceBankNameFa: string;
  depositTimeIso: string;
  externalTrackingCode: string;
}

export type ReceiptUploadState =
  | { kind: "empty" }
  | { kind: "loading" }
  | { kind: "preview"; file: File; previewUrl: string; fileUuid: string };

export interface DepositDraft {
  sourceAccount: BankAccountItemOutputDTOV1 | null;
  destination: DestinationAccount | null;
  amountToman: Irt | null;
  trackingCode: string;
  receipt: ReceiptUploadState;
}

export const EMPTY_DRAFT: DepositDraft = {
  sourceAccount: null,
  destination: null,
  amountToman: null,
  trackingCode: "",
  receipt: { kind: "empty" },
};

export const RECEIPT_MAX_SIZE_BYTES = 5 * 1024 * 1024;

export const RECEIPT_ALLOWED_MIME = [
  "image/jpeg",
  "image/png",
  "image/tiff",
] as const;
