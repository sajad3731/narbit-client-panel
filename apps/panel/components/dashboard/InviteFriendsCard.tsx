"use client";

import { useAuthStore } from "@/lib/auth";
import { getStoredUserUuid } from "@/lib/auth/mobile-bridge";
import {
  getApiRouterTypeREFERRALGetReferralConfigQueryKey,
  useApiRouterTypeREFERRALGetReferralConfig,
} from "@narbit/data";
import { toast } from "sonner";
import { Copy, Gift, Share2 } from "lucide-react";
import { Button, cn } from "@narbit/uikit";
import Image from "next/image";
import { ThemedImage } from "@/app/_components/themed-image";

function InviteFriendsCard() {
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
  const inviteLink = referralConfig?.invite_link ?? "";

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

  const handleShareLink = async () => {
    if (!inviteLink) {
      toast.error("لینک دعوت در دسترس نیست.");
      return;
    }

    if (typeof navigator.share === "function") {
      try {
        await navigator.share({
          url: inviteLink,
          title: "دعوت دوستان",
          text: "با لینک دعوت من در ناربیت عضو شو.",
        });
        return;
      } catch {
        // Ignore share cancel and fallback to copy.
      }
    }

    try {
      await navigator.clipboard.writeText(inviteLink);
      toast.success("لینک دعوت کپی شد.");
    } catch {
      toast.error("اشتراک گذاری لینک ناموفق بود.");
    }
  };

  return (
    <div
      className={`relative flex flex-col gap-4 overflow-hidden rounded-2xl border border-muted bg-background p-4 sm:p-6 lg:flex-row lg:border-none`}
    >
      <div className="relative z-3 flex items-center gap-3">
        <div>
          <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <Gift className="lg: hidden h-6 w-6 text-[#FF5C00]" />
            دعوت از دوستان
          </h3>
          <p className="hidden text-xs leading-relaxed text-muted-foreground lg:mt-1 lg:inline-block">
            با دعوت از دوستان خود به ناریبت، پاداش دریافت کنید.
          </p>
          <p className="mt-4 text-xs leading-relaxed text-muted-foreground lg:hidden">
            از دوستان خود دعوت کنید.
          </p>
          <div className={`mt-4 flex items-center gap-2 lg:mt-2`}>
            <Button
              onClick={handleCopyCode}
              disabled={referralConfigQuery.isLoading}
              variant="secondary"
              size="sm"
              className="h-8! flex-1 gap-2"
              data-attr="home-invite-friends-copy-btn-copy-referral-code"
              id="home-invite-friends-copy-btn-copy-referral-code"
            >
              <Copy className="h-4 w-4" />
              <span className="hidden lg:inline"> کپی کد دعوت</span>
              <span className="lg:hidden"> کپی </span>
            </Button>
            <Button
              onClick={handleShareLink}
              disabled={referralConfigQuery.isLoading}
              variant="secondary"
              size="sm"
              className="h-8! flex-1 gap-2"
              data-attr="home-invite-friends-share-btn-share-invite-link"
              id="home-invite-friends-share-btn-share-invite-link"
            >
              <Share2 className="h-4 w-4" />
              اشتراک گذاری لینک
            </Button>
          </div>
        </div>
      </div>

      {/* ----light-and-image------- */}
      <Light />

      <ThemedImage
        src={"/assets/images/dashboard/referral-card-image.webp"}
        alt="referral-card-image"
        width={140}
        height={140}
        className="absolute -bottom-4 -left-2 z-2 h-[120px] w-[120px] lg:-bottom-6 lg:left-6 lg:h-[140px] lg:w-[140px]"
      />
    </div>
  );
}

export default InviteFriendsCard;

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
    <div className="absolute bottom-0 left-0 z-1 h-[150px] w-[150px]">
      <div
        className={cn(
          "absolute -bottom-28 left-6 h-full w-full rounded-full bg-[#FF5C00] blur-[50px]",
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
