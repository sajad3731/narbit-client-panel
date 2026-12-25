"use client";

import React, { use, useMemo } from "react";
import Link from "next/link";
import { Button } from "@narbit/uikit";
import { Loader2 } from "lucide-react";
import { useOtcGetTradeNormalized } from "@narbit/data/hooks";
import { getOtcGetTradeQueryKey } from "@narbit/data/hooks/otc";
import { getStoredUserUuid } from "@/lib/auth/mobile-bridge";
import { useAuthStore } from "@/lib/auth";
import { useSearchParams } from "next/navigation";
import {
  getReportGetManualTradeQueryKey,
  useReportGetManualTradeNormalized,
} from "@narbit/data";
import ManualTradeDetail from "./_components/ManualTradeDetail";
import { OtcTradeDetailView } from "@/app/(dashboard)/trade/_components/otc-trade-detail-view";
import { useBackStack } from "@/lib/back-stack";

export default function TradeResultPage({
  params,
}: {
  params: Promise<{ uuid: string }>;
}) {
  const { uuid: tradeUuid } = use(params);
  const { goBack } = useBackStack();
  const userUuid = useAuthStore((s) => s.user?.id) ?? getStoredUserUuid() ?? "";
  const searchParams = useSearchParams();
  const tradeType = searchParams.get("type");

  const isManualTrade = tradeType && tradeType === "manual" ? true : false;

  const tradeQuery = useOtcGetTradeNormalized(userUuid, tradeUuid, {
    query: {
      queryKey: getOtcGetTradeQueryKey(userUuid, tradeUuid),
      enabled: Boolean(userUuid && tradeUuid && !isManualTrade),
    },
  });

  const { data: manualTradeInfo, isLoading: isManualTradeLoading } =
    useReportGetManualTradeNormalized(userUuid, tradeUuid, {
      query: {
        enabled: Boolean(userUuid && tradeUuid && isManualTrade),
        queryKey: getReportGetManualTradeQueryKey(userUuid, tradeUuid),
      },
    });

  const trade = useMemo(() => {
    const d = tradeQuery.data;
    if (!d || d.status !== 200) return null;
    return d.data;
  }, [tradeQuery.data]);

  if (!userUuid) {
    return (
      <div className="min-h-dvh bg-primary-foreground px-4 pt-10 pb-8">
        <div className="mx-auto mt-8 w-full max-w-[392px] rounded-3xl bg-background p-6 text-center shadow-card-md">
          <p className="text-sm text-muted-foreground">
            وارد شوید تا بتوانید نتیجه معامله را ببینید.
          </p>
          <Button className="mt-4 h-10 rounded-lg" asChild>
            <Link
              href="/trade"
              data-attr="trade-detail-signed-out-link-go-to-trade"
              id="trade-detail-signed-out-link-go-to-trade"
            >
              بازگشت به معامله
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  if (tradeQuery.isLoading || tradeQuery.isFetching || isManualTradeLoading) {
    return (
      <div className="min-h-dvh bg-primary-foreground px-4 pt-10 pb-8">
        <div className="mx-auto mt-12 flex w-full max-w-[392px] items-center justify-center">
          <Loader2 className="size-6 animate-spin text-muted-foreground" />
        </div>
      </div>
    );
  }

  if (isManualTrade && manualTradeInfo) {
    return <ManualTradeDetail tradeInfo={manualTradeInfo?.data} />;
  }

  if (!trade) {
    return (
      <div className="min-h-dvh bg-primary-foreground px-4 pt-10 pb-8">
        <div className="mx-auto mt-8 w-full max-w-[392px] rounded-3xl bg-background p-6 text-center shadow-[0px_65px_80px_-40px_rgba(0,0,0,0.5)]">
          <p className="text-sm text-muted-foreground">
            اطلاعات این معامله در دسترس نیست.
          </p>
          <Button className="mt-4 h-10 rounded-lg" asChild>
            <Link
              href="/trade"
              data-attr="trade-detail-missing-link-go-to-trade"
              id="trade-detail-missing-link-go-to-trade"
            >
              بازگشت به معامله
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <OtcTradeDetailView
      trade={trade}
      userUuid={userUuid}
      tradeUuid={tradeUuid}
      justPlaced={false}
      onBack={() => void goBack()}
    />
  );
}
