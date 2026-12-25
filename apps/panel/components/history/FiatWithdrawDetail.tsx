"use client";

import React, { useState } from "react";
import {
  Button,
  Separator,
  Skeleton,
  Alert,
  AlertDescription,
} from "@narbit/uikit";
import { useApiRouterTypeFIATGetFiatWithdrawDetailNormalized } from "@narbit/data";
import { formatIrt, subIrt, maxIrt, formatBankCardNumber } from "@narbit/utils";
import { useProfileUser } from "@/components/profile";
import { ChevronRight, Check, Circle, CircleAlert, Clock2 } from "lucide-react";
import moment from "jalali-moment";
import ResultLight from "../result-light/ResultLight";
import Image from "next/image";
import { useHistoryBackHref } from "@/app/(dashboard)/history/_lib/last-list-href";
import { HistoryBackButton } from "./HistoryBackButton";
import PayaCycleModal from "./PayaCycleModal";

function formatTomanLabel(value: string): string {
  return `${formatIrt(value)} تومان`;
}

function formatJalaliDateTime(isoString: string): string {
  try {
    return moment(isoString).locale("fa").format("jYYYY/jMM/jDD - HH:mm");
  } catch {
    return isoString;
  }
}

function formatSheba(sheba: string | null | undefined): string {
  if (!sheba) return "—";
  const raw = String(sheba);
  return raw.startsWith("IR") ? raw : `IR${raw}`;
}

type StepStatus = "done" | "current" | "pending" | "error";

interface StatusStep {
  label: string;
  status: StepStatus;
}

function isFailedStatus(statusType: string): boolean {
  const status = statusType.toUpperCase();
  return (
    status === "REVERSED" || status === "ADMIN_REJECTED" || status === "FAILED"
  );
}

function getStatusSteps(statusType: string): StatusStep[] {
  const status = statusType.toUpperCase();
  const labels = ["ثبت موفق", "بررسی ناربیت", "ارسال به صف بانکی"] as const;

  const isReviewing =
    status === "PENDING" || status === "WAITING_FOR_ADMIN_APPROVAL";
  const isInQueue = status === "ADMIN_APPROVED" || status === "SENT";
  const isSuccessful = status === "SUCCESSFUL";

  if (isFailedStatus(statusType)) {
    return [
      { label: labels[0], status: "done" },
      { label: labels[1], status: "error" },
      { label: labels[2], status: "pending" },
    ];
  }

  if (isReviewing) {
    return [
      { label: labels[0], status: "done" },
      { label: labels[1], status: "current" },
      { label: labels[2], status: "pending" },
    ];
  }

  if (isInQueue) {
    return [
      { label: labels[0], status: "done" },
      { label: labels[1], status: "done" },
      { label: labels[2], status: "current" },
    ];
  }

  if (isSuccessful) {
    return [
      { label: labels[0], status: "done" },
      { label: labels[1], status: "done" },
      { label: labels[2], status: "done" },
    ];
  }

  return [
    { label: labels[0], status: "done" },
    { label: labels[1], status: "current" },
    { label: labels[2], status: "pending" },
  ];
}

interface FiatWithdrawDetailProps {
  uuid: string;
  backLink: string;
}

