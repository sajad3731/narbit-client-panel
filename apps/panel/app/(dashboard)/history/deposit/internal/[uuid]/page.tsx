"use client";

import { useProfileUser } from "@/components/profile";
import { RemoteLogoImage } from "@/components/remote-logo-image";
import ResultLight from "@/components/result-light/ResultLight";
import StatefulText from "@/components/stateful-text/StatefulText";
import {
  getApiRouterTypeMARKETINGGetGiftCodePayoutQueryKey,
  getLedgerGetInternalTransferQueryKey,
  useApiRouterTypeMARKETINGGetGiftCodePayout,
  useLedgerGetInternalTransfer,
} from "@narbit/data";
import { Alert, AlertDescription, Button, Skeleton } from "@narbit/uikit";
import { decimalize, formatDate } from "@narbit/utils";
import { ChevronRight, CircleAlert } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { HistoryBackButton } from "@/components/history/HistoryBackButton";
import { useHistoryBackHref } from "../../../_lib/last-list-href";
import { historyHref } from "../../../_lib/search-params";
import { use, useEffect, useState } from "react";

interface HistoryInternalDepositDetail {
  params: Promise<{ uuid: string }>;
}

const Page = ({ params }: HistoryInternalDepositDetail) => {
  const searchParams = useSearchParams();
  const { uuid } = use(params);
  const { userUuid } = useProfileUser();
  const type = searchParams.get("type");
  const backHref = useHistoryBackHref(historyHref("deposit", "internal"));

  const [internalDepositDetail, setInternalDepositDetail] = useState<null | {
    currencyLogo: string;
    currencyPersianName: string;
    currencyCode: string;
    amount: string;
    createdAt: string;
    status: "SUCCESSFUL" | "FAILED" | "PENDING";
  }>(null);

  const {
    data: internalTransferData,
    isLoading: isInternalTransferLoading,
    refetch: refetchInternalTransfer,
    isError: isInternalTransferError,
    isFetching: isInternalTransferFetching,
  } = useLedgerGetInternalTransfer(userUuid, uuid, {
    query: {
      enabled: !!userUuid && !!uuid && type !== "GIFT_PAYOUT",
      queryKey: getLedgerGetInternalTransferQueryKey(userUuid, uuid),
    },
  });

  const {
    data: giftCodePayoutData,
    isLoading: isGiftCodePayoutLoading,
    refetch: refetchGiftCodePayout,
    isError: isGiftCodePayoutError,
    isFetching: isGiftCodePayoutFetching,
  } = useApiRouterTypeMARKETINGGetGiftCodePayout(userUuid, uuid, {
    query: {
      enabled: !!userUuid && !!uuid && type === "GIFT_PAYOUT",
      queryKey: getApiRouterTypeMARKETINGGetGiftCodePayoutQueryKey(
        userUuid,
        uuid
      ),
    },
  });

  const isLoading = isInternalTransferLoading || isGiftCodePayoutLoading;
  const isError = isInternalTransferError || isGiftCodePayoutError;
  const isFetching = isInternalTransferFetching || isGiftCodePayoutFetching;

  const refetch =
    type === "GIFT_PAYOUT" ? refetchGiftCodePayout : refetchInternalTransfer;

  useEffect(() => {
    if (internalTransferData?.data && type !== "GIFT_PAYOUT") {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- derive detail view from whichever query resolved
      setInternalDepositDetail({
        amount: decimalize(internalTransferData.data.amount).toFixed(),
        currencyLogo: internalTransferData.data.currency_type_meta.logo_url,
        currencyCode: internalTransferData.data.currency_type,
        currencyPersianName:
          internalTransferData.data.currency_type_meta.persian_name,
        createdAt: internalTransferData.data.created_at,
        status:
          internalTransferData.data.status_type === "FAILED"
            ? "FAILED"
            : internalTransferData.data.status_type === "COMPLETED"
              ? "SUCCESSFUL"
              : "PENDING",
      });
    } else if (giftCodePayoutData?.data && type === "GIFT_PAYOUT") {
      setInternalDepositDetail({
        amount: decimalize(giftCodePayoutData.data.amount).toFixed(),
        currencyLogo: giftCodePayoutData.data.currency_type_meta.logo_url,
        currencyCode: giftCodePayoutData.data.currency_type,
        currencyPersianName:
          giftCodePayoutData.data.currency_type_meta.persian_name,
        createdAt: giftCodePayoutData.data.created_at,
        status:
          giftCodePayoutData.data.status_type === "COMPLETED"
            ? "SUCCESSFUL"
            : "FAILED",
      });
    }
  }, [internalTransferData, giftCodePayoutData, type]);

  return (
    <div className="mx-auto w-full max-w-[1040px] md:pt-8">
      <div className="mx-auto w-full md:max-w-[404px]">
        <div
          className="relative isolate flex min-h-svh flex-col gap-4 overflow-hidden bg-background p-6 md:min-h-auto md:rounded-3xl md:shadow-card-md"
          dir="rtl"
        >
          <div className="pointer-events-none absolute top-0 right-0 z-1 w-full">
            {!isLoading && (
              <ResultLight
                className={`w-full ${internalDepositDetail?.status === "FAILED" ? "bg-destructive" : "bg-[#16A34A]"}`}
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
            ) : internalDepositDetail ? (
              <>
                <div className="flex flex-col items-center">
                  <RemoteLogoImage
                    src={internalDepositDetail.currencyLogo}
                    alt={internalDepositDetail.currencyCode}
                    fallbackText={internalDepositDetail.currencyCode}
                    size={40}
                    className="h-10 w-10"
                  />
                  <div className="mt-2 flex items-center justify-center gap-x-2">
                    <div className="text-xl font-bold text-foreground">
                      {internalDepositDetail.currencyCode}
                    </div>
                    <StatefulText className="text-xl font-bold text-foreground">
                      {internalDepositDetail.amount}
                    </StatefulText>
                  </div>
                  <div className="mt-2 text-sm font-medium text-muted-foreground">
                    {type === "GIFT_PAYOUT" ? `دریافت هدیه` : "انتقال داخلی"}
                  </div>
                </div>

                {internalDepositDetail?.status === "FAILED" && (
                  <Alert
                    variant="destructive"
                    className="mt-6 w-full"
                    dir="rtl"
                  >
                    <CircleAlert className="h-4 w-4" />
                    <AlertDescription>ورایز ناموفق</AlertDescription>
                  </Alert>
                )}

                <div className="mt-6 w-full">
                  <DataRow
                    title="مقدار واریزی"
                    value={`${internalDepositDetail.amount} ${internalDepositDetail.currencyCode}`}
                    isLtr
                  />
                  <DataRow
                    title="رمز ارز"
                    value={internalDepositDetail.currencyPersianName}
                  />
                  <DataRow title="شبکه" value={"داخلی ناربیت"} />
                  <DataRow
                    title="زمان ثبت"
                    value={formatDate(internalDepositDetail.createdAt)}
                  />
                </div>
              </>
            ) : null}
          </div>

          <div className="fixed bottom-0 left-0 w-full p-4 lg:static lg:mt-6 lg:p-0">
            <HistoryBackButton
              backLink={backHref}
              variant="outline"
              className="w-full gap-1 lg:h-14"
              data-attr="history-crypto-deposit-detail-back-link-leave-detail"
              id="history-crypto-deposit-detail-back-link-leave-detail"
            >
              <ChevronRight className="size-4 stroke-1" />
              بازگشت
            </HistoryBackButton>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Page;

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
