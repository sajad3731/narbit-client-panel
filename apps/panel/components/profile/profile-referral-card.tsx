"use client";

import { ThemedImage } from "@/app/_components/themed-image";
import { useAuthStore } from "@/lib/auth";
import { getStoredUserUuid } from "@/lib/auth/mobile-bridge";
import {
  getApiRouterTypeREFERRALGetReferralConfigQueryKey,
  useApiRouterTypeREFERRALGetReferralConfig,
} from "@narbit/data";
import { Button, cn } from "@narbit/uikit";
import { ChevronLeft, Copy } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { FeatureGate } from "../features";

const ProfileReferralCard = () => {
  const router = useRouter();

  const userUuid = useAuthStore((s) => s.user?.id) ?? getStoredUserUuid() ?? "";
  const referralConfigQuery = useApiRouterTypeREFERRALGetReferralConfig(
    userUuid,
    {
      query: {
        queryKey: getApiRouterTypeREFERRALGetReferralConfigQueryKey(userUuid),
        enabled: Boolean(userUuid),
      },
    }
  );

  const referralConfig =
    referralConfigQuery.data?.status === 200
      ? referralConfigQuery.data.data
      : null;
  const referCode = referralConfig?.refer_code ?? "";

  const handleCopyCode = async () => {
    if (!referCode) {
      toast.error("کد دعوت در دسترس نیست.");
      return;
    }

    try {
      await navigator.clipboard.writeText(referCode);
      toast.success("کد دعوت کپی شد.");
    } catch {
      toast.error("کپی کد دعوت ناموفق بود.");
    }
  };

  return (
    <FeatureGate feature="PROFILE_REFERRAL">
      {({ displayType }) =>
        displayType === "VISIBLE" ? (
          <div
            className="relative flex w-full cursor-pointer items-center justify-between overflow-hidden rounded-lg bg-primary-foreground p-4"
            onClick={() => {
              router.push("/profile/referrals");
            }}
          >
            <div className="relative z-3">
              <div className="flex items-center gap-x-1">
                <div className="text-sm font-semibold text-foreground">
                  دعوت از دوستان
                </div>
                <ChevronLeft className="h-4 w-4 text-muted-foreground" />
              </div>
              <div
                className="mt-1.5 flex w-fit! items-center justify-center gap-x-2 rounded-full bg-muted px-3 py-2"
                onClick={(e) => {
                  e.stopPropagation();
                  void handleCopyCode();
                }}
              >
                <div className="text-xs font-medium text-foreground">
                  {referCode}
                </div>
                <Button
                  variant={"ghost"}
                  className="h-4! w-4! p-0! hover:bg-transparent!"
                >
                  <Copy className="h-4! w-4!" />
                </Button>
              </div>
            </div>

            {/* ----light-and-image------- */}
            <Light />

            <ThemedImage
              src={"/assets/images/dashboard/referral-card-image.webp"}
              alt="referral-card-image"
              width={140}
              height={140}
              className="absolute -bottom-4 left-0 z-2 h-[110%]! w-fit!"
            />
          </div>
        ) : null
      }
    </FeatureGate>
  );
};

export default ProfileReferralCard;

const stars = [
  { bottom: "8%", left: "4%", size: 2, rotate: 15 },
  { bottom: "12%", left: "10%", size: 4, rotate: -10 },
  { bottom: "20%", left: "5%", size: 4, rotate: 30 },
  { bottom: "19%", left: "12%", size: 6, rotate: 5 },
  { bottom: "33%", left: "20%", size: 1, rotate: -25 },
  { bottom: "-4%", left: "30%", size: 6, rotate: 40 },
  { bottom: "-5%", left: "35%", size: 2, rotate: -15 },
  { bottom: "19%", left: "30%", size: 1, rotate: 20 },
  { bottom: "1%", left: "40%", size: 3, rotate: -30 },
  { bottom: "44%", left: "60%", size: 3, rotate: 10 },
  { bottom: "6%", left: "65%", size: 6, rotate: 20 },
  { bottom: "38%", left: "67%", size: 7, rotate: 30 },
  { bottom: "2%", left: "80%", size: 2, rotate: 10 },
  { bottom: "20%", left: "85%", size: 2, rotate: 50 },
  { bottom: "44%", left: "10%", size: 3, rotate: 10 },
  { bottom: "6%", left: "25%", size: 6, rotate: 20 },
  { bottom: "38%", left: "37%", size: 7, rotate: 30 },
  { bottom: "2%", left: "40%", size: 2, rotate: 10 },
  { bottom: "20%", left: "45%", size: 2, rotate: 50 },
  { bottom: "8%", left: "84%", size: 2, rotate: 15 },
  { bottom: "12%", left: "70%", size: 4, rotate: -10 },
  { bottom: "20%", left: "90%", size: 4, rotate: 30 },
  { bottom: "19%", left: "82%", size: 6, rotate: 5 },
  { bottom: "43%", left: "60%", size: 1, rotate: -25 },
  { bottom: "50%", left: "75%", size: 6, rotate: 40 },
  { bottom: "-5%", left: "85%", size: 2, rotate: -15 },
  { bottom: "19%", left: "77%", size: 1, rotate: 20 },
  { bottom: "19%", left: "30%", size: 1, rotate: 20 },
  { bottom: "1%", left: "40%", size: 3, rotate: -30 },
  { bottom: "44%", left: "99%", size: 3, rotate: 10 },
  { bottom: "6%", left: "97%", size: 6, rotate: 20 },
  { bottom: "48%", left: "90%", size: 7, rotate: 30 },
  { bottom: "10%", left: "98%", size: 2, rotate: 10 },
  { bottom: "40%", left: "101%", size: 2, rotate: 50 },
  { bottom: "44%", left: "100%", size: 3, rotate: 10 },
  { bottom: "8%", left: "4%", size: 2, rotate: 15 },
  { bottom: "12%", left: "10%", size: 4, rotate: -10 },
  { bottom: "20%", left: "115%", size: 4, rotate: 30 },
  { bottom: "19%", left: "125%", size: 6, rotate: 5 },
  { bottom: "38%", left: "135%", size: 1, rotate: -25 },
  { bottom: "-4%", left: "145%", size: 6, rotate: 40 },
  { bottom: "44%", left: "99%", size: 3, rotate: 10 },
  { bottom: "6%", left: "97%", size: 2, rotate: 20 },
  { bottom: "48%", left: "90%", size: 1, rotate: 30 },
  { bottom: "10%", left: "98%", size: 0.5, rotate: 10 },
  { bottom: "40%", left: "101%", size: 1, rotate: 50 },
  { bottom: "44%", left: "100%", size: 1, rotate: 10 },
  { bottom: "8%", left: "110%", size: 4, rotate: 15 },
  { bottom: "12%", left: "120%", size: 4, rotate: -10 },
];

const Light = ({ className }: { className?: string }) => {
  return (
    <div className="absolute -bottom-1 -left-1 z-1 h-[120px] w-[120px]">
      <div
        className={cn(
          "absolute -bottom-10 left-2 h-full w-full rounded-full bg-[#FF5C00] blur-[50px]",
          className
        )}
      ></div>
      {stars.map((star, index) => (
        <Image
          key={index}
          src="/assets/images/result/result-light-star.webp"
          alt=""
          width={star.size}
          height={star.size}
          className="pointer-events-none absolute opacity-25 select-none"
          style={{
            bottom: star.bottom,
            left: star.left,
            transform: `rotate(${star.rotate ?? 0}deg)`,
          }}
        />
      ))}
    </div>
  );
};
