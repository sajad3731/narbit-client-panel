import {
  FiatTransferType,
  TransferMethodType,
  type PlatformBankAccountRestOutputDTOV1,
} from "@narbit/data";
import type { DestinationAccount } from "./types";

export type DepositFlowKind = "account-to-account" | "card-to-card";

export function findDepositPlatformAccount(
  items: PlatformBankAccountRestOutputDTOV1[] | undefined,
  transferMethodTypes: TransferMethodType[]
): PlatformBankAccountRestOutputDTOV1 | undefined {
  if (!items?.length) return undefined;

  return items.find(
    (item) =>
      item.fiat_transfer_type === FiatTransferType.DEPOSIT &&
      transferMethodTypes.includes(item.transfer_method_type)
  );
}

export function mapToDestinationAccount(
  item: PlatformBankAccountRestOutputDTOV1,
  variant: "account" | "card"
): DestinationAccount {
  return {
    platform_bank_account_config_uuid: item.platform_bank_account_config_uuid,
    transferMethodType: item.transfer_method_type,
    bankNameFa: item.bank_meta.persian_name,
    bankCode: item.bank_type,
    accountTitle: item.account_name,
    accountNumber: item.account_number,
    cardNumber: item.card_number ?? null,
    shebaNumber: item.sheba_number,
    purposeFa: "خرید کالا و خدمات",
    bankLogo: item.bank_meta.logo_url,
    variant,
  };
}

export const ACCOUNT_TO_ACCOUNT_TRANSFER_TYPES = [
  TransferMethodType.MANUAL,
  TransferMethodType.ACCOUNT_TO_ACCOUNT,
] as const;

export const CARD_TO_CARD_TRANSFER_TYPES = [
  TransferMethodType.CARD_TO_CARD,
] as const;
