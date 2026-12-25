"use client";

import React, { useCallback, useState } from "react";
import { Button, cn, Skeleton } from "@narbit/uikit";
import {
  ChevronLeft,
  CircleUser,
  IdCard,
  CalendarHeart,
  Rocket,
  ShieldCheck,
  ShieldAlert,
} from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import {
  getApiRouterTypeB2BGetLegalIdentityQueryKey,
  getApiRouterTypeUSERGetUserQueryKey,
  KYCLevelType,
  useApiRouterTypeB2BGetLegalIdentity,
} from "@narbit/data";
import { InfoListItem, useProfileUser } from "@/components/profile";
import {
  ChangePhoneModal,
  ChangeAddressModal,
  ChangeEmailModal,
} from "@/components/profile/modals";
import { FeatureGate } from "@/components/features";
import { LevelGlow } from "@/components/verification/level-glow";
import {
  getLevelGlowClassName,
  KYC_LEVEL_IMAGES,
} from "@/components/verification/kyc-level-art";
import { ThemedImage } from "@/app/_components/themed-image";
import Link from "next/link";
import OrganizationInfoModal from "@/components/profile/modals/organization-info-modal";

type KycLevelCardContent = {
  /** Level whose artwork and glow the card shows. */
  level: KYCLevelType;
  title: string;
  cta: {
    label: string;
    href: string;
    /** Brand-filled upgrade button, as opposed to a plain muted link. */
    isUpgrade: boolean;
  };
};

const USER_LEVELS_CTA = {
  label: "سطوح کاربری",
  href: "/verification",
  isUpgrade: false,
};

const BASIC_LEVEL_CARD: KycLevelCardContent = {
  level: KYCLevelType.BASIC,
  title: "سطح پایه",
  cta: {
    label: "ارتقاء به سطح یک",
    href: "/verification/level1/onboarding",
    isUpgrade: true,
  },
};

const KYC_LEVEL_CARDS: Record<KYCLevelType, KycLevelCardContent> = {
  [KYCLevelType.ZEROTH]: BASIC_LEVEL_CARD,
  [KYCLevelType.BASIC]: BASIC_LEVEL_CARD,
  [KYCLevelType.ONE]: {
    level: KYCLevelType.ONE,
    title: "سطح یک",
    cta: {
      label: "ارتقاء به سطح دو",
      href: "/verification/level2/onboarding",
      isUpgrade: true,
    },
  },
  [KYCLevelType.TWO]: {
    level: KYCLevelType.TWO,
    title: "سطح دو",
    cta: USER_LEVELS_CTA,
  },
  [KYCLevelType.VIP]: {
    level: KYCLevelType.VIP,
    title: "سطح VIP",
    cta: USER_LEVELS_CTA,
  },
  [KYCLevelType.LEGAL]: {
    level: KYCLevelType.LEGAL,
    title: "سطح سازمانی",
    cta: USER_LEVELS_CTA,
  },
};

/**
 * Module-scoped so its identity is stable across ProfileInfoPage renders.
 * (When it was declared inline, each parent render produced a new component
 * type, remounting it and — with staleTime: 0 — refetching user info in a loop.)
 */
