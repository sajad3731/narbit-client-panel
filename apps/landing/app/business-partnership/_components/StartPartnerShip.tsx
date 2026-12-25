"use client";

import { Alert, AlertDescription, Button, Input, Spinner } from "@narbit/uikit";
import { digitsOnly } from "@narbit/utils";
import { ChevronDown, CircleAlert, CircleCheck, Info, X } from "lucide-react";
import React, { useState } from "react";
import { DrawerOrModal } from "../../_components/drawer-or-modal";
import {
  type AcquisitionChannelType,
  getApiErrorMessage,
  useApiRouterTypeB2BRequestLegalIdentity,
} from "@narbit/data";

type IntroductionWayType = AcquisitionChannelType;

const StartPartnerShip = () => {
  const [formValue, setFormValue] = useState<{
    fullName: string;
    companyName: string;
    code: string;
    phoneNumber: string;
    introductionWay:
      | {
          title: string;
          value: IntroductionWayType;
        }
      | undefined;
  }>({
    fullName: "",
    companyName: "",
    code: "",
    phoneNumber: "",
    introductionWay: undefined,
  });

  const [error, setError] = useState<null | string>(null);

  const [isIntroductionWayModalOpen, setIsIntroductionWayModalOpen] =
    useState(false);

  const [isSuccessRequestModalOpen, setIsSuccessRequestModalOpen] =
    useState(false);

  const closeIntroductionWayModal = () => {
    setIsIntroductionWayModalOpen(false);
  };

  const closeSuccessRequestModalOpen = () => {
    setIsSuccessRequestModalOpen(false);
  };

  const selectIntroductionWay = (value: {
    title: string;
    value: IntroductionWayType;
  }) => {
    setFormValue({ ...formValue, introductionWay: value });
    closeIntroductionWayModal();
  };

  const { mutate, isPending } = useApiRouterTypeB2BRequestLegalIdentity();

  const submitHandler = () => {
    mutate(
      {
        data: {
          acquisition_channel_type:
            formValue.introductionWay?.value ?? "WEBSITE",
          company_name: formValue.companyName,
          registered_full_name: formValue.fullName,
          registered_phone_number: formValue.phoneNumber,
        },
      },
      {
        onSuccess() {
          setIsSuccessRequestModalOpen(true);
        },
        onError(error) {
          setError(
            getApiErrorMessage(error, "fa", "مشکلی در ثبت اطلاعات وجود دارد")
          );
        },
      }
    );
  };

  const isDisabled =
    formValue.companyName === "" ||
    formValue.fullName === "" ||
    formValue.introductionWay === undefined ||
    formValue.phoneNumber === "";

  return (
    <div
      className="w-full py-12 lg:bg-primary-foreground lg:py-20"
      id="Partnership-from"
    >
      <div className="mx-auto w-full max-w-[540px] rounded-3xl bg-background px-4 lg:p-10">
        <h2 className="text-xl font-bold text-foreground lg:text-3xl">
          شروع همکاری سازمانی
        </h2>
        <p className="mt-2 text-sm font-medium text-muted-foreground lg:text-foreground">
          پس از ثبت درخواست همکاران ما با شما تماس خواهند گرفت.
        </p>

        <form
          className="mt-6 w-full"
          onSubmit={(e) => {
            e.preventDefault();
            submitHandler();
          }}
        >
          <div className="w-full">
            <div className="text-sm font-medium text-foreground">
              نام و نام خانوادگی
            </div>
            <Input
              value={formValue.fullName}
              onChange={(e) => {
                setFormValue({ ...formValue, fullName: e.target.value });
                setError(null);
              }}
              className="mt-2 w-full"
              placeholder="وارد کنید..."
              id="landing-business-form-full-name-input-enter-full-name"
              data-attr="landing-business-form-full-name-input-enter-full-name"
            />
          </div>

          <div className="mt-6 w-full">
            <div className="text-sm font-medium text-foreground">
              نام شرکت یا برند
            </div>
            <Input
              value={formValue.companyName}
              onChange={(e) => {
                setFormValue({ ...formValue, companyName: e.target.value });
                setError(null);
              }}
              className="mt-2 w-full"
              placeholder="وارد کنید..."
              id="landing-business-form-company-name-input-enter-company-name"
              data-attr="landing-business-form-company-name-input-enter-company-name"
            />
          </div>

          <div className="mt-6 w-full">
            <div className="text-sm font-medium text-foreground">
              شماره تماس با شما
            </div>
            <Input
              value={formValue.phoneNumber}
              onChange={(e) => {
                setFormValue({
                  ...formValue,
                  phoneNumber: digitsOnly(e.target.value).slice(0, 11),
                });
                setError(null);
              }}
              className="mt-2 w-full"
              placeholder="وارد کنید..."
              inputMode="tel"
              maxLength={11}
              id="landing-business-form-phone-input-enter-phone"
              data-attr="landing-business-form-phone-input-enter-phone"
            />
          </div>

          <div className="mt-6 w-full">
            <div className="text-sm font-medium text-foreground">
              نحوه آشنایی با ناربیت
            </div>
            <div
              className="mt-2 flex h-10 w-full cursor-pointer items-center justify-between rounded-md border border-input px-3"
              onClick={() => {
                setIsIntroductionWayModalOpen(true);
              }}
              data-attr="landing-business-form-referral-source-trigger-open-referral-source-picker"
              id="landing-business-form-referral-source-trigger-open-referral-source-picker"
            >
              {!formValue.introductionWay ? (
                <div className="text-sm font-normal text-foreground opacity-30">
                  انتخاب
                </div>
              ) : (
                <div className="text-sm font-normal text-foreground">
                  {formValue.introductionWay.title}
                </div>
              )}
              <ChevronDown className="h-4 w-4 text-foreground" />
            </div>
          </div>

          {!!error && (
            <Alert variant="destructive" dir="rtl" className="mt-6">
              <CircleAlert className="h-4 w-4" />
              <AlertDescription className="flex flex-col gap-2">
                {error}
              </AlertDescription>
            </Alert>
          )}

          <Button
            type="submit"
            size={"lg"}
            className="mt-6 w-full"
            disabled={isDisabled || isPending}
            data-attr="landing-business-form-submit-btn-request-business-account"
            id="landing-business-form-submit-btn-request-business-account"
          >
            {isPending ? <Spinner /> : "درخواست افتتاح حساب"}
          </Button>
        </form>
      </div>

      <IntroductionWayModal
        isOpen={isIntroductionWayModalOpen}
        onClose={closeIntroductionWayModal}
        selectIntroductionWay={selectIntroductionWay}
      />

      <SuccessRequestModal
        isOpen={isSuccessRequestModalOpen}
        onClose={closeSuccessRequestModalOpen}
      />
    </div>
  );
};

