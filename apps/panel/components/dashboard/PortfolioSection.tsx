"use client";

import { useAuthStore } from "@/lib/auth";
import { getStoredUserUuid } from "@/lib/auth/mobile-bridge";
import { useFeature, useFeatureDisabled } from "@/lib/features";
import {
  useLedgerGetPortfolioHistoryNormalized,
  useLedgerGetPortfolioStatsNormalized,
} from "@narbit/data";
import { useState } from "react";
import {
  LineChart,
  Line,
  ResponsiveContainer,
  YAxis,
} from "@narbit/uikit/components/ui/chart";
import {
  formatIrtAmount,
  formatSignedIrtAmount,
  formatSignedPercent,
} from "./functions";
import { Button, cn } from "@narbit/uikit";

import {
  ArrowDownLeft,
  ChevronLeft,
  Eye,
  EyeOff,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { FeatureBadge } from "../features";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { decimalize } from "@narbit/utils";
import { useBalanceVisibility } from "@/lib/balance-visibility";

function PortfolioSection() {
  const isBalanceVisible = useBalanceVisibility(
    (state) => state.isBalanceVisible
  );
  const toggleBalanceVisibility = useBalanceVisibility(
    (state) => state.toggleBalanceVisibility
  );
  const [selectedDays] = useState(7);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const userUuid = useAuthStore((s) => s.user?.id) ?? getStoredUserUuid() ?? "";
  const router = useRouter();
  // Wait for auth store — uuid from localStorage alone can enable fetches
  // before the bearer token getter is ready (401 on hard refresh).
  const queriesEnabled = isAuthenticated && Boolean(userUuid);
  // The balance card is dashboard content; only its wallet-link affordance is
  // gated. HIDDEN/DISABLED degrade the link to a non-navigating block.
  const { state: walletFeature } = useFeature("WALLET");
  const walletLinkEnabled = walletFeature.displayType === "VISIBLE";
  const walletBadge =
    walletFeature.displayType === "DISABLED" ? walletFeature.badge : undefined;
  // WALLET_PNL gates the 24h change %, the trend icon, the change amount, and
  // the mini history chart (empty when disabled).
  const { isGated: pnlGated } = useFeatureDisabled("WALLET_PNL");
  const { data: portfolioStatsResponse, isLoading } =
    useLedgerGetPortfolioStatsNormalized(userUuid, undefined, {
      query: {
        enabled: queriesEnabled,
        queryKey: ["portfolio-stats", userUuid],
      },
    });
  const historyQuery = useLedgerGetPortfolioHistoryNormalized(
    userUuid,
    { days: selectedDays },
    {
      query: {
        enabled: queriesEnabled,
        queryKey: ["portfolio-history", userUuid, selectedDays],
      },
    }
  );
  const portfolioStats = portfolioStatsResponse?.data;
  const totalAssetValue = formatIrtAmount(
    portfolioStats?.total_value_irt,
    isLoading ? "" : "۰"
  );
  const changeAmount = formatSignedIrtAmount(
    portfolioStats?.change_24h_amount_irt
  );
  const changePercent = formatSignedPercent(portfolioStats?.change_24h_percent);
  const isPositiveChange = decimalize(
    portfolioStats?.change_24h_amount_irt
  ).greaterThan(0);

  const historyPoints = (historyQuery.data?.data?.data_points ?? []).map(
    (pt) => ({ value: Number(pt.total_value_irt) })
  );
  const hasHistory = historyPoints.some((pt) => pt.value > 0);
  const chartColor = isPositiveChange ? "#22c55e" : "#ef4444";

  const values = historyPoints.map((d) => d.value);
  const minValue = Math.min(...values);
  const maxValue = Math.max(...values);
  const padding = (maxValue - minValue) * 0.5;

  return (
    <div className="relative isolate flex flex-row-reverse overflow-hidden rounded-3xl bg-orange-600/10 [mask-image:linear-gradient(#000_0_0)] [-webkit-mask-image:linear-gradient(#000_0_0)] [clip-path:inset(0_round_1.5rem)] lg:items-center dark:bg-background">
      <div className="pointer-events-none absolute inset-0">
        {/* Soft glows via radial-gradient (not filter:blur) — Safari iOS cannot
            clip CSS blur to border-radius even with overflow:hidden. */}
        <div
          aria-hidden
          className="absolute inset-0 opacity-50 md:hidden"
          style={{
            background: `
              radial-gradient(circle 140px at 0% 70%, rgb(234 88 12 / 0.9), transparent 70%),
              radial-gradient(circle 140px at 100% 70%, rgb(234 88 12 / 0.9), transparent 70%)
            `,
          }}
        />
        <Image
          src="/assets/images/dashboard/dashboard-balance-bg-image.webp"
          alt=""
          width={400}
          height={200}
          className="absolute left-0 hidden h-full w-auto md:block"
        />
      </div>
      {hasHistory && (
        <div
          className={`relative hidden flex-col ${!pnlGated ? "h-[140px]" : "lg:h-12"} pointer-events-none z-10 m-6 max-w-[392px] items-start justify-end gap-1.5 rounded-2xl border border-muted bg-background/70 p-4 backdrop-blur-xs lg:flex lg:flex-1`}
        >
          {!pnlGated && (
            <div className="pointer-events-none absolute inset-x-6 top-6 bottom-20 h-[76px] opacity-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={historyPoints}
                  margin={{ top: 4, right: 0, left: 0, bottom: 0 }}
                >
                  <YAxis
                    hide={true}
                    domain={[minValue - padding, maxValue + padding]}
                  />

                  <Line
                    type="natural"
                    dataKey="value"
                    stroke={chartColor}
                    strokeWidth={2}
                    dot={false}
                    isAnimationActive={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
          <div className="flex w-full items-center justify-between">
            <span className="mt-0.5 text-xs text-muted-foreground">
              تغییرات امروز
            </span>

            <div className="flex items-center gap-2">
              {!pnlGated && (
                <div className="flex flex-row-reverse gap-2">
                  {isBalanceVisible &&
                    (isPositiveChange ? (
                      <TrendingUp className="h-3.5 w-3.5 text-success" />
                    ) : (
                      <TrendingDown className="h-3.5 w-3.5 text-destructive" />
                    ))}
                  <span
                    className={cn(
                      "text-xs",
                      !isBalanceVisible
                        ? "text-muted-foreground"
                        : isPositiveChange
                          ? "text-success"
                          : "text-destructive"
                    )}
                    style={{ direction: "ltr" }}
                  >
                    {isBalanceVisible ? changeAmount : "*****"}
                  </span>
                </div>
              )}
              <span
                className={cn(
                  "text-xs font-normal",
                  !isBalanceVisible || pnlGated
                    ? "text-muted-foreground"
                    : isPositiveChange
                      ? "text-success"
                      : "text-destructive"
                )}
                style={{ direction: "ltr" }}
              >
                {pnlGated ? "-" : isBalanceVisible ? changePercent : "*****"}
              </span>
            </div>
          </div>
        </div>
      )}

      <WalletCardWrapper enabled={walletLinkEnabled}>
        <div className="hidden flex-1 flex-col items-start justify-center lg:flex">
          <div className="mb-3 flex items-center gap-1 text-sm text-muted-foreground">
            <span>ارزش دارایی ها</span>
            {walletLinkEnabled ? (
              <ChevronLeft className="h-4 w-4 stroke-1" />
            ) : null}
            {walletBadge ? <FeatureBadge badge={walletBadge} /> : null}
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={(e) => {
                e.preventDefault();
                toggleBalanceVisibility();
              }}
              className="rounded-full p-1 text-muted-foreground transition-colors hover:text-primary"
              aria-label={
                isBalanceVisible ? "مخفی کردن موجودی" : "نمایش موجودی"
              }
              type="button"
              data-attr="home-portfolio-balance-visibility-btn-toggle-balance"
              id="home-portfolio-balance-visibility-btn-toggle-balance"
            >
              {isBalanceVisible ? (
                <Eye className="h-5 w-5" />
              ) : (
                <EyeOff className="h-5 w-5" />
              )}
            </button>
            <span className="text-[28px] leading-none font-bold tracking-tight text-foreground">
              {isBalanceVisible ? totalAssetValue : "********"}
            </span>
            <span className="text-xs text-muted-foreground">تومان</span>
          </div>

          {!hasHistory && !historyQuery.isLoading && (
            <Button
              className="mt-2.5"
              size={"sm"}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                router.push("/deposit/fiat");
              }}
              data-attr="home-portfolio-empty-btn-start-first-deposit"
              id="home-portfolio-empty-btn-start-first-deposit"
            >
              <ArrowDownLeft className="h-4 w-4" />
              شروع واریز
            </Button>
          )}
        </div>

        <div className="flex flex-1 flex-col items-center justify-center lg:hidden">
          <div className="mb-2 flex items-center gap-1 text-sm text-muted-foreground">
            <span>ارزش دارایی ها</span>
            {walletLinkEnabled ? (
              <ChevronLeft className="h-4 w-4 stroke-1" />
            ) : null}
            {walletBadge ? <FeatureBadge badge={walletBadge} /> : null}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={(e) => {
                e.preventDefault();
                toggleBalanceVisibility();
              }}
              className="rounded-full p-1 text-muted-foreground transition-colors hover:text-foreground"
              aria-label={
                isBalanceVisible ? "مخفی کردن موجودی" : "نمایش موجودی"
              }
              type="button"
              data-attr="home-portfolio-mobile-balance-visibility-btn-toggle-balance"
              id="home-portfolio-mobile-balance-visibility-btn-toggle-balance"
            >
              {isBalanceVisible ? (
                <Eye className="h-5 w-5" />
              ) : (
                <EyeOff className="h-5 w-5" />
              )}
            </button>
            <span className="text-[24px] leading-none font-black text-foreground">
              {isBalanceVisible ? totalAssetValue : "*******"}
            </span>
            <span className="text-xs leading-none font-bold text-muted-foreground">
              تومان
            </span>
          </div>

          <div className="mt-4 flex flex-row-reverse items-center gap-1.5">
            <span
              className={cn(
                "text-sm",
                !isBalanceVisible || pnlGated
                  ? "text-muted-foreground"
                  : isPositiveChange
                    ? "text-success"
                    : "text-destructive"
              )}
              style={{ direction: "ltr" }}
            >
              {pnlGated ? "-" : isBalanceVisible ? changePercent : "*****"}
            </span>
            {!pnlGated &&
              isBalanceVisible &&
              (isPositiveChange ? (
                <TrendingUp className="h-4 w-4 text-success" />
              ) : (
                <TrendingDown className="h-4 w-4 text-destructive" />
              ))}
            {!pnlGated && (
              <span
                className={cn(
                  "text-sm",
                  !isBalanceVisible
                    ? "text-muted-foreground"
                    : isPositiveChange
                      ? "text-success"
                      : "text-destructive"
                )}
                style={{ direction: "ltr" }}
              >
                {isBalanceVisible ? changeAmount : "*****"}
              </span>
            )}
          </div>
          <span className="mt-0.5 text-xs text-muted-foreground">
            تغییرات امروز
          </span>
        </div>
      </WalletCardWrapper>
    </div>
  );
}

export default PortfolioSection;

function WalletCardWrapper({
  enabled,
  children,
}: {
  enabled: boolean;
  children: React.ReactNode;
}) {
  const className =
    "relative z-10 flex min-h-[206px] flex-col px-4 py-5 sm:px-6 lg:min-h-[194px] lg:py-6 flex-1";
  if (!enabled) {
    return (
      <div className={className} aria-disabled="true">
        {children}
      </div>
    );
  }
  return (
    <Link
      href="/wallet"
      className={cn(className, "cursor-pointer")}
      data-attr="home-portfolio-card-link-go-to-wallet"
      id="home-portfolio-card-link-go-to-wallet"
    >
      {children}
    </Link>
  );
}
