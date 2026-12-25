"use client";

import React from "react";
import ResultLight from "../result-light/ResultLight";
import StatefulText from "../stateful-text/StatefulText";
import { Alert, AlertDescription, Button, Skeleton } from "@narbit/uikit";
import Link from "next/link";
import { ChevronRight, CircleAlert } from "lucide-react";
import {
  CryptoDepositStatusType,
  useApiRouterTypeCRYPTOGetDepositDetailNormalized,
} from "@narbit/data";
import { useProfileUser } from "@/components/profile";
import moment from "jalali-moment";
import { RemoteLogoImage } from "@/components/remote-logo-image";
import { useHistoryBackHref } from "@/app/(dashboard)/history/_lib/last-list-href";
import { HistoryBackButton } from "./HistoryBackButton";

interface Props {
  backLink: string;
  uuid: string;
}

const FAILED_STATUSES: readonly CryptoDepositStatusType[] = [
  CryptoDepositStatusType.FAILED,
  CryptoDepositStatusType.ADMIN_REJECTED,
];

function formatJalaliDateTime(isoString: string | null | undefined): string {
  if (!isoString) return "—";
  try {
    return moment(isoString).locale("fa").format("jYYYY/jMM/jDD - HH:mm");
  } catch {
    return isoString;
  }
}

const CryptoDepositDetail = ({ backLink: backLinkProp, uuid }: Props) => {
  const backLink = useHistoryBackHref(backLinkProp);
  const { userUuid } = useProfileUser();

  const { data, isLoading, isError, refetch, isFetching } =
    useApiRouterTypeCRYPTOGetDepositDetailNormalized(userUuid, uuid, {
      query: { enabled: Boolean(userUuid && uuid) },
    });

  const deposit = data?.data;
  const isFailed = !!deposit && FAILED_STATUSES.includes(deposit.status_type);
  const code =
    deposit?.currency_type_meta?.code ?? deposit?.currency_type ?? "";
  const persianName = deposit?.currency_type_meta?.persian_name ?? code;

  return (
    <div className="w-full lg:py-8">
      <div className="relative mx-auto flex h-dvh w-full max-w-[400px] flex-col items-center justify-center overflow-hidden bg-background p-4 lg:h-fit lg:rounded-3xl lg:p-6">
        <div className="pointer-events-none absolute top-0 right-0 z-1 w-full">
          {!isLoading && (
            <ResultLight
              className={`w-full ${isFailed ? "bg-destructive" : "bg-[#FF5C00]"}`}
            />
          )}
        </div>

        <div className="relative z-2 flex w-full flex-col items-center">
          {isLoading ? (
            <>
              <Skeleton className="h-10 w-10 rounded-full" />
              <Skeleton className="mt-2 h-7 w-32" />
              <Skeleton className="mt-2 h-5 w-40" />
              <div className="mt-6 flex w-full flex-col gap-2">
                {Array.from({ length: 5 }, (_, i) => (
                  <Skeleton key={i} className="h-10 w-full rounded-xl" />
                ))}
              </div>
            </>
          ) : isError ? (
            <div className="mt-6 w-full">
              <Alert variant="destructive" dir="rtl">
                <AlertDescription className="flex items-center justify-between gap-3">
                  <span>دریافت اطلاعات با خطا مواجه شد.</span>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => void refetch()}
                    disabled={isFetching}
                    data-attr="history-crypto-deposit-detail-retry-btn-retry-detail"
                    id="history-crypto-deposit-detail-retry-btn-retry-detail"
                  >
                    تلاش مجدد
                  </Button>
                </AlertDescription>
              </Alert>
            </div>
          ) : deposit ? (
            <>
              <div className="flex flex-col items-center">
                <RemoteLogoImage
                  src={deposit.currency_type_meta.logo_url}
                  alt={code || deposit.currency_type_meta.code}
                  fallbackText={code || deposit.currency_type_meta.code}
                  size={40}
                  className="h-10 w-10"
                />
                <div className="mt-2 flex items-center justify-center gap-x-2">
                  <StatefulText
                    className="text-xl font-bold text-foreground"
                    showPlusIcon
                  >
                    {deposit.amount}
                  </StatefulText>
                  <div className="text-xl font-bold text-foreground">
                    {code}
                  </div>
                </div>
                <div className="mt-2 text-sm font-medium text-muted-foreground">
                  {`واریز ${persianName}`}
                </div>
              </div>

              {isFailed && (
                <Alert variant="destructive" className="mt-6 w-full" dir="rtl">
                  <CircleAlert className="h-4 w-4" />
                  <AlertDescription>
                    درخواست شما توسط ادمین ناربیت رد شد. لطفا جهت اطلاعات بیشتر
                    با پشتیبانی تماس بگیرید یا مجددا تلاش کنید.
                  </AlertDescription>
                </Alert>
              )}

              <div className="mt-6 w-full">
                <DataRow
                  title="مقدار واریزی"
                  value={`${deposit.amount} ${code}`}
                  isLtr
                />
                <DataRow title="رمز ارز" value={persianName} />
                <DataRow title="شبکه" value={deposit.chain ?? "—"} isLtr />
                <DataRow
                  title="آدرس مقصد"
                  value={deposit.destination_address ?? "—"}
                  isLtr
                />
                <DataRow
                  title="زمان ثبت"
                  value={formatJalaliDateTime(deposit.created_at)}
                />
                {deposit.explorer_transaction_url && (
                  <div className="flex w-full items-center justify-between py-2">
                    <div className="text-xs font-bold text-muted-foreground">
                      لینک تراکنش
                    </div>
                    <div
                      className="w-1/2 truncate text-xs font-medium text-blue-500"
                      dir="ltr"
                    >
                      <Link
                        href={deposit.explorer_transaction_url}
                        target="_blank"
                        data-attr="history-crypto-deposit-detail-explorer-link-open-block-explorer"
                        id="history-crypto-deposit-detail-explorer-link-open-block-explorer"
                      >
                        {deposit.transaction_hash}
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : null}
        </div>

        <div className="fixed bottom-0 left-0 w-full p-4 lg:static lg:mt-6 lg:p-0">
          <HistoryBackButton
            backLink={backLink}
            variant="outline"
            className="w-full gap-1 lg:h-14"
            data-attr="history-crypto-deposit-detail-back-link-leave-detail"
            id="history-crypto-deposit-detail-back-link-leave-detail"
          >
            <ChevronRight className="size-4 stroke-1" />
            {backLink === "/wallet" ? "بازگشت به کیف پول" : "بازگشت"}
          </HistoryBackButton>
        </div>
      </div>
    </div>
  );
};

export default CryptoDepositDetail;

const DataRow = ({
  title,
  value,
  isLtr = false,
}: {
  title: string;
  value: string | React.ReactNode;
  isLtr?: boolean;
}) => {
  return (
    <div className="flex w-full items-center justify-between gap-3 border-b border-muted py-2 last:border-none">
      <div className="shrink-0 text-xs font-bold text-muted-foreground">
        {title}
      </div>
      <div
        className="max-w-[60%] text-left text-xs font-medium text-wrap wrap-anywhere text-muted-foreground"
        style={isLtr ? { direction: "ltr" } : undefined}
      >
        {value}
      </div>
    </div>
  );
};
