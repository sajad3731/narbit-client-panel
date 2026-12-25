"use client";

import React from "react";
import moment from "jalali-moment";
import { cn, Skeleton } from "@narbit/uikit";
import {
  ArrowDownToLine,
  CreditCard,
  Megaphone,
  ReceiptText,
  Repeat,
  ShoppingBag,
  Undo2,
} from "lucide-react";
import type {
  CardTransaction,
  CardTransactionStatus,
  CardTransactionType,
} from "@narbit/data/card";
import { StatusPill } from "@/app/(dashboard)/history/_components/cells";
import type { StatusGroup } from "@/app/(dashboard)/history/_lib/search-params";
import { useBalanceVisibility } from "@/lib/balance-visibility";
import { formatSignedUsd, formatUsdt } from "../_lib/format";

export const CARD_TX_TYPE_LABEL: Record<CardTransactionType, string> = {
  TOPUP: "شارژ کارت",
  PURCHASE: "خرید",
  REFUND: "بازگشت وجه",
  FEE: "کارمزد",
};

const STATUS_GROUP: Record<CardTransactionStatus, StatusGroup> = {
  COMPLETED: "success",
  PENDING: "pending",
  DECLINED: "failed",
};

function TxIcon({ tx }: { tx: CardTransaction }) {
  const Icon =
    tx.type === "TOPUP"
      ? ArrowDownToLine
      : tx.type === "REFUND"
        ? Undo2
        : tx.type === "FEE"
          ? ReceiptText
          : tx.category === "ads"
            ? Megaphone
            : tx.category === "subscription"
              ? Repeat
              : tx.category === "shopping"
                ? ShoppingBag
                : CreditCard;
  const credit = tx.type === "TOPUP" || tx.type === "REFUND";
  return (
    <span
      className={cn(
        "flex size-10 shrink-0 items-center justify-center rounded-full",
        credit
          ? "bg-green-500/10 text-green-600 dark:text-green-400"
          : "bg-orange-500/10 text-orange-600"
      )}
    >
      <Icon className="size-5" strokeWidth={1.5} />
    </span>
  );
}

function formatTxDate(iso: string): string {
  try {
    return moment(iso).locale("fa").format("jD jMMMM، HH:mm");
  } catch {
    return iso;
  }
}

export function CardTransactionRow({
  tx,
  onClick,
}: {
  tx: CardTransaction;
  onClick?: () => void;
}) {
  const isVisible = useBalanceVisibility((s) => s.isBalanceVisible);
  const title = tx.merchant ?? tx.description ?? CARD_TX_TYPE_LABEL[tx.type];
  const isWalletOnly = tx.type === "FEE" && tx.walletAmountUsdt;
  const amount = isWalletOnly
    ? `−${formatUsdt(tx.walletAmountUsdt!)} USDT`
    : `${formatSignedUsd(tx.amountUsd)} $`;
  const positive = tx.type === "TOPUP" || tx.type === "REFUND";

  const Comp = onClick ? "button" : "div";
  return (
    <Comp
      type={onClick ? "button" : undefined}
      onClick={onClick}
      className={cn(
        "flex w-full items-center gap-3 rounded-xl px-2 py-3 text-right",
        onClick &&
          "transition-colors hover:bg-muted/60 focus-visible:bg-muted/60 focus-visible:outline-none"
      )}
    >
      <TxIcon tx={tx} />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="truncate text-sm font-medium text-foreground">
          {title}
        </span>
        <span className="text-xs text-muted-foreground">
          {CARD_TX_TYPE_LABEL[tx.type]} · {formatTxDate(tx.createdAt)}
        </span>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1">
        <span
          dir="ltr"
          className={cn(
            "text-sm font-bold tabular-nums",
            positive ? "text-green-600 dark:text-green-400" : "text-foreground"
          )}
        >
          {isVisible ? amount : "*****"}
        </span>
        {tx.status !== "COMPLETED" && (
          <StatusPill status={STATUS_GROUP[tx.status]} />
        )}
      </div>
    </Comp>
  );
}

export function CardTransactionsList({
  items,
  isLoading,
  emptyText = "هنوز تراکنشی ثبت نشده است.",
  onSelect,
  skeletonRows = 3,
}: {
  items: CardTransaction[] | undefined;
  isLoading?: boolean;
  emptyText?: string;
  onSelect?: (tx: CardTransaction) => void;
  skeletonRows?: number;
}) {
  if (isLoading && !items) {
    return (
      <div className="flex flex-col gap-1" aria-busy>
        {Array.from({ length: skeletonRows }, (_, i) => (
          <div key={i} className="flex items-center gap-3 px-2 py-3">
            <Skeleton className="size-10 rounded-full" />
            <div className="flex flex-1 flex-col gap-2">
              <Skeleton className="h-3.5 w-28" />
              <Skeleton className="h-3 w-20" />
            </div>
            <Skeleton className="h-4 w-14" />
          </div>
        ))}
      </div>
    );
  }

  if (!items?.length) {
    return (
      <div className="flex flex-col items-center gap-2 py-8 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-muted">
          <ReceiptText
            className="size-6 text-muted-foreground"
            strokeWidth={1.25}
          />
        </span>
        <p className="text-xs text-muted-foreground">{emptyText}</p>
      </div>
    );
  }

  return (
    <ul className="flex flex-col divide-y divide-border/50">
      {items.map((tx) => (
        <li key={tx.uuid}>
          <CardTransactionRow
            tx={tx}
            onClick={onSelect ? () => onSelect(tx) : undefined}
          />
        </li>
      ))}
    </ul>
  );
}
