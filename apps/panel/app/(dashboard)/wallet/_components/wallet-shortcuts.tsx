"use client";

import React from "react";
import Link from "next/link";
import { Card, CardContent, cn } from "@narbit/uikit";
import { ArrowDownLeft, ArrowUpLeft, History, LineChart } from "lucide-react";
import {
  useWalletDepositTypeModal,
  useWalletWithdrawTypeModal,
} from "@/components/wallet-transfer-type";
import { FeatureGate, FeatureBadge } from "@/components/features";
import { WalletShortcutSkeleton } from "@/components/skeletons/shortcut-skeletons";
import type { FeatureState } from "@/lib/features";
import { historyHref } from "@/app/(dashboard)/history/_lib/search-params";

interface WalletShortcutsProps {
  onChartsClick?: () => void;
}

function ShortcutCard({
  icon: Icon,
  label,
  badge,
  disabled = false,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  badge?: FeatureState["badge"];
  disabled?: boolean;
}) {
  return (
    <Card
      className={cn(
        "min-h-[96px] rounded-lg border-0 bg-primary-foreground shadow-none",
        disabled
          ? "cursor-not-allowed opacity-60"
          : "transition-colors hover:bg-muted/40"
      )}
    >
      <CardContent className="flex flex-col items-center gap-3 p-4">
        <Icon className="size-6 stroke-1 text-orange-500" />
        <span className="text-xs font-medium text-foreground">
          {label}
          {badge ? <FeatureBadge badge={badge} /> : null}
        </span>
      </CardContent>
    </Card>
  );
}

export function WalletShortcuts({ onChartsClick }: WalletShortcutsProps) {
  const { open: openDepositTypeModal } = useWalletDepositTypeModal();
  const { open: openWithdrawTypeModal } = useWalletWithdrawTypeModal();

  return (
    <div className="grid min-h-[96px] grid-cols-4 gap-3">
      <FeatureGate feature="DEPOSIT" fallback={<WalletShortcutSkeleton />}>
        {({ displayType, badge }) =>
          displayType === "DISABLED" ? (
            <div aria-disabled="true">
              <ShortcutCard
                icon={ArrowDownLeft}
                label="واریز"
                badge={badge}
                disabled
              />
            </div>
          ) : (
            <button
              type="button"
              onClick={openDepositTypeModal}
              className="block w-full text-right"
              data-attr="wallet-shortcuts-btn-open-deposit-methods"
              id="wallet-shortcuts-btn-open-deposit-methods"
            >
              <ShortcutCard icon={ArrowDownLeft} label="واریز" />
            </button>
          )
        }
      </FeatureGate>

      <FeatureGate feature="WITHDRAWAL" fallback={<WalletShortcutSkeleton />}>
        {({ displayType, badge }) =>
          displayType === "DISABLED" ? (
            <div aria-disabled="true">
              <ShortcutCard
                icon={ArrowUpLeft}
                label="برداشت"
                badge={badge}
                disabled
              />
            </div>
          ) : (
            <button
              type="button"
              onClick={openWithdrawTypeModal}
              className="block w-full text-right"
              data-attr="wallet-shortcuts-btn-open-withdraw-methods"
              id="wallet-shortcuts-btn-open-withdraw-methods"
            >
              <ShortcutCard icon={ArrowUpLeft} label="برداشت" />
            </button>
          )
        }
      </FeatureGate>

      <Link
        href={historyHref("deposit", "fiat")}
        data-attr="wallet-shortcuts-link-go-to-history"
        id="wallet-shortcuts-link-go-to-history"
      >
        <ShortcutCard icon={History} label="تاریخچه" />
      </Link>

      <FeatureGate feature="WALLET_PNL" fallback={<WalletShortcutSkeleton />}>
        {({ displayType, badge }) =>
          displayType === "DISABLED" ? (
            <div aria-disabled="true">
              <ShortcutCard
                icon={LineChart}
                label="نمودار"
                badge={badge}
                disabled
              />
            </div>
          ) : (
            <button
              type="button"
              onClick={onChartsClick}
              className="block w-full"
              data-attr="wallet-shortcuts-btn-open-charts"
              id="wallet-shortcuts-btn-open-charts"
            >
              <ShortcutCard icon={LineChart} label="نمودار" />
            </button>
          )
        }
      </FeatureGate>
    </div>
  );
}
