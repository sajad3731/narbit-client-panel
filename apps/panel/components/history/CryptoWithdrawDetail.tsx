"use client";

import StatefulText from "@/components/stateful-text/StatefulText";
import { Alert, AlertDescription, Button, cn, Skeleton } from "@narbit/uikit";
import {
  CryptoWithdrawStatusType,
  getApiErrorMessage,
  useApiRouterTypeCRYPTOCancelWithdrawNormalized,
  useApiRouterTypeCRYPTOGetWithdrawDetailNormalized,
} from "@narbit/data";
import { useQueryClient } from "@tanstack/react-query";
import moment from "jalali-moment";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import ResultLight from "@/components/result-light/ResultLight";
import { useProfileUser } from "@/components/profile";
import { FeatureGate } from "@/components/features";
import { Check, Circle, CircleAlert, Info } from "lucide-react";
import { toast } from "sonner";
import "./withdraw-cancel-countdown.css";
import { ApiError } from "../api-error";
import { RemoteLogoImage } from "@/components/remote-logo-image";
import {
  invalidateCryptoWithdrawHistory,
  invalidateUserBalances,
} from "@/lib/api";
import { useHistoryBackHref } from "@/app/(dashboard)/history/_lib/last-list-href";
import { HistoryBackButton } from "./HistoryBackButton";

interface Props {
  backLink: string;
  uuid: string;
  /** Result page only: allow cancel within the INITIATED window. */
  allowCancel?: boolean;
}

const CANCEL_WINDOW_SECONDS = 30;

/**
 * Terminal states that mean the funds did not leave. Everything else — still
 * initiated, pending, awaiting or past admin approval, broadcast, confirmed —
 * reads as on-track. The card only has two accent colours, so an in-flight
 * withdraw shares the success accent rather than being painted as failed.
 */
const FAILED_STATUSES: readonly CryptoWithdrawStatusType[] = [
  CryptoWithdrawStatusType.ADMIN_REJECTED,
  CryptoWithdrawStatusType.CANCELED_BY_USER,
  CryptoWithdrawStatusType.FAILED,
  CryptoWithdrawStatusType.REVERSED,
];

type StepStatus = "done" | "current" | "pending" | "error";

interface StatusStep {
  label: string;
  status: StepStatus;
}

function isFailedStatus(statusType: CryptoWithdrawStatusType): boolean {
  const status = statusType.toUpperCase();
  return (
    status === "REVERSED" || status === "ADMIN_REJECTED" || status === "FAILED"
  );
}

function getStatusSteps(statusType: CryptoWithdrawStatusType): StatusStep[] {
  const status = statusType;
  const labels = [
    "ثبت موفق",
    "بررسی ناربیت",
    "پردازش در شبکه",
    "در حساب مقصد",
  ] as const;

  const isReviewing =
    status === "PENDING" || status === "WAITING_FOR_ADMIN_APPROVAL";
  const isInQueue = status === "ADMIN_APPROVED" || status === "BROADCASTED";
  const isSuccessful =
    status === "CONFIRMED" || status === "MANUALLY_COMPLETED";

  if (isFailedStatus(statusType)) {
    return [
      { label: labels[0], status: "done" },
      { label: labels[1], status: "error" },
      { label: labels[2], status: "pending" },
      { label: labels[3], status: "pending" },
    ];
  }

  if (isReviewing) {
    return [
      { label: labels[0], status: "done" },
      { label: labels[1], status: "current" },
      { label: labels[2], status: "pending" },
      { label: labels[3], status: "pending" },
    ];
  }

  if (isInQueue) {
    return [
      { label: labels[0], status: "done" },
      { label: labels[1], status: "done" },
      { label: labels[2], status: "current" },
      { label: labels[3], status: "pending" },
    ];
  }

  if (isSuccessful) {
    return [
      { label: labels[0], status: "done" },
      { label: labels[1], status: "done" },
      { label: labels[2], status: "done" },
      { label: labels[3], status: "done" },
    ];
  }

  return [
    { label: labels[0], status: "done" },
    { label: labels[1], status: "current" },
    { label: labels[2], status: "pending" },
    { label: labels[3], status: "pending" },
  ];
}