export default StartPartnerShip;

const IntroductionOptions: {
  title: string;
  value: IntroductionWayType;
}[] = [
  {
    title: "وبسایت",
    value: "WEBSITE",
  },
  {
    title: "شبکه‌های اجتماعی",
    value: "SOCIAL_MEDIA",
  },
  {
    title: "معرفی دیگران",
    value: "REFERRAL",
  },
  {
    title: "سایر",
    value: "OTHER",
  },
];

const IntroductionWayModal = ({
  isOpen,
  onClose,
  selectIntroductionWay,
}: {
  isOpen: boolean;
  onClose: () => void;
  selectIntroductionWay: (value: {
    title: string;
    value: IntroductionWayType;
  }) => void;
}) => {
  return (
    <DrawerOrModal
      open={isOpen}
      onOpenChange={onClose}
      dialogContentClassName="max-w-[400px]"
      title={
        <div className="flex w-full items-center justify-between">
          <div className="text-xl font-bold text-foreground">
            نحوه آشنایی با ناربیت
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-6! w-6! items-center justify-center border-none! text-foreground transition-colors outline-none"
            aria-label="بستن"
            autoFocus={false}
            data-attr="landing-business-referral-source-modal-close-btn-close-picker"
            id="landing-business-referral-source-modal-close-btn-close-picker"
          >
            <X className="h-6! w-6!" />
          </button>
        </div>
      }
      showCloseButton={false}
    >
      <div className="w-full">
        {IntroductionOptions.map((item) => (
          <div
            key={item.value}
            className="w-full cursor-pointer border-b border-muted py-4 text-sm font-medium text-foreground last:border-none"
            onClick={() => {
              selectIntroductionWay(item);
            }}
            data-attr="landing-business-referral-source-modal-row-select-referral-source"
            id={`landing-business-referral-source-modal-row-select-referral-source-${item.value}`}
            data-ph-capture-attribute-source={item.value}
          >
            {item.title}
          </div>
        ))}
      </div>
    </DrawerOrModal>
  );
};

const requiredInformation = [
  "آخرین آگهی تغییرات ثبتی در روزنامه رسمی",
  "اساس‌نامه شرکت",
  "آگهی تاسیس شرکت",
  "مدارک هویتی اعضای هیأت مدیره و مدیرعامل",
  "کارت ملی نماینده شرکت",
  "معرفی‌نامه رسمی",
];

const SuccessRequestModal = ({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) => {
  return (
    <DrawerOrModal
      open={isOpen}
      onOpenChange={onClose}
      dialogContentClassName="max-w-[400px]"
    >
      <div className="flex w-full flex-col items-center">
        <CircleCheck className="h-10 w-10 text-[#22C55E]" />
        <div className="mt-2 text-center text-xl font-bold text-foreground">
          همکاران ما به زودی با شما تماس می‌گیرند.
        </div>
        <div className="mt-2 text-center text-xs font-medium text-muted-foreground">
          لطفا اطلاعات زیر را جهت احراز هویت سازمان و نماینده سازمان‌ آماده سازی
          کنید.
        </div>
        <div className="mt-6 flex w-full flex-col gap-y-2">
          <div className="text-sm font-bold text-foreground">
            اطلاعات مورد نیاز
          </div>
          {requiredInformation.map((item, index) => (
            <div key={index} className="flex items-center gap-x-2">
              <Info className="h-4 w-4 text-muted-foreground" />
              <div className="text-xs font-medium text-muted-foreground">
                {item}
              </div>
            </div>
          ))}
        </div>
        <Button
          variant={"outline"}
          className="mt-6 w-full"
          onClick={onClose}
          data-attr="landing-business-required-docs-modal-btn-dismiss-required-docs"
          id="landing-business-required-docs-modal-btn-dismiss-required-docs"
        >
          متوجه شدم
        </Button>
      </div>
    </DrawerOrModal>
  );
};
