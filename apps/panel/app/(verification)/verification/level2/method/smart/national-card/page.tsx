"use client";

import { useVerificationLeave } from "@/components/verification/verification-leave-guard";
import {
  useVerificationStepGate,
  VerificationStepLoading,
} from "@/components/verification/use-verification-step-gate";
import { useInvalidateProfileUser } from "@/components/profile";
import { getStoredUserUuid } from "@/lib/auth/mobile-bridge";
import { useAuthStore } from "@/lib/auth/auth-store";
import {
  getApiErrorDetail,
  getApiErrorMessage,
  resolveDisplayType,
  useApiRouterTypeKYCSaveKycVideoNationalCardSerial,
} from "@narbit/data";
import { Button, Input, Progress, Spinner } from "@narbit/uikit";
import { ChevronLeft, ChevronRight, Info } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { SMART_VIDEO_ROUTE } from "../../_lib/routes";

const SERIAL_LENGTH = 10;

const Page = () => {
  const { requestLeave } = useVerificationLeave();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const userUuid = user?.id ?? getStoredUserUuid();
  const invalidateProfileUser = useInvalidateProfileUser();
  const { showLoading } = useVerificationStepGate((info) => {
    if (info?.national_card_serial_number) return SMART_VIDEO_ROUTE;
    return null;
  });

  const [serial, setSerial] = useState("");
  const [submitError, setSubmitError] = useState<string | null>(null);

  const { mutateAsync: saveSerial, isPending } =
    useApiRouterTypeKYCSaveKycVideoNationalCardSerial();

  const isSerialValid = serial.length === SERIAL_LENGTH;

  const handleBack = () => {
    requestLeave();
  };

  const handleSubmit = useCallback(async () => {
    setSubmitError(null);
    if (!isSerialValid) return;
    if (!userUuid) {
      setSubmitError("لطفاً ابتدا وارد شوید.");
      return;
    }
    try {
      await saveSerial({
        userUuid,
        data: { national_card_serial: serial },
      });
      await invalidateProfileUser();
      router.push(SMART_VIDEO_ROUTE);
    } catch (err) {
      const displayType = resolveDisplayType(getApiErrorDetail(err));
      if (displayType === "ALERT" || displayType === "VALIDATION") {
        setSubmitError(
          getApiErrorMessage(err, "fa", "خطایی رخ داد. دوباره تلاش کنید.")
        );
      }
    }
  }, [
    isSerialValid,
    userUuid,
    saveSerial,
    serial,
    router,
    invalidateProfileUser,
  ]);

  if (showLoading) {
    return <VerificationStepLoading />;
  }

  return (
    <div className="h-full w-full lg:h-fit">
      <div className="flex items-center justify-between">
        <Button
          variant="ghost"
          size="sm"
          onClick={handleBack}
          className="gap-1"
          data-attr="kyc-level2-smart-national-card-back-btn-go-back"
          id="kyc-level2-smart-national-card-back-btn-go-back"
        >
          <ChevronRight className="h-4 w-4 stroke-1" />
          بازگشت
        </Button>
      </div>

      <div className="flex h-[calc(100%-32px)] flex-col items-center pt-6 lg:h-fit">
        <div className="flex w-full items-center justify-between gap-2">
          <h1 className="text-xl font-bold text-foreground">سریال کارت ملی</h1>
          <p className="text-base font-bold text-muted-foreground">2/3</p>
        </div>
        <Progress value={55} className="mt-2 h-2 rtl:rotate-180" />

        <div className="mt-4 flex h-[248px] w-[248px] items-center justify-center rounded-2xl bg-muted">
          <Image
            src={
              "/assets/images/verification/level2/national-card-serial-new.webp"
            }
            width={118}
            height={178}
            alt="national-card-serial"
          />
        </div>

        <div className="mt-4 w-full text-sm font-medium text-foreground">
          شماره سریال کارت ملی
        </div>
        <Input
          className="mt-2 w-full"
          placeholder="0123456789"
          value={serial}
          maxLength={SERIAL_LENGTH}
          onChange={(e) => {
            const next = e.target.value
              .replace(/\s/g, "")
              .slice(0, SERIAL_LENGTH);
            setSerial(next);
          }}
          disabled={isPending}
          id="kyc-level2-smart-national-card-serial-input-enter-card-serial"
          data-attr="kyc-level2-smart-national-card-serial-input-enter-card-serial"
        />

        <div className="mt-4 flex w-full items-center gap-x-2">
          <Info className="h-4 w-4 text-muted-foreground" />
          <div className="text-[10px] font-normal text-muted-foreground">
            شماره سریال درج شده در پشت کارت ملی را وارد کنید.
          </div>
        </div>

        {submitError ? (
          <div className="mt-3 w-full text-xs text-destructive">
            {submitError}
          </div>
        ) : null}

        <div className="mt-6 hidden w-full lg:block">
          <Button
            className="w-full"
            onClick={handleSubmit}
            disabled={!isSerialValid || isPending || !userUuid}
            data-attr="kyc-level2-smart-national-card-submit-btn-submit-card-serial"
            id="kyc-level2-smart-national-card-submit-btn-submit-card-serial"
          >
            {isPending ? <Spinner className="h-4 w-4" /> : null}
            ثبت و ادامه
          </Button>
          <div className="mt-6 flex w-full items-center justify-between gap-x-1">
            <div className="text-[10px] font-normal text-muted-foreground">
              اگر کارت ملی هوشمند ندارید از روش احراز هویت عادی استفاده کنید.
            </div>
            <Link
              href={"/verification/level2/method"}
              data-attr="kyc-level2-smart-national-card-change-method-link-change-verification-method"
              id="kyc-level2-smart-national-card-change-method-link-change-verification-method"
            >
              <Button variant={"ghost"} className="p-0! hover:bg-transparent">
                تغییر روش
                <ChevronLeft className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>

        <div className="mt-auto w-full lg:hidden">
          <div className="flex w-full items-center justify-between gap-x-1">
            <div className="text-[10px] font-normal text-muted-foreground">
              اگر کارت ملی هوشمند ندارید از روش احراز هویت عادی استفاده کنید.
            </div>
            <Link
              href={"/verification/level2/method"}
              data-attr="kyc-level2-smart-national-card-mobile-change-method-link-change-verification-method"
              id="kyc-level2-smart-national-card-mobile-change-method-link-change-verification-method"
            >
              <Button variant={"ghost"} className="p-0! hover:bg-transparent">
                تغییر روش
                <ChevronLeft className="h-4 w-4" />
              </Button>
            </Link>
          </div>
          <Button
            className="mt-4 w-full"
            onClick={handleSubmit}
            disabled={!isSerialValid || isPending || !userUuid}
            data-attr="kyc-level2-smart-national-card-mobile-submit-btn-submit-card-serial"
            id="kyc-level2-smart-national-card-mobile-submit-btn-submit-card-serial"
          >
            {isPending ? <Spinner className="h-4 w-4" /> : null}
            ثبت و ادامه
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Page;