function KycStatusCard() {
  const { kycLevel, kycStatus, kycCta, userUuid, isLoading } = useProfileUser();

  const [isOrganizationInfoModalOpen, setIsOrganizationInfoModalOpen] =
    useState(false);

  const closeOrganizationInfoModal = () => {
    setIsOrganizationInfoModalOpen(false);
  };

  const isOrganizational = kycLevel === KYCLevelType.LEGAL;

  const { data: legalIdentity } = useApiRouterTypeB2BGetLegalIdentity(
    userUuid,
    {
      query: {
        enabled: !!userUuid && isOrganizational,
        queryKey: getApiRouterTypeB2BGetLegalIdentityQueryKey(userUuid),
      },
    }
  );

  const card = KYC_LEVEL_CARDS[kycLevel] ?? BASIC_LEVEL_CARD;
  // A started level-2 upgrade keeps offering to continue it (shared with the
  // header menu via useProfileUser) — never an "under review" state.
  const cta =
    kycStatus === "level2_in_progress" && kycCta
      ? { ...card.cta, label: kycCta.label, href: kycCta.href }
      : card.cta;

  const title = isOrganizational
    ? (legalIdentity?.data.name ?? card.title)
    : card.title;

  // The shield accompanies every state that has no upgrade left to offer.
  const showShield = !cta.isUpgrade;

  // kycLevel falls back to BASIC until the user loads, so render the shape
  // rather than a level the user may not be on.
  if (isLoading) {
    return (
      <div className="flex h-22 items-center gap-2 overflow-hidden rounded-lg bg-primary-foreground p-4">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-4 w-20 rounded-full" />
          <Skeleton className="h-8 w-28 rounded-lg" />
        </div>
        <Skeleton className="mr-auto h-14 w-14 shrink-0 rounded-full" />
      </div>
    );
  }

  return (
    <>
      <div
        className={cn(
          "relative isolate flex h-22 items-center gap-2 overflow-hidden rounded-lg bg-primary-foreground p-4 [clip-path:inset(0_round_0.5rem)]",
          isOrganizational && "cursor-pointer"
        )}
        onClick={() => {
          if (isOrganizational && legalIdentity?.data) {
            setIsOrganizationInfoModalOpen(true);
          }
        }}
        data-attr="profile-info-kyc-card-open-organization-info"
        id="profile-info-kyc-card-open-organization-info"
      >
        {/* ----light-and-image---------- */}
        <LevelGlow
          className="-left-7"
          glowClassName={getLevelGlowClassName(card.level)}
        />

        {/* 87×98 at x=28/bottom=-12 mirrors the artwork slot in the design, and
            matches the asset's own 260×290 ratio so it is not squashed. */}
        <ThemedImage
          src={KYC_LEVEL_IMAGES[card.level]}
          alt=""
          width={87}
          height={98}
          className="pointer-events-none absolute -bottom-3 left-7 z-2 select-none"
        />

        {showShield && (
          <ShieldCheck className="relative z-10 h-6 w-6 shrink-0 stroke-1 text-[#FF5C00]" />
        )}

        <div className="relative z-10 flex min-w-0 flex-col items-start justify-center gap-2">
          <p className="max-w-full truncate text-xs font-bold text-foreground">
            {title}
          </p>

          {cta.isUpgrade ? (
            <Button
              variant="ghostBrand"
              size="sm"
              className="h-8! min-w-16 gap-1 px-2 text-xs font-medium"
              asChild
            >
              <Link
                href={cta.href}
                data-attr="profile-info-kyc-card-link-start-verification"
                id="profile-info-kyc-card-link-start-verification"
              >
                {cta.label}
                <Rocket className="h-4 w-4" />
              </Link>
            </Button>
          ) : (
            <Link
              href={cta.href}
              className="flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
              onClick={(event) => event.stopPropagation()}
              data-attr="profile-info-kyc-card-link-kyc-levels"
              id="profile-info-kyc-card-link-kyc-levels"
            >
              {cta.label}
              <ChevronLeft className="h-4 w-4 stroke-1" />
            </Link>
          )}
        </div>
      </div>

      {legalIdentity?.data && (
        <OrganizationInfoModal
          isOpen={isOrganizationInfoModalOpen}
          onClose={closeOrganizationInfoModal}
          info={legalIdentity?.data}
        />
      )}
    </>
  );
}

