"use client";

import { useProfileUser } from "@/components/profile";
import { useVerificationLeave } from "@/components/verification/verification-leave-guard";
import {
  type GetUserOutputDTOV1KycInfo,
  useApiRouterTypeKYCGetKycVideoStatus,
} from "@narbit/data";
import { Button, cn } from "@narbit/uikit";
import {
  Camera,
  ChevronLeft,
  CircleCheck,
  CircleHelp,
  Clock3,
  IdCard,
  type LucideIcon,
  MapPin,
  Sparkles,
  TriangleAlert,
  Video,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { type ReactNode } from "react";
import "./style.css";

const checkPassedStep = (
  kycInfo: GetUserOutputDTOV1KycInfo
): {
  videoStep: 1 | 2 | 3;
  defaultStep: 1 | 2 | 3;
} => {
  let videoStep: 1 | 2 | 3 = 1;
  let defaultStep: 1 | 2 | 3 = 1;

  if (kycInfo?.national_card_serial_number) {
    videoStep = 3;
  } else if (kycInfo?.address) {
    videoStep = 2;
  }

  if (
    kycInfo?.national_card_file_uuid &&
    kycInfo.national_card_assess_type === "APPROVED"
  ) {
    defaultStep = 3;
  } else if (kycInfo?.address) {
    defaultStep = 2;
  }

  return {
    videoStep,
    defaultStep,
  };
};

const VerificationLevel2Method = () => {
  const { requestLeave } = useVerificationLeave();
  const { userUuid, kycInfo } = useProfileUser();
  const { data: videoStatus } = useApiRouterTypeKYCGetKycVideoStatus(userUuid);

  const attemptsRemaining = videoStatus?.data.attempts_remaining;
  const isSmartDisabled = attemptsRemaining === 0;

  const passedStep: { videoStep: 1 | 2 | 3; defaultStep: 1 | 2 | 3 } = kycInfo
    ? checkPassedStep(kycInfo)
    : { videoStep: 1, defaultStep: 1 };

  const handleBack = () => {
    requestLeave();
  };

  return (
    <div className="w-full">
      <div className="flex w-full items-center justify-between">
        <Button
          variant={"ghost"}
          className="h-6! w-6! p-0!"
          onClick={handleBack}
          data-attr="kyc-level2-method-cancel-btn-cancel-verification"
          id="kyc-level2-method-cancel-btn-cancel-verification"
        >
          <X className="h-6! w-6!" />
        </Button>
        <Button
          variant={"ghost"}
          className="h-6! w-6! p-0!"
          data-attr="kyc-level2-method-help-btn-open-help"
          id="kyc-level2-method-help-btn-open-help"
        >
          <CircleHelp className="h-6! w-6!" />
        </Button>
      </div>

      <div className="mt-5 text-xl font-bold text-foreground">
        روش احراز هویت
      </div>

      <div className="mt-6 flex w-full flex-col gap-y-2">
        <div className="animate-card-reveal w-full opacity-0">
          <VerificationMethodCard
            isDisabled={isSmartDisabled}
            info={{
              title: "احراز هویت هوشمند",
              type: "SMART",
              icon: <Sparkles className="h-6 w-6 text-foreground" />,
              activeStep: passedStep.videoStep,
              limitation: attemptsRemaining,
              features: [
                {
                  id: 1,
                  title: "اطلاعات پستی",
                  icon: MapPin,
                  step: 1,
                },
                {
                  id: 2,
                  title: "سریال کارت ملی",
                  icon: IdCard,
                  step: 2,
                },
                {
                  id: 3,
                  title: "ضبط ویدیو",
                  icon: Video,
                  step: 3,
                },
                {
                  id: 4,
                  title: "در اسرع وقت",
                  icon: Clock3,
                },
              ],
            }}
          />
        </div>
        <div
          className="animate-card-reveal opacity-0"
          style={{ animationDelay: `80ms` }}
        >
          <VerificationMethodCard
            info={{
              title: "احراز هویت عادی",
              type: "DEFAULT",
              icon: <Camera className="h-6 w-6 text-foreground" />,
              activeStep: passedStep.defaultStep,
              features: [
                {
                  id: 1,
                  title: "اطلاعات پستی",
                  icon: MapPin,
                  step: 1,
                },
                {
                  id: 2,
                  title: "تصویر کارت شناسایی",
                  icon: IdCard,
                  step: 2,
                },
                {
                  id: 3,
                  title: "سلفی با متن تعهدنامه",
                  icon: Camera,
                  step: 3,
                },
                {
                  id: 4,
                  title: "کمتر از ۲ روز کاری",
                  icon: Clock3,
                },
              ],
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default VerificationLevel2Method;

type VerificationMethodType = "DEFAULT" | "SMART";

interface VerificationMethodCardProps {
  info: {
    title: string;
    type: VerificationMethodType;
    icon: ReactNode;
    features: {
      id: number;
      icon: LucideIcon;
      title: string;
      step?: 1 | 2 | 3;
    }[];
    activeStep: 1 | 2 | 3;
    limitation?: number;
  };
  isDisabled?: boolean;
}

const STEP_ROUTES: Record<VerificationMethodType, string[]> = {
  DEFAULT: ["/postal", "/national-card", "/personal-image"],
  SMART: ["/postal", "/national-card", "/video"],
};

const VerificationMethodCard = ({
  info,
  isDisabled = false,
}: VerificationMethodCardProps) => {
  const router = useRouter();

  const onSelect = () => {
    const baseRoute = `/verification/level2/method/${info.type.toLowerCase()}`;
    const nextStep = STEP_ROUTES[info.type][info.activeStep - 1];
    router.push(`${baseRoute}${nextStep}`);
  };

  return (
    <div
      className={cn(
        "w-full cursor-pointer rounded-lg bg-primary-foreground p-4",
        isDisabled && "cursor-not-allowed"
      )}
      onClick={() => {
        if (!isDisabled) {
          onSelect();
        }
      }}
      data-attr="kyc-level2-method-card-select-verification-method"
      id={`kyc-level2-method-card-select-verification-method-${info.type.toLowerCase()}`}
      data-ph-capture-attribute-method={info.type}
    >
      <div className={cn("w-full", isDisabled && "opacity-30")}>
        <div className="flex w-full items-center justify-between">
          <div className="flex items-center gap-x-2">
            {info.icon}
            <div className="text-sm font-bold text-foreground">
              {info.title}
            </div>
          </div>
          {isDisabled ? (
            <div className="rounded-full bg-muted-foreground px-2.5 py-0.5 text-xs font-medium text-background">
              غیرفعال
            </div>
          ) : (
            <ChevronLeft className="h-4 w-4 text-muted-foreground" />
          )}
        </div>
        <div className="mt-2 w-full">
          {info.features.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.id}
                className="flex w-full items-center gap-x-2.5 py-2"
              >
                {item.step && item.step < info.activeStep ? (
                  <CircleCheck className="h-4 w-4 text-[#22C55E]" />
                ) : (
                  <Icon className="h-4 w-4 text-muted-foreground" />
                )}
                <div
                  className={cn(
                    "text-xs font-medium text-muted-foreground",
                    item.step && item.step < info.activeStep && "text-[#22C55E]"
                  )}
                >
                  {item.title}
                </div>
              </div>
            );
          })}
          {info.limitation != null && info.limitation < 3 && (
            <div className="flex w-full items-center gap-x-2.5 py-2">
              <TriangleAlert className="h-4 w-4 text-[#FF5C00]" />
              <div className="text-xs font-medium text-[#FF5C00]">
                {info.limitation} تلاش باقی‌مانده
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
