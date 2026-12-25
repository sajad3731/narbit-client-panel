"use client";

import { type FeatureKey, type FeatureState } from "@/lib/features";
import {
  useWalletDepositTypeModal,
  useWalletWithdrawTypeModal,
} from "@/components/wallet-transfer-type";
import {
  ArrowDownLeft,
  ArrowUpLeft,
  Gift,
  History,
  UserPlus,
} from "lucide-react";
import { TradeIcon } from "@narbit/uikit";
import { FeatureBadge, FeatureGate } from "../features";
import { QuickActionSkeleton } from "../skeletons/shortcut-skeletons";
import Link from "next/link";
import React from "react";
import { historyHref } from "@/app/(dashboard)/history/_lib/search-params";
import { buildTradeHref } from "@/lib/trade-href";

interface QuickAction {
  key: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  href?: string;
  opensDepositTypeModal?: boolean;
  opensWithdrawTypeModal?: boolean;
  isDisabled?: boolean;
  /** Feature toggle gating this action; undefined = always shown. */
  feature?: FeatureKey;
}

const QUICK_ACTIONS: Array<QuickAction> = [
  {
    key: "deposit",
    label: "واریز",
    icon: ArrowDownLeft,
    opensDepositTypeModal: true,
    feature: "DEPOSIT",
  },
  {
    key: "withdraw",
    label: "برداشت",
    icon: ArrowUpLeft,
    opensWithdrawTypeModal: true,
    feature: "WITHDRAWAL",
  },
  // TODO: Change Icon
  {
    key: "trade",
    label: "معامله آنی",
    icon: TradeIcon,
    href: buildTradeHref(undefined, undefined, "market"),
    feature: "TRADE_SIMPLE",
  },
  {
    key: "history",
    label: "تاریخچه",
    icon: History,
    href: historyHref("trade"),
  },
  {
    key: "gift",
    label: "دریافت هدیه",
    icon: Gift,
    href: "/profile/gift",
    feature: "PROFILE_GIFT",
  },
  // {
  //   key: "support",
  //   label: "پشتیبانی",
  //   icon: MessageCircleQuestion,
  //   href: "?support=true",
  //   isDisabled: false,
  //   feature: "SUPPORT",
  // },
  {
    key: "invite",
    label: "دعوت دوستان",
    icon: UserPlus,
    href: "/profile/referrals",
    feature: "PROFILE_REFERRAL",
  },
];

function QuickActionsGrid() {
  const { open: openDepositTypeModal } = useWalletDepositTypeModal();
  const { open: openWithdrawTypeModal } = useWalletWithdrawTypeModal();

  function renderAction(
    action: QuickAction,
    displayType: "VISIBLE" | "DISABLED",
    badge?: FeatureState["badge"]
  ) {
    const content = (
      <>
        <div className="flex h-6 w-6 items-center justify-center text-muted-foreground">
          <action.icon className="h-6 w-6 stroke-1 text-orange-600" />
        </div>
        <span className="text-xs font-medium text-muted-foreground">
          {action.label}
          {badge ? <FeatureBadge badge={badge} /> : null}
        </span>
      </>
    );

    if (action.isDisabled || displayType === "DISABLED") {
      return (
        <div
          className="flex min-h-[88px] cursor-not-allowed flex-col items-center gap-2 rounded-xl bg-primary-foreground p-4 opacity-60 lg:bg-background"
          aria-disabled="true"
        >
          {content}
        </div>
      );
    }
    if (action.opensDepositTypeModal) {
      return (
        <button
          type="button"
          onClick={openDepositTypeModal}
          className="flex min-h-[88px] flex-col items-center gap-2 rounded-xl bg-primary-foreground p-4 transition-colors hover:bg-muted lg:bg-background"
          data-attr={`home-quick-actions-btn-start-${action.key}`}
          id={`home-quick-actions-btn-start-${action.key}`}
        >
          {content}
        </button>
      );
    }
    if (action.opensWithdrawTypeModal) {
      return (
        <button
          type="button"
          onClick={openWithdrawTypeModal}
          className="flex min-h-[88px] flex-col items-center gap-2 rounded-xl bg-primary-foreground p-4 transition-colors hover:bg-muted lg:bg-background"
          data-attr={`home-quick-actions-btn-start-${action.key}`}
          id={`home-quick-actions-btn-start-${action.key}`}
        >
          {content}
        </button>
      );
    }
    return (
      <Link
        href={action.href ?? "#"}
        className="flex min-h-[88px] flex-col items-center gap-2 rounded-xl bg-primary-foreground p-4 transition-colors hover:bg-muted lg:bg-background"
        data-attr={`home-quick-actions-link-go-to-${action.key}`}
        id={`home-quick-actions-link-go-to-${action.key}`}
      >
        {content}
      </Link>
    );
  }

  return (
    <div className="grid min-h-[88px] grid-cols-3 gap-2 sm:grid-cols-6 sm:gap-4">
      {QUICK_ACTIONS.map((action) =>
        action.feature ? (
          <FeatureGate
            key={action.key}
            feature={action.feature}
            fallback={<QuickActionSkeleton />}
          >
            {({ displayType, badge }) =>
              renderAction(action, displayType, badge)
            }
          </FeatureGate>
        ) : (
          <React.Fragment key={action.key}>
            {renderAction(action, "VISIBLE")}
          </React.Fragment>
        )
      )}
    </div>
  );
}

export default QuickActionsGrid;
