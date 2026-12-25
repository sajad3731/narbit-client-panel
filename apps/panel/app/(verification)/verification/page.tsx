"use client";

import { ApiError } from "@/components/api-error";
import { useProfileUser } from "@/components/profile";
import {
  type KYCLevelType,
  useApiRouterTypeFIATGetKycLimitationConfigsPublic,
} from "@narbit/data";
import { Button, cn, Skeleton } from "@narbit/uikit";
import { Check, ChevronLeft, ChevronRight, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getWithdrawFeatureTitle } from "./_lib/limitation-text";
import { ThemedImage } from "@/app/_components/themed-image";
import { LevelGlow } from "@/components/verification/level-glow";
import {
  getLevelGlowClassName,
  KYC_LEVEL_IMAGES,
} from "@/components/verification/kyc-level-art";
import { useBackStack } from "@/lib/back-stack";

const levels: {
  level: KYCLevelType;
  title: string;
  features: { title: string; isActive: boolean }[];
  requirement?: string[];
  image: string;
  button?: {
    title: string;
    link: string;
    // action: () => void;
  };
}[] = [
  {
    level: "BASIC",
    title: "پایه",
    features: [
      {
        title: "واریز نامحدود رمزارز",
        isActive: true,
      },
      {
        title: "عدم برداشت رمزارز",
        isActive: false,
      },
      {
        title: "عدم واریز تومان",
        isActive: false,
      },
      {
        title: "عدم برداشت تومان",
        isActive: false,
      },
    ],
    image: KYC_LEVEL_IMAGES.BASIC,
  },
  {
    level: "ONE",
    title: "یک",
    features: [
      {
        title: "واریز نامحدود رمزارز",
        isActive: true,
      },
      {
        title: "واریز نامحدود تومان",
        isActive: true,
      },
    ],
    image: KYC_LEVEL_IMAGES.ONE,
    requirement: ["تاریخ تولد", "کد ملی"],
    button: {
      title: "ارتقاء",
      link: "/verification/level1/onboarding",
    },
  },
  {
    level: "TWO",
    title: "دو",
    features: [
      {
        title: "واریز نامحدود رمزارز",
        isActive: true,
      },
      {
        title: "واریز نامحدود تومان",
        isActive: true,
      },
    ],
    image: KYC_LEVEL_IMAGES.TWO,
    requirement: [
      "کدپستی محل سکونت",
      "تصویر کارت شناسایی",
      "احراز هویت تصویری",
    ],
    button: {
      title: "ارتقاء",
      link: "/verification/level2/onboarding",
    },
  },
  {
    level: "VIP",
    title: "ویژه",
    features: [
      {
        title: "واریز نامحدود رمزارز",
        isActive: true,
      },
      {
        title: "واریز نامحدود تومان",
        isActive: true,
      },
      {
        title: "برداشت نامحدود رمزارز",
        isActive: true,
      },
      {
        title: "برداشت نامحدود تومان",
        isActive: true,
      },
    ],
    image: KYC_LEVEL_IMAGES.VIP,
    button: {
      title: "ارتباط با پشتیبانی",
      link: "/verification?support=true",
    },
  },
];

const findNextLevel = (level: KYCLevelType): KYCLevelType | undefined => {
  switch (level) {
    case "BASIC":
      return "ONE";
    case "ONE":
      return "TWO";
    case "TWO":
      return "VIP";
    case "ZEROTH":
    case "LEGAL":
    case "VIP":
      return undefined;
  }
};

