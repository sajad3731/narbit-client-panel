import {
  type BankAccountItemOutputDTOV1,
  apiRouterTypeFIATCreateManualDeposit,
  serializeCreateManualDepositBody,
} from "@narbit/data";
import type { Irt } from "@narbit/utils";
import type { SubmittedDeposit } from "./types";

interface SubmitDepositInput {
  userUuid: string;
  sourceAccount: BankAccountItemOutputDTOV1;
  platformBankAccountConfigUuid: string;
  receiptFileUuid: string;
  amountToman: Irt;
  trackingCode: string;
}

const BANK_LABELS: Record<string, string> = {
  MARKAZI: "بانک مرکزی",
  SANAT_VA_MADAN: "بانک صنعت و معدن",
  MELLAT: "بانک ملت",
  REFAH: "بانک رفاه",
  MASKAN: "بانک مسکن",
  SEPAH: "بانک سپه",
  KESHAVARZI: "بانک کشاورزی",
  MELLI: "بانک ملی",
  TEJARAT: "بانک تجارت",
  SADERAT: "بانک صادرات",
  TOSEAH_SADERAT: "بانک توسعه صادرات",
  POST: "پست بانک",
  TOSEAH_TAAVON: "بانک توسعه تعاون",
  KARAFARIN: "بانک کارآفرین",
  PARSIAN: "بانک پارسیان",
  EGHTESAD_NOVIN: "بانک اقتصاد نوین",
  SAMAN: "بانک سامان",
  PASARGAD: "بانک پاسارگاد",
  SARMAYEH: "بانک سرمایه",
  SINA: "بانک سینا",
  MEHR_IRAN: "بانک قرض‌الحسنه مهر ایران",
  SHAHR: "بانک شهر",
  AYANDEH: "بانک آینده",
  GARDESHGARI: "بانک گردشگری",
  DAY: "بانک دی",
  IRANZAMIN: "بانک ایران زمین",
  RESALAT: "بانک قرض‌الحسنه رسالت",
  MELAL: "بانک ملل",
  KHAVARMIANEH: "بانک خاورمیانه",
  NOOR: "بانک نور",
};

export function getBankFaLabel(bankType: string | null | undefined): string {
  if (!bankType) return "—";
  return BANK_LABELS[bankType] ?? String(bankType);
}

export async function submitFiatDeposit({
  userUuid,
  sourceAccount,
  platformBankAccountConfigUuid,
  receiptFileUuid,
  amountToman,
  trackingCode,
}: SubmitDepositInput): Promise<SubmittedDeposit> {
  const body = serializeCreateManualDepositBody({
    user_bank_account_uuid: sourceAccount.bank_account_uuid,
    platform_bank_account_config_uuid: platformBankAccountConfigUuid,
    receipt_file_uuid: receiptFileUuid,
    amount: amountToman,
    bank_transaction_id: trackingCode,
  });

  const res = await apiRouterTypeFIATCreateManualDeposit(userUuid, body);

  const deposit = res.data;

  const sourceBankNameFa =
    sourceAccount.bank_type_meta?.persian_name ??
    getBankFaLabel(String(sourceAccount.bank_account_uuid));

  return {
    trackingId: deposit.fiat_deposit_uuid,
    amountToman,
    sourceBankNameFa,
    depositTimeIso: deposit.created_at,
    externalTrackingCode: deposit.bank_transaction_id ?? trackingCode,
  };
}
