"use client";

import React from "react";
import Link from "next/link";
import { KYCLevelType } from "@narbit/data";
import {
  CircleUser,
  ChevronLeft,
  ShieldAlert,
  ShieldCheck,
  Building,
} from "lucide-react";
import { formatPhoneNumberForDisplay } from "@narbit/utils";
import { useProfileUser } from "./use-profile-user";

type KycCardContent = {
  label: string;
  useWarningIcon: boolean;
};

const DEFAULT_KYC_CARD: KycCardContent = {
  label: "سطح پایه",
  useWarningIcon: true,
};

const KYC_CARD_BY_LEVEL: Record<KYCLevelType, KycCardContent> = {
  [KYCLevelType.ZEROTH]: DEFAULT_KYC_CARD,
  [KYCLevelType.BASIC]: DEFAULT_KYC_CARD,
  [KYCLevelType.ONE]: {
    label: "سطح یک",
    useWarningIcon: false,
  },
  [KYCLevelType.TWO]: {
    label: "سطح دو",
    useWarningIcon: false,
  },
  [KYCLevelType.LEGAL]: {
    label: "سطح سازمانی",
    useWarningIcon: false,
  },
  [KYCLevelType.VIP]: {
    label: "سطح ویژه",
    useWarningIcon: false,
  },
};

export function ProfileIdentityCard() {
  const { apiUser, kycLevel, kycCta } = useProfileUser();

  const fallbackName = [apiUser?.first_name, apiUser?.last_name]
    .filter(Boolean)
    .join(" ")
    .trim();
  const displayName =
    apiUser?.first_name && apiUser?.last_name
      ? `${apiUser.first_name} ${apiUser.last_name}`
      : (fallbackName ?? "حساب کاربری");
  const phoneNumber = apiUser?.phone_number
    ? formatPhoneNumberForDisplay(apiUser.phone_number)
    : undefined;

  const kycCard = KYC_CARD_BY_LEVEL[kycLevel] ?? DEFAULT_KYC_CARD;
  const KycIcon = kycCard.useWarningIcon ? ShieldAlert : ShieldCheck;

  const isOrganizational = kycLevel === "LEGAL";

  return (
    <div className="relative isolate flex flex-col gap-4 overflow-hidden rounded-2xl bg-orange-500/10 mask-[linear-gradient(#000_0_0)] p-4 [-webkit-mask-image:linear-gradient(#000_0_0)] [clip-path:inset(0_round_1rem)]">
      {/* Soft glows via radial-gradient (not filter:blur) — Safari iOS cannot
          clip CSS blur to border-radius even with overflow:hidden. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background: `
            radial-gradient(circle 140px at 0% 100%, rgb(234 88 12 / 0.55), transparent 70%),
            radial-gradient(circle 140px at 100% 100%, rgb(234 88 12 / 0.55), transparent 70%)
          `,
        }}
      />

      <Link
        href="/profile/info"
        className="relative z-10 flex items-center justify-between"
        data-attr="profile-identity-card-link-go-to-profile-info"
        id="profile-identity-card-link-go-to-profile-info"
      >
        <div className="flex min-w-0 items-center gap-4">
          <CircleUser className="h-6 w-6 shrink-0 text-muted-foreground" />
          <div className="flex min-w-0 flex-col gap-1">
            <span className="truncate text-sm font-semibold text-foreground">
              {displayName}
            </span>
            {phoneNumber && (
              <span className="truncate text-xs text-muted-foreground">
                {phoneNumber}
              </span>
            )}
          </div>
        </div>
        <ChevronLeft className="h-4 w-4 shrink-0 stroke-1 text-foreground" />
      </Link>

      <div className="relative z-10 flex items-center justify-between gap-2 rounded-xl bg-transparent-bw-60 p-4 backdrop-blur-xs">
        <div className="flex min-w-0 items-center gap-2">
          {isOrganizational ? (
            <Building className="my-auto h-6 w-6 shrink-0 text-orange-600" />
          ) : (
            <KycIcon className="h-6 w-6 shrink-0 text-orange-600" />
          )}
          <p className="truncate text-xs font-medium text-foreground">
            {kycCard.label}
          </p>
        </div>

        {!isOrganizational && kycCta && (
          <Link
            href={kycCta.href}
            className="relative z-10 flex items-center gap-1 text-xs font-medium text-foreground transition-colors hover:text-primary"
            data-attr="profile-identity-card-kyc-link-start-verification"
            id="profile-identity-card-kyc-link-start-verification"
          >
            {kycCta.label}
            <ChevronLeft className="h-4 w-4 stroke-1" />
          </Link>
        )}
      </div>
    </div>
  );
}
