"use client";

import React, { use, useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import { Button } from "@narbit/uikit";
import { Loader2 } from "lucide-react";
import { useOtcGetTradeNormalized } from "@narbit/data/hooks";
import { getOtcGetTradeQueryKey } from "@narbit/data/hooks/otc";
import { OTCTradeStatusType } from "@narbit/data/model";
import { getStoredUserUuid } from "@/lib/auth/mobile-bridge";
import { useAuthStore } from "@/lib/auth";
import { invalidateAfterTrade } from "@/lib/api";
import { useQueryClient, type Query } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import {
  getReportGetManualTradeQueryKey,
  useReportGetManualTradeNormalized,
} from "@narbit/data";
import ManualTradeDetail from "./_components/ManualTradeDetail";
import { OtcTradeDetailView } from "@/app/(dashboard)/trade/_components/otc-trade-detail-view";
import { useBackStack } from "@/lib/back-stack";

/** Statuses after which an OTC trade no longer changes. */
const SETTLED_TRADE_STATUSES: ReadonlySet<string> = new Set([
  OTCTradeStatusType.COMPLETED,
  OTCTradeStatusType.INCOMPLETE,
  OTCTradeStatusType.EXPIRED,
  OTCTradeStatusType.CANCELED,
]);

const TRADE_POLL_INTERVAL_MS = 3_000;
/** ~2 minutes. A trade still unsettled after that is not worth hammering for. */
const TRADE_POLL_MAX_UPDATES = 40;

/**
 * Polls the trade while it is accepted but not settled, so the status change
 * reaches this page and re-triggers the wallet invalidation below. Reads the
 * raw cached response (the normalizer runs in `select` and leaves `status_type`
 * untouched). Stops on a settled status, an open limit order, a non-200, or
 * the update cap.
 */
function tradePollInterval(query: Query): number | false {
  const response = query.state.data as
    | { status?: number; data?: { status_type?: string } }
    | undefined;
  const status = response?.data?.status_type;
  if (response?.status !== 200 || !status) return false;
  if (SETTLED_TRADE_STATUSES.has(status)) return false;
  // A resting limit order: its pay leg is already blocked and it can sit
  // unfilled for days, so a short poll window would only add noise. The
  // cancel button and a later visit pick up any change.
  if (status === OTCTradeStatusType.OPEN) return false;
  if (query.state.dataUpdateCount >= TRADE_POLL_MAX_UPDATES) return false;
  return TRADE_POLL_INTERVAL_MS;
}

export default function TradeResultPage({
  params,
}: {
  params: Promise<{ uuid: string }>;
}) {
  const { uuid: tradeUuid } = use(params);
  const { goBack } = useBackStack();
  const queryClient = useQueryClient();
  const userUuid = useAuthStore((s) => s.user?.id) ?? getStoredUserUuid() ?? "";
  const searchParams = useSearchParams();
  const tradeType = searchParams.get("type");

  const isManualTrade = tradeType && tradeType === "manual" ? true : false;

  const tradeQuery = useOtcGetTradeNormalized(userUuid, tradeUuid, {
    query: {
      queryKey: getOtcGetTradeQueryKey(userUuid, tradeUuid),
      enabled: Boolean(userUuid && tradeUuid && !isManualTrade),
      refetchInterval: tradePollInterval,
      refetchIntervalInBackground: false,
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

  // The POST handler already invalidated, but it does so the moment the trade
  // is accepted — the ledger can settle after that, and this page can also be
  // opened without the POST having run in this tab. So the wallet reads are
  // marked stale again once the trade is loaded, and once more each time its
  // status changes. The ref keeps a re-render (or StrictMode's double effect)
  // from firing the same invalidation twice.
  const settledStatus = isManualTrade
    ? manualTradeInfo?.data?.status_type
    : trade?.status_type;
  const invalidatedFor = useRef<string | null>(null);
  useEffect(() => {
    if (!userUuid || !settledStatus) return;
    const key = `${userUuid}:${tradeUuid}:${settledStatus}`;
    if (invalidatedFor.current === key) return;
    invalidatedFor.current = key;
    invalidateAfterTrade(queryClient, userUuid);
  }, [queryClient, userUuid, tradeUuid, settledStatus]);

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

  // Only a fetch with nothing to show gets the spinner — a background poll
  // keeps the current trade on screen.
  if (
    tradeQuery.isLoading ||
    (tradeQuery.isFetching && !trade) ||
    isManualTradeLoading
  ) {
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
      justPlaced={true}
      onBack={() => void goBack()}
    />
  );
}