export default function ProfileInfoPage() {
  const queryClient = useQueryClient();
  const {
    userUuid,
    apiUser,
    fullName,
    phoneNumber,
    phoneNumberRaw,
    email,
    nationalCode,
    birthday,
    address,
    isLoading,
    kycLevel,
    emailVerificationStatusType,
  } = useProfileUser();

  const [changePhoneOpen, setChangePhoneOpen] = useState(false);
  const [changeAddressOpen, setChangeAddressOpen] = useState(false);
  const [changeEmailOpen, setChangeEmailOpen] = useState(false);

  const invalidateUser = useCallback(() => {
    void queryClient.invalidateQueries({
      queryKey: getApiRouterTypeUSERGetUserQueryKey(userUuid),
    });
  }, [queryClient, userUuid]);

  const openPhone = useCallback(() => setChangePhoneOpen(true), []);
  const openAddress = useCallback(() => setChangeAddressOpen(true), []);
  const openEmail = useCallback(() => setChangeEmailOpen(true), []);

  return (
    <div className="mx-auto flex w-[calc(100vw-32px)] max-w-[686px] flex-col gap-4 lg:flex-row">
      <div className="flex flex-col gap-3 lg:w-2/5">
        <div className="relative isolate flex flex-col gap-4 overflow-hidden rounded-xl bg-orange-500/10 mask-[linear-gradient(#000_0_0)] p-4 [-webkit-mask-image:linear-gradient(#000_0_0)] [clip-path:inset(0_round_0.75rem)]">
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

          <div className="relative z-10 flex min-w-0 flex-col items-center gap-4 lg:items-start">
            <CircleUser className="h-6 w-6 shrink-0 text-muted-foreground" />
            <div className="flex min-w-0 flex-col gap-1">
              <span className="truncate text-lg font-bold text-foreground">
                {fullName || "اطلاعات کاربری"}
              </span>
            </div>
            <div className="relative z-10 flex w-full justify-between rounded-lg bg-background/40 px-3 py-2">
              {kycLevel !== KYCLevelType.BASIC ? (
                <>
                  <div className="flex items-center gap-1">
                    <span className="text-xs font-medium text-muted-foreground">
                      {birthday}
                    </span>
                    <CalendarHeart className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-xs font-medium text-muted-foreground">
                      {nationalCode}
                    </span>
                    <IdCard className="h-4 w-4 text-muted-foreground" />
                  </div>
                </>
              ) : (
                <span className="mx-auto text-center text-xs font-medium text-muted-foreground">
                  حساب شما احراز هویت نشده است.
                </span>
              )}
            </div>
          </div>
        </div>
        <KycStatusCard />
      </div>

      {kycLevel === KYCLevelType.BASIC ? (
        <div className="relative mx-auto my-auto flex h-full min-h-[50vh] max-w-52 flex-col items-center justify-center gap-4 overflow-hidden rounded-lg bg-background text-center lg:min-h-0">
          <ShieldAlert className="h-10 w-10 stroke-1 text-muted-foreground" />
          <div className="flex min-w-0 flex-col items-center gap-1">
            <p className="text-xs font-semibold text-foreground">
              نیاز به احراز هویت
            </p>
            <p className="text-xs font-medium text-muted-foreground">
              شما برای دسترسی به این بخش نیاز به احراز هویت دارید.
            </p>
          </div>
          <Button
            className="mx-auto flex gap-1"
            size="sm"
            variant="secondary"
            asChild
          >
            <Link
              href="/verification/level1/onboarding"
              data-attr="profile-info-kyc-required-link-start-verification"
              id="profile-info-kyc-required-link-start-verification"
            >
              شروع احراز هویت
              <ChevronLeft className="h-4 w-4 stroke-1 text-foreground" />
            </Link>
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-6 lg:w-3/5" dir="rtl">
          <div>
            {isLoading ? (
              <div className="flex flex-col gap-3">
                <Skeleton className="h-12 w-full rounded-lg" />
                <Skeleton className="h-12 w-full rounded-lg" />
                <Skeleton className="h-12 w-full rounded-lg" />
              </div>
            ) : (
              <>
                <InfoListItem
                  label="شماره همراه"
                  value={phoneNumber}
                  onEdit={openPhone}
                  editDisabled={kycLevel === KYCLevelType.LEGAL}
                  analyticsId="profile-info-phone-btn-change-phone"
                />
                <FeatureGate feature="PROFILE_EMAIL">
                  {({ displayType, badge }) => (
                    <InfoListItem
                      label="ایمیل"
                      value={email}
                      onEdit={openEmail}
                      editDisabled={
                        displayType === "DISABLED" ||
                        kycLevel === KYCLevelType.LEGAL
                      }
                      editBadgeLabel={
                        displayType === "DISABLED"
                          ? badge?.text
                          : apiUser?.email &&
                              emailVerificationStatusType === "PENDING"
                            ? "تایید نشده"
                            : undefined
                      }
                      analyticsId="profile-info-email-btn-change-email"
                    />
                  )}
                </FeatureGate>
                <InfoListItem
                  label="محل سکونت"
                  value={address}
                  onEdit={openAddress}
                  multiline
                  analyticsId="profile-info-address-btn-change-address"
                />
              </>
            )}
          </div>

          <ChangePhoneModal
            open={changePhoneOpen}
            onOpenChange={setChangePhoneOpen}
            currentPhone={phoneNumberRaw || apiUser?.phone_number || ""}
            userUuid={userUuid}
            onSuccess={invalidateUser}
          />
          <ChangeAddressModal
            open={changeAddressOpen}
            onOpenChange={setChangeAddressOpen}
            userUuid={userUuid}
            onSuccess={invalidateUser}
          />
          <ChangeEmailModal
            open={changeEmailOpen}
            onOpenChange={setChangeEmailOpen}
            userUuid={userUuid}
            currentEmail={apiUser?.email ?? ""}
            onSuccess={invalidateUser}
            isConfirmed={
              !!apiUser?.email && emailVerificationStatusType === "VERIFIED"
            }
          />
        </div>
      )}
    </div>
  );
}
