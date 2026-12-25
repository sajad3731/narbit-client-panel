/**
 * Single source of truth for the KYC call-to-action shown in the header
 * profile menu and on /profile.
 *
 * `kyc_level_type` is the level the user has COMPLETED. Level 2 is "in
 * progress" as soon as any level-2 field in `kyc_info` is set — partial
 * uploads, pending review, rejections and every video status alike. The menu
 * never shows "under review"; it keeps offering to continue the upgrade.
 *
 * Panel is fa-only today (no LanguageProvider); strings live in
 * `libs/i18n/locales/{fa,en}/panel/profile.json` under `kycStatus`.
 */
import { KYCLevelType, type UserKYCInfoDTO } from "@narbit/data";
import faProfile from "@narbit/i18n/locales/fa/panel/profile.json";

export type ProfileKycStatus =
  | "level1_required"
  | "upgrade_available"
  | "level2_in_progress"
  | "complete";

export interface ProfileKycCta {
  label: string;
  href: string;
}

const messages = faProfile.kycStatus;

const LEVEL1_HREF = "/verification/level1/onboarding";
const LEVEL2_HREF = "/verification/level2/onboarding";

const LEVEL2_FIELDS = [
  "kyc_video_status_type",
  "national_card_assess_type",
  "consent_document_assess_type",
  "consent_document_rejection_reason_type",
  "national_card_rejection_reason_type",
] as const satisfies readonly (keyof UserKYCInfoDTO)[];

function hasLevel2Activity(kycInfo: UserKYCInfoDTO | null | undefined) {
  return LEVEL2_FIELDS.some((field) => kycInfo?.[field] != null);
}

export function getProfileKycStatus(
  kycLevel: KYCLevelType,
  kycInfo: UserKYCInfoDTO | null | undefined
): ProfileKycStatus {
  switch (kycLevel) {
    case KYCLevelType.ZEROTH:
    case KYCLevelType.BASIC:
      return "level1_required";
    case KYCLevelType.ONE:
      return hasLevel2Activity(kycInfo)
        ? "level2_in_progress"
        : "upgrade_available";
    case KYCLevelType.TWO:
    case KYCLevelType.LEGAL:
    case KYCLevelType.VIP:
      return "complete";
    default: {
      const unreachable: never = kycLevel;
      return unreachable;
    }
  }
}

/** The menu CTA for a status, or null when there is nothing left to do. */
export function getProfileKycCta(
  status: ProfileKycStatus
): ProfileKycCta | null {
  switch (status) {
    case "level1_required":
      return { label: messages.startVerification, href: LEVEL1_HREF };
    case "upgrade_available":
      return { label: messages.upgrade, href: LEVEL2_HREF };
    case "level2_in_progress":
      return { label: messages.upgradeInProgress, href: LEVEL2_HREF };
    case "complete":
      return null;
    default: {
      const unreachable: never = status;
      return unreachable;
    }
  }
}