const Page = () => {
  const { goBack } = useBackStack();
  const [levelsInfo, setLevelsInfo] = useState([...levels]);

  const {
    kycLevel,
    kycStatus,
    kycCta,
    isLoading: isUseProfileUserLoaing,
    isError: isUseProfileUserError,
  } = useProfileUser();

  const {
    data: KycLimitation,
    isLoading: isKycLimitationLoading,
    isError: isKycLimitationError,
  } = useApiRouterTypeFIATGetKycLimitationConfigsPublic();

  const KycLimitationLevel1 = KycLimitation?.data["ONE"];
  const KycLimitationLevel2 = KycLimitation?.data["TWO"];

  const isLoading = isUseProfileUserLoaing || isKycLimitationLoading;
  const isError = isUseProfileUserError || isKycLimitationError;

  useEffect(() => {
    if (KycLimitationLevel1 && KycLimitationLevel2 && kycLevel && !isLoading) {
      const newList = [...levels];
      newList.forEach((item, index) => {
        if (item.level === "ONE") {
          const newFeatures = [];
          newFeatures.push({
            title: getWithdrawFeatureTitle(
              "crypto",
              KycLimitationLevel1?.crypto_maximum_withdraw_amount_24h_irr
            ),
            isActive: true,
          });
          newFeatures.push({
            title: getWithdrawFeatureTitle(
              "fiat",
              KycLimitationLevel1?.fiat_maximum_withdraw_amount_24h_irr
            ),
            isActive: true,
          });
          if (newList[index].features.length < 4) {
            newList[index].features.push(...newFeatures);
          }
        } else if (item.level === "TWO") {
          const newFeatures = [];
          newFeatures.push({
            title: getWithdrawFeatureTitle(
              "crypto",
              KycLimitationLevel2?.crypto_maximum_withdraw_amount_24h_irr
            ),
            isActive: true,
          });
          newFeatures.push({
            title: getWithdrawFeatureTitle(
              "fiat",
              KycLimitationLevel2?.fiat_maximum_withdraw_amount_24h_irr
            ),
            isActive: true,
          });
          if (newList[index].features.length < 4) {
            newList[index].features.push(...newFeatures);
          }
        }
      });

      // eslint-disable-next-line react-hooks/set-state-in-effect -- build level cards once limitation configs load
      setLevelsInfo([...newList]);
    }
  }, [kycLevel, KycLimitationLevel1, KycLimitationLevel2, isLoading]);

  const nextLevel = findNextLevel(kycLevel);
  // Shared KYC status (components/profile/kyc-status.ts): a started level-2
  // upgrade keeps offering to continue it, as on the dashboard and profile.
  const nextLevelInfo = levelsInfo.find((item) => item.level === nextLevel);
  const nextLevelButton =
    kycStatus === "level2_in_progress" && kycCta
      ? { title: kycCta.label, link: kycCta.href }
      : nextLevelInfo?.button;

  if (isError) {
    return (
      <div className="w-full">
        <Button
          variant={"ghost"}
          className="h-4! p-0! text-muted-foreground! hover:bg-transparent!"
          onClick={() => {
            void goBack();
          }}
        >
          <ChevronRight className="h-4! w-4!" />
          بازگشت
        </Button>
        <div className="text-xl font-bold text-foreground lg:mt-10">
          احراز هویت
        </div>
        <div className="mt-4 w-full rounded-xl border border-muted py-20">
          <ApiError />
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      <Button
        variant={"ghost"}
        className="h-4! p-0! text-muted-foreground! hover:bg-transparent!"
        onClick={() => {
          void goBack();
        }}
      >
        <ChevronRight className="h-4! w-4!" />
        بازگشت
      </Button>
      <div className="mt-4 text-xl font-bold text-foreground lg:mt-10">
        احراز هویت
      </div>
      {isLoading ? (
        <Loading />
      ) : (
        <div className="mt-4 flex w-full flex-col gap-4 lg:flex-row">
          {levelsInfo.map((item) => (
            <div
              key={item.level}
              className="relative flex-1 overflow-hidden rounded-xl bg-primary-foreground px-4 py-6 pb-14 shadow-lg lg:h-80 lg:bg-background lg:pb-6"
            >
              <div className="flex h-8 w-full items-center justify-between">
                <div className="text-sm font-bold text-foreground">
                  سطح {item.title}
                </div>
                {kycLevel === item.level && (
                  <div className="rounded-lg bg-background px-3 py-2 text-xs font-medium text-muted-foreground lg:bg-transparent lg:p-0">
                    سطح فعلی
                  </div>
                )}

                {nextLevel === item.level && (
                  <Link href={nextLevelButton?.link ?? ""}>
                    <Button size={"sm"} className="h-8!">
                      {nextLevelButton?.title}
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                  </Link>
                )}
              </div>

              <div className="mt-3 flex w-full flex-col gap-y-2">
                {item.features.map((subItem, subIndex) => (
                  <div
                    key={subIndex}
                    className="flex w-full items-center gap-x-2"
                  >
                    <div className="flex h-4 w-4 items-center justify-center rounded-full bg-background lg:bg-transparent">
                      {subItem.isActive ? (
                        <Check className="h-3 w-3 text-[#22C55E] lg:h-4 lg:w-4" />
                      ) : (
                        <X className="h-3 w-3 text-destructive lg:h-4 lg:w-4" />
                      )}
                    </div>
                    <div
                      className={cn(
                        "text-xs font-normal text-muted-foreground",
                        nextLevel === item.level && "text-foreground"
                      )}
                    >
                      {subItem.title}
                    </div>
                  </div>
                ))}
              </div>

              {!!item.requirement && nextLevel === item.level && (
                <div className="mt-4 w-full">
                  <div className="text-xs font-bold text-foreground">
                    نیازمندی‌ها
                  </div>
                  <div className="mt-2 flex w-full flex-col gap-y-2">
                    {item.requirement.map((subItem, subIndex) => (
                      <div
                        key={subIndex}
                        className="flex w-full items-center gap-x-2"
                      >
                        <div className="flex h-4 w-4 items-center justify-center">
                          <div className="h-2 w-2 rounded-full bg-[#FF5C00]"></div>
                        </div>
                        <div
                          className={cn(
                            "text-xs font-normal text-muted-foreground",
                            nextLevel === item.level && "text-foreground"
                          )}
                        >
                          {subItem}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ----image---------- */}
              <LevelGlow
                className="-left-10"
                glowClassName={getLevelGlowClassName(item.level)}
              />

              <ThemedImage
                src={item.image}
                alt="level-image"
                width={140}
                height={140}
                className="absolute -bottom-6 -left-2 z-2"
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Page;

const Loading = () => {
  return (
    <div className="mt-4 flex w-full flex-col gap-4 lg:flex-row">
      {[1, 2, 3, 4].map((item) => (
        <div
          key={item}
          className="relative flex-1 overflow-hidden rounded-xl bg-primary-foreground px-4 py-6 pb-14 shadow-lg lg:h-80 lg:bg-background lg:pb-6"
        >
          <div className="flex h-8 w-full items-center justify-between">
            <Skeleton className="h-5 w-12 rounded-full" />
            <Skeleton className="h-5 w-12 rounded-full" />
          </div>

          <div className="mt-2 flex w-full flex-col gap-y-2">
            {[11, 12, 13, 14].map((subItem) => (
              <div key={subItem} className="flex w-full items-center gap-x-2">
                <Skeleton className="h-4 w-4 rounded-full" />
                <Skeleton className="h-4 w-20 rounded-full" />
              </div>
            ))}
          </div>

          {/* ----image---------- */}

          <Skeleton className="absolute -bottom-6 -left-3 z-2 h-[140px] w-[140px] rounded-full" />
        </div>
      ))}
    </div>
  );
};
