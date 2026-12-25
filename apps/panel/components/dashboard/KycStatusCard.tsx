"use client";

import { Button, Skeleton } from "@narbit/uikit";
import { useProfileUser } from "../profile";
import { ChevronLeft, Rocket, ShieldCheck } from "lucide-react";
import { type KYCLevelType } from "@narbit/data";
import Link from "next/link";
import { ApiError } from "../api-error";
import { ThemedImage } from "@/app/_components/themed-image";
import { LevelGlow } from "@/components/verification/level-glow";
import {
  getLevelGlowClassName,
  KYC_LEVEL_IMAGES,
} from "@/components/verification/kyc-level-art";

const kycLevels: {
  level: KYCLevelType;
  title: string;
  button: {
    text: string;
    link: string;
  };
  image: string;
}[] = [
  {
    level: "BASIC",
    title: "پایه",
    button: {
      text: "ارتقاء به سطح یک",
      link: "/verification/level1/onboarding",
    },
    image: KYC_LEVEL_IMAGES.BASIC,
  },
  {
    level: "ONE",
    title: "یک",
    button: {
      text: "ارتقاء به سطح دو",
      link: "/verification/level2/onboarding",
    },
    image: KYC_LEVEL_IMAGES.ONE,
  },
  {
    level: "TWO",
    title: "دو",
    button: {
      text: "سطوح کاربری",
      link: "/verification/",
    },
    image: KYC_LEVEL_IMAGES.TWO,
  },
  {
    level: "LEGAL",
    title: "سازمانی",
    button: {
      text: "سطوح کاربری",
      link: "/verification",
    },
    image: KYC_LEVEL_IMAGES.LEGAL,
  },
  {
    level: "VIP",
    title: "ویژه",
    button: {
      text: "سطوح کاربری",
      link: "/verification",
    },
    image: KYC_LEVEL_IMAGES.VIP,
  },
];

const KycStatusCard = () => {
  const { kycLevel, kycStatus, kycCta, isLoading, isError } = useProfileUser();

  // ZEROTH has no card of its own; like the profile, it reads as basic.
  const userKycLeveInfo =
    kycLevels.find((item) => item.level === kycLevel) ?? kycLevels[0];
  // Status and CTA come from the shared KYC status (see
  // components/profile/kyc-status.ts), so the dashboard, profile and header
  // menu agree: a started level-2 upgrade keeps offering to continue it.
  const canUpgrade = kycCta !== null;
  const button =
    kycStatus === "level2_in_progress" && kycCta
      ? { text: kycCta.label, link: kycCta.href }
      : userKycLeveInfo?.button;

  if (isLoading) {
    return (
      <div className="relative h-full w-full overflow-hidden rounded-lg bg-primary-foreground p-4 lg:rounded-2xl lg:bg-background lg:p-8">
        {/* ----content---- */}
        <div className="flex items-center gap-x-2">
          <div>
            <Skeleton className="h-6 w-20 rounded-full" />
            <Skeleton className="mt-1 h-[15px] w-30 rounded-full" />
            <Skeleton className="mt-2 h-8 w-30 rounded-full" />
          </div>
        </div>

        <Skeleton className="absolute -bottom-6 left-6 z-2 h-[100px] w-[100px] rounded-full lg:h-[140px] lg:w-[140px]" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex h-full w-full items-center justify-center rounded-lg bg-primary-foreground p-4 lg:rounded-2xl lg:bg-background lg:p-8">
        <ApiError />
      </div>
    );
  }

  return (
    <div className="relative h-full w-full overflow-hidden rounded-lg bg-primary-foreground p-4 lg:rounded-2xl lg:bg-background lg:p-8">
      {/* ----content---- */}
      <div className="flex items-center gap-x-2">
        {!canUpgrade && (
          <ShieldCheck className="h-6 w-6 stroke-1 text-[#FF5C00] lg:h-8 lg:w-8" />
        )}
        <div>
          <div className="text-xs font-bold text-foreground lg:text-base">
            {` سطح ${userKycLeveInfo?.title}`}
          </div>
          {canUpgrade && (
            <div className="mt-1 hidden text-[10px] font-medium text-muted-foreground lg:block">
              {` احراز هویت شما سطح ${userKycLeveInfo?.title} است.`}
            </div>
          )}
          <Link href={button?.link ?? "#"} className="mt-2 inline-block">
            <Button
              variant={canUpgrade ? "ghostBrand" : "ghost"}
              size={"sm"}
              className={
                canUpgrade ? "h-8!" : "h-4! p-0! hover:bg-transparent!"
              }
            >
              {button?.text}
              {canUpgrade ? (
                <Rocket className="h-4! w-4!" />
              ) : (
                <ChevronLeft className="h-4! w-4!" />
              )}
            </Button>
          </Link>
        </div>
      </div>

      {/* ----light-and-image------- */}
      <LevelGlow
        glowClassName={getLevelGlowClassName(userKycLeveInfo?.level)}
      />

      {userKycLeveInfo?.image && (
        <ThemedImage
          src={userKycLeveInfo.image}
          alt="level-image"
          width={140}
          height={140}
          className="absolute -bottom-6 left-6 z-2 h-[100px] w-[100px] lg:h-[140px] lg:w-[140px]"
        />
      )}
    </div>
  );
};

export default KycStatusCard;
