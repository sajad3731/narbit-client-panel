import type {
  BankAccountItemOutputDTOV1,
  FiatWithdrawNormalized,
} from "@narbit/data";
import { type Irt, subIrt, maxIrt } from "@narbit/utils";
import type { SubmittedWithdrawal } from "./types";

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

export function mapWithdrawResponse(
  response: FiatWithdrawNormalized,
  destinationAccount: BankAccountItemOutputDTOV1
): SubmittedWithdrawal {
  const amountToman: Irt = response.amount;
  const serviceFee: Irt = response.service_fee ?? ("0" as Irt);
  const finalAmountToman = maxIrt("0", subIrt(amountToman, serviceFee));
  return {
    withdrawUuid: response.fiat_withdraw_uuid,
    amountToman,
    serviceFee,
    finalAmountToman,
    destinationBankAccountUuid: destinationAccount.bank_account_uuid,
    destinationSheba: String(destinationAccount.sheba_number ?? ""),
    destinationBankType:
      destinationAccount.bank_type_meta?.persian_name ??
      String(destinationAccount.bank_account_uuid),
    createdAt: response.created_at,
    withdrawStatusType: response.withdraw_status_type,
  };
}