function formatJalaliDateTime(isoString: string | null | undefined): string {
  if (!isoString) return "—";
  try {
    return moment(isoString).locale("fa").format("jYYYY/jMM/jDD - HH:mm");
  } catch {
    return isoString;
  }
}

function getCancelRemainingSeconds(
  createdAt: string | null | undefined,
  nowMs: number
): number {
  if (!createdAt) return 0;
  const createdMs = Date.parse(createdAt);
  if (!Number.isFinite(createdMs)) return 0;
  const remainingMs = createdMs + CANCEL_WINDOW_SECONDS * 1000 - nowMs;
  return Math.max(0, Math.ceil(remainingMs / 1000));
}

function CancelCountdownSeconds({ value }: { value: number }) {
  const label = value.toLocaleString("fa-IR");
  return (
    <span className="withdraw-cancel-digit" aria-hidden="true">
      <span key={value} className="withdraw-cancel-digit-value tabular-nums">
        {label}
      </span>
    </span>
  );
}

const CryptoWithdrawDetail = ({
  backLink: backLinkProp,
  uuid,
  allowCancel = false,
}: Props) => {
  const backLink = useHistoryBackHref(backLinkProp);
  const { userUuid } = useProfileUser();
  const queryClient = useQueryClient();
  const [nowMs, setNowMs] = useState(() => Date.now());

  const { data, isLoading, isError, refetch } =
    useApiRouterTypeCRYPTOGetWithdrawDetailNormalized(userUuid, uuid, {
      query: { enabled: Boolean(userUuid && uuid) },
    });

  const cancelMutation = useApiRouterTypeCRYPTOCancelWithdrawNormalized();

  const withdraw = data?.data;
  const status: "success" | "error" =
    withdraw && FAILED_STATUSES.includes(withdraw.status_type)
      ? "error"
      : "success";
  const code = withdraw?.currency_type ?? "";

  const steps = withdraw ? getStatusSteps(withdraw.status_type) : [];

  const isInitiated =
    withdraw?.status_type === CryptoWithdrawStatusType.INITIATED;
  const isAdminRejected =
    withdraw?.status_type === CryptoWithdrawStatusType.ADMIN_REJECTED;
  const isCanceledByUser =
    withdraw?.status_type === CryptoWithdrawStatusType.CANCELED_BY_USER;
  const isFailed = withdraw?.status_type === CryptoWithdrawStatusType.FAILED;
  const showSupportButton = isAdminRejected || isFailed;
  const remainingSeconds = getCancelRemainingSeconds(
    withdraw?.created_at,
    nowMs
  );
  const showCancel =
    allowCancel &&
    isInitiated &&
    remainingSeconds > 0 &&
    !isLoading &&
    !isError;

  useEffect(() => {
    if (!allowCancel || !isInitiated) return;
    if (getCancelRemainingSeconds(withdraw?.created_at, Date.now()) <= 0) {
      return;
    }

    const timer = setInterval(() => {
      setNowMs(Date.now());
    }, 1000);

    return () => clearInterval(timer);
  }, [allowCancel, isInitiated, withdraw?.created_at]);

  const handleCancel = () => {
    if (!userUuid || !uuid || cancelMutation.isPending) return;

    cancelMutation.mutate(
      { userUuid, cryptoWithdrawUuid: uuid },
      {
        onSuccess: () => {
          toast.success("برداشت لغو شد.");
          // A cancel refunds the reserved amount, so the ledger is stale.
          // Invalidating the `/crypto/withdraws` prefix covers this detail
          // query and the history list behind it in one call — which is why
          // there is no `refetch()` here any more.
          void invalidateUserBalances(queryClient, userUuid);
          void invalidateCryptoWithdrawHistory(queryClient, userUuid);
        },
        onError: (error) => {
          toast.error(
            getApiErrorMessage(error, "fa", "لغو برداشت ناموفق بود.")
          );
        },
      }
    );
  };

  return (
    <div className="mx-auto w-full max-w-[510px] pb-24 sm:px-5 lg:px-4 lg:pt-4">
      <div className="flex flex-col gap-4 sm:gap-6">
        <div className="relative flex h-dvh w-full flex-col items-center justify-center overflow-hidden bg-background p-4 pb-[72px] shadow-xl lg:block lg:h-fit lg:rounded-3xl lg:p-6">
          <div className="absolute top-0 right-0 z-1 w-full overflow-hidden">
            {!isLoading && !isError && (
              <ResultLight
                className={`w-full ${status === "success" ? "bg-[#22C55E]" : "bg-destructive"}`}
              />
            )}
          </div>
          {/* --------content--------------- */}
          <div className="relative z-2 flex w-full flex-col items-center">
            {isLoading ? (
              <>
                <Skeleton className="h-10 w-10 rounded-full" />
                <Skeleton className="mt-2 h-7 w-32" />
                <Skeleton className="mt-2 h-5 w-40" />
                <div className="mt-6 flex w-full flex-col gap-2">
                  {Array.from({ length: 6 }, (_, i) => (
                    <Skeleton key={i} className="h-10 w-full rounded-xl" />
                  ))}
                </div>
              </>
            ) : isError ? (
              <div className="mt-6 w-full">
                <div className="w-full py-10">
                  <ApiError retryFunction={() => void refetch()} />
                </div>
              </div>
            ) : withdraw ? (
              <>
                <RemoteLogoImage
                  src={withdraw.currency_type_meta.logo_url}
                  alt={code || withdraw.currency_type_meta.code}
                  fallbackText={code || withdraw.currency_type_meta.code}
                  size={40}
                  className="h-10 w-10"
                />

                <div className="mt-2 flex items-center gap-x-1">
                  <div className="text-xl font-bold text-foreground">
                    {code}
                  </div>
                  <StatefulText className="text-xl font-bold text-foreground">
                    {withdraw.amount}
                  </StatefulText>
                  -
                </div>

                <div className="mt-2 text-sm font-medium text-muted-foreground">
                  {`برداشت ${withdraw.currency_type_meta.persian_name}`}
                </div>

                {isAdminRejected && (
                  <Alert
                    variant="destructive"
                    className="mt-6 w-full"
                    dir="rtl"
                  >
                    <CircleAlert className="h-4 w-4" />
                    <AlertDescription>
                      درخواست شما توسط ادمین ناربیت لغو شد. لطفا جهت اطلاعات
                      بیشتر با پشتیبانی تماس بگیرید یا مجددا تلاش کنید.
                    </AlertDescription>
                  </Alert>
                )}

                {isCanceledByUser && (
                  <Alert variant="info" className="mt-6 w-full" dir="rtl">
                    <Info className="h-4 w-4" />
                    <AlertDescription>درخواست شما لغو شد</AlertDescription>
                  </Alert>
                )}

                {steps.length > 0 && !isCanceledByUser && (
                  <div
                    className="mt-4 flex w-full flex-col items-end gap-0"
                    dir="rtl"
                  >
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
                          <div className="mr-2.5 h-4 w-px bg-border" />
                        )}
                      </div>
                    ))}
                  </div>
                )}

                <div className="mt-6 flex w-full items-center justify-between border-b border-muted py-2">
                  <div className="text-xs font-bold text-muted-foreground">
                    شبکه
                  </div>
                  <div
                    className="text-xs font-medium text-muted-foreground"
                    dir="ltr"
                  >
                    {withdraw.chain}
                  </div>
                </div>

                <div className="flex w-full items-center justify-between border-b border-muted py-2">
                  <div className="text-xs font-bold text-muted-foreground">
                    آدرس مقصد
                  </div>
                  <div
                    className="max-w-[60%] text-left text-xs font-medium text-wrap wrap-anywhere text-muted-foreground"
                    dir="ltr"
                  >
                    {withdraw.destination_address}
                  </div>
                </div>

                <div className="flex w-full items-center justify-between border-b border-muted py-2">
                  <div className="text-xs font-bold text-muted-foreground">
                    مقدار برداشت
                  </div>
                  <div className="flex items-center gap-x-1">
                    <div className="text-xs font-medium text-muted-foreground">
                      {code}
                    </div>
                    <StatefulText className="text-xs font-medium text-muted-foreground">
                      {withdraw.amount}
                    </StatefulText>
                  </div>
                </div>

                <div className="flex w-full items-center justify-between border-b border-muted py-2">
                  <div className="text-xs font-bold text-muted-foreground">
                    کارمزد
                  </div>
                  <div className="flex items-center gap-x-1">
                    <div className="text-xs font-medium text-muted-foreground">
                      {code}
                    </div>
                    <StatefulText className="text-xs font-medium text-muted-foreground">
                      {withdraw.network_estimated_fee}
                    </StatefulText>
                  </div>
                </div>

                <div className="flex w-full items-center justify-between border-b border-muted py-2">
                  <div className="text-xs font-bold text-muted-foreground">
                    مقدار نهایی
                  </div>
                  <div className="flex items-center gap-x-1">
                    <div className="text-xs font-medium text-muted-foreground">
                      {code}
                    </div>
                    <StatefulText className="text-xs font-medium text-muted-foreground">
                      {withdraw.final_amount}
                    </StatefulText>
                  </div>
                </div>

                <div
                  className={cn(
                    "flex w-full items-center justify-between py-2",
                    withdraw.explorer_transaction_url && "border-b border-muted"
                  )}
                >
                  <div className="text-xs font-bold text-muted-foreground">
                    زمان ثبت
                  </div>
                  <div className="text-xs font-medium text-muted-foreground">
                    {formatJalaliDateTime(withdraw.created_at)}
                  </div>
                </div>

                {withdraw.explorer_transaction_url && (
                  <div className="flex w-full items-center justify-between py-2">
                    <div className="text-xs font-bold text-muted-foreground">
                      لینک تراکنش
                    </div>
                    <div
                      className="w-1/2 truncate text-xs font-medium text-blue-500"
                      dir="ltr"
                    >
                      <Link
                        href={withdraw.explorer_transaction_url}
                        target="_blank"
                        data-attr="history-crypto-withdraw-detail-explorer-link-open-block-explorer"
                        id="history-crypto-withdraw-detail-explorer-link-open-block-explorer"
                      >
                        {withdraw.transaction_hash}
                      </Link>
                    </div>
                  </div>
                )}
              </>
            ) : null}

            <div className="fixed right-0 bottom-0 flex w-full flex-col items-center gap-y-2.5 bg-background p-4 lg:static lg:mt-6 lg:p-0">
              {showCancel ? (
                <Button
                  type="button"
                  variant="ghost"
                  className="w-full gap-1 text-destructive"
                  onClick={handleCancel}
                  disabled={cancelMutation.isPending}
                  aria-live="polite"
                  data-attr="history-crypto-withdraw-detail-cancel-btn-cancel-withdraw"
                  id="history-crypto-withdraw-detail-cancel-btn-cancel-withdraw"
                >
                  <span>لغو برداشت (</span>
                  <CancelCountdownSeconds value={remainingSeconds} />
                  <span> ثانیه)</span>
                </Button>
              ) : null}
              {showSupportButton ? (
                <FeatureGate feature="SUPPORT">
                  {({ displayType }) =>
                    displayType === "DISABLED" ? (
                      <Button variant="secondary" className="w-full" disabled>
                        تماس با پشتیبانی
                      </Button>
                    ) : (
                      <Link
                        href="?support=true"
                        scroll={false}
                        className="w-full"
                        data-attr="history-crypto-withdraw-detail-support-link-contact-support"
                        id="history-crypto-withdraw-detail-support-link-contact-support"
                      >
                        <Button variant="secondary" className="w-full">
                          تماس با پشتیبانی
                        </Button>
                      </Link>
                    )
                  }
                </FeatureGate>
              ) : null}
              <HistoryBackButton
                backLink={backLink}
                className="w-full"
                data-attr="history-crypto-withdraw-detail-back-link-leave-detail"
                id="history-crypto-withdraw-detail-back-link-leave-detail"
              >
                {backLink.startsWith("/history")
                  ? "بازگشت"
                  : "بازگشت به کیف پول"}
              </HistoryBackButton>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CryptoWithdrawDetail;
