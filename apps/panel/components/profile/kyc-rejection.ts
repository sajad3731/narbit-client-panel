/**
 * Single source of truth for level-2 KYC document rejections, shared by the
 * dashboard alert, the notification list preview and the notification detail
 * modal so all three name the same documents with the same reasons.
 */
import {
  KYCAssessStatusType,
  NotificationType,
  type KYCAssessRejectionReasonMeta,
  type NotificationOutputDTOV1,
  type UserKYCInfoDTO,
} from "@narbit/data";

export type KycRejectedDocument = "national_card" | "consent_document";

export interface KycDocumentRejection {
  document: KycRejectedDocument;
  /** Persian document name, e.g. "کارت ملی". */
  documentLabel: string;
  /** Short reason (`persian_label`), or null when the meta is missing. */
  reasonLabel: string | null;
  /** Long explanation (`persian_description`), or null when missing. */
  description: string | null;
}

export const KYC_DOCUMENT_LABELS: Record<KycRejectedDocument, string> = {
  national_card: "کارت ملی",
  consent_document: "تعهدنامه",
};

const clean = (text: string | null | undefined) => text?.trim() || null;

function toRejection(
  document: KycRejectedDocument,
  assessType: UserKYCInfoDTO["national_card_assess_type"] | undefined,
  meta: KYCAssessRejectionReasonMeta | null | undefined
): KycDocumentRejection | null {
  // Only a document that is still rejected: once the user re-uploads it the
  // status leaves REJECTED and its old reason no longer applies.
  if (assessType !== KYCAssessStatusType.REJECTED) return null;
  return {
    document,
    documentLabel: KYC_DOCUMENT_LABELS[document],
    reasonLabel: clean(meta?.persian_label),
    description: clean(meta?.persian_description),
  };
}

/** Currently rejected level-2 documents, national card first. */
export function getKycDocumentRejections(
  kycInfo: UserKYCInfoDTO | null | undefined
): KycDocumentRejection[] {
  if (!kycInfo) return [];
  return [
    toRejection(
      "national_card",
      kycInfo.national_card_assess_type,
      kycInfo.national_card_rejection_reason_meta
    ),
    toRejection(
      "consent_document",
      kycInfo.consent_document_assess_type,
      kycInfo.consent_document_rejection_reason_meta
    ),
  ].filter((r): r is KycDocumentRejection => r !== null);
}

/**
 * One-line summary for list previews: document names and reason labels only,
 * e.g. "رد کارت ملی: <reason>" or "رد کارت ملی و تعهدنامه: <reason>، <reason>".
 * Null when nothing is rejected.
 */
export function getKycRejectionSummary(
  rejections: readonly KycDocumentRejection[]
): string | null {
  if (rejections.length === 0) return null;
  const documents = rejections.map((r) => r.documentLabel).join(" و ");
  const reasons = [
    ...new Set(
      rejections
        .map((r) => r.reasonLabel)
        .filter((label): label is string => !!label)
    ),
  ].join("، ");
  return reasons ? `رد ${documents}: ${reasons}` : `رد ${documents}`;
}

/** National card and consent document rejections arrive as level-2 rejections. */
export function isKycDocumentRejectionNotification(
  notification: Pick<NotificationOutputDTOV1, "notification_type"> | null
): boolean {
  return (
    notification?.notification_type === NotificationType.KYC_LEVEL2_REJECTED
  );
}