export default function FiatWithdrawDetail({
  uuid,
  backLink: backLinkProp,
}: FiatWithdrawDetailProps) {
  const [isPayaCycleModalOpen, setIsPayaCycleModalOpen] = useState(false);
  const backLink = useHistoryBackHref(backLinkProp);
  const { userUuid } = useProfileUser();

  const { data, isLoading, isError, refetch, isFetching } =
    useApiRouterTypeFIATGetFiatWithdrawDetailNormalized(userUuid, uuid);

  const withdraw = data?.data;

  const amountToman = withdraw?.amount ?? "0";
  const serviceFeeToman = withdraw?.service_fee ?? "0";
  const finalAmountToman = maxIrt("0", subIrt(amountToman, serviceFeeToman));

  const steps = withdraw ? getStatusSteps(withdraw.withdraw_status_type) : [];
  const isFailed = withdraw
    ? isFailedStatus(withdraw.withdraw_status_type)
    : false;

  const isSuccessful = withdraw?.withdraw_status_type === "SUCCESSFUL";

  const detailRows = withdraw
    ? [
        {
          label: "حساب مقصد",
          value: withdraw.user_bank_account.card_number
            ? formatBankCardNumber(withdraw.user_bank_account.card_number)
            : withdraw.user_bank_account.sheba_number
              ? formatSheba(withdraw.user_bank_account.sheba_number)
              : "—",
          mono: true,
        },
        {
          label: "مقدار برداشت",
          value: formatTomanLabel(amountToman),
          mono: false,
        },
        {
          label: "کارمزد",
          value:
            Number(serviceFeeToman) > 0
              ? formatTomanLabel(serviceFeeToman)
              : "—",
          mono: false,
        },
        {
          label: "مبلغ نهایی",
          value: formatTomanLabel(finalAmountToman),
          mono: false,
        },
        {
          label: "زمان ثبت",
          value: formatJalaliDateTime(withdraw.created_at),
          mono: false,
        },
      ]
    : [];

  const closePayaCycleModal = () => {
    setIsPayaCycleModalOpen(false);
  };

  return (
    <>
      <div className="mx-auto w-full md:max-w-[1040px] md:px-4 md:pt-8">
        <div className="mx-auto w-full md:max-w-[412px]">
          <div className="relative flex h-dvh flex-col items-center justify-center overflow-hidden border border-border/70 bg-background md:rounded-3xl md:shadow-card-md lg:h-fit">
            <div className="pointer-events-none absolute top-0 right-0 z-1 w-full">
              <ResultLight
                className={`w-full ${isFailed ? "bg-destructive" : "bg-[#FF5C00]"} `}
              />
            </div>

            <div className="flex w-full flex-col gap-6 p-4 lg:p-6" dir="rtl">
              {isLoading ? (
                <div className="flex flex-col gap-3">
                  {Array.from({ length: 5 }, (_, i) => (
                    <Skeleton key={i} className="h-10 w-full rounded-xl" />
                  ))}
                </div>
              ) : isError ? (
                <Alert variant="destructive" dir="rtl">
                  <AlertDescription className="flex items-center justify-between gap-3">
                    <span>دریافت اطلاعات با خطا مواجه شد.</span>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => void refetch()}
                      disabled={isFetching}
                      data-attr="history-fiat-withdraw-detail-retry-btn-retry-detail"
                      id="history-fiat-withdraw-detail-retry-btn-retry-detail"
                    >
                      تلاش مجدد
                    </Button>
                  </AlertDescription>
                </Alert>
              ) : withdraw ? (
                <>
                  <div className="relative z-2 flex flex-col items-center gap-2 py-2">
                    <Image
                      src={"/assets/images/history/tmn-logo.webp"}
                      width={40}
                      height={40}
                      alt="tmn-logo"
                      className="h-10 w-10 rounded-full"
                    />

                    <div className="flex flex-col items-center gap-1 text-center">
                      <p className="text-xl font-bold tracking-tight text-foreground">
                        {formatTomanLabel(amountToman)}
                      </p>
                      <p className="text-xs text-muted-foreground">برداشت</p>
                    </div>
                  </div>

                  {isFailed && (
                    <Alert variant="destructive" dir="rtl">
                      <CircleAlert className="h-4 w-4" />
                      <AlertDescription>
                        درخواست شما توسط ادمین ناربیت لغو شد. لطفا جهت اطلاعات
                        بیشتر با پشتیبانی تماس بگیرید یا مجددا تلاش کنید.
                      </AlertDescription>
                    </Alert>
                  )}

                  {steps.length > 0 && (
                    <div className="flex flex-col items-end gap-0" dir="rtl">
                      {steps.map((step, idx) => (
                        <div
                          key={step.label}
                          className="flex w-full flex-col items-start"
                        >
                          <div className="flex w-full items-center justify-start gap-2">
                            <div
                              className={
                                "flex size-5 shrink-0 items-center justify-center rounded-full " +
                                (step.status === "error"
                                  ? "border-0 text-destructive"
                                  : "border-2 " +
                                    (step.status === "done"
                                      ? "border-green-500 bg-green-500 text-white dark:border-green-400 dark:bg-green-400"
                                      : step.status === "current"
                                        ? "border-foreground bg-background"
                                        : "border-muted-foreground/30 bg-background"))
                              }
                            >
                              {step.status === "done" ? (
                                <Check className="size-3" strokeWidth={3} />
                              ) : step.status === "current" ? (
                                <Circle className="size-2 fill-foreground text-foreground" />
                              ) : step.status === "error" ? (
                                <CircleAlert
                                  className="size-5 text-destructive"
                                  strokeWidth={2}
                                />
                              ) : null}
                            </div>
                            <span
                              className={
                                step.status === "done"
                                  ? "text-xs font-medium text-green-600 dark:text-green-400"
                                  : step.status === "current"
                                    ? "text-xs font-medium text-foreground"
                                    : step.status === "error"
                                      ? "text-xs font-medium text-destructive"
                                      : "text-xs text-muted-foreground"
                              }
                            >
                              {step.label}
                              {step.status === "current" ? "..." : ""}
                            </span>
                          </div>
                          {idx < steps.length - 1 && (
                            <div className="mr-[10px] h-4 w-px bg-border" />
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  <div>
                    {detailRows.map((row, idx) => (
                      <React.Fragment key={row.label}>
                        <div className="flex items-center justify-between py-3">
                          <span className="text-xs font-medium text-foreground">
                            {row.label}
                          </span>
                          <span
                            dir={row.mono ? "ltr" : "rtl"}
                            className={`text-xs text-muted-foreground`}
                          >
                            {row.value}
                          </span>
                        </div>
                        {idx < detailRows.length - 1 && <Separator />}
                      </React.Fragment>
                    ))}
                  </div>

                  {isSuccessful && (
                    <Alert variant="info" dir="rtl">
                      <CircleAlert className="h-4 w-4" />
                      <AlertDescription>
                        درخواست از ناربیت به بانک مقصد ارسال شد و در سیکل‌های
                        پایا به حساب شما واریز می‌شود.
                      </AlertDescription>
                    </Alert>
                  )}

                  <div className="fixed right-0 bottom-0 mt-auto flex w-full flex-col items-center gap-y-4 p-4 lg:static lg:p-0">
                    {!isFailed && (
                      <Button
                        variant={"ghost"}
                        onClick={() => {
                          setIsPayaCycleModalOpen(true);
                        }}
                      >
                        <Clock2 className="h-4! w-4!" />
                        سیکل‌های پایا
                      </Button>
                    )}
                    <HistoryBackButton
                      backLink={backLink}
                      variant="outline"
                      size="lg"
                      className="w-full"
                      data-attr="history-fiat-withdraw-detail-back-link-leave-detail"
                      id="history-fiat-withdraw-detail-back-link-leave-detail"
                    >
                      <ChevronRight className="size-4 stroke-1" />
                      {backLink === "/wallet" ? "بازگشت به کیف پول" : "بازگشت"}
                    </HistoryBackButton>
                  </div>
                </>
              ) : null}
            </div>
          </div>
        </div>
      </div>

      <PayaCycleModal
        isOpen={isPayaCycleModalOpen}
        onClose={closePayaCycleModal}
      />
    </>
  );
}
