"use client";

import React, { useCallback, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Button, cn } from "@narbit/uikit";
import {
  ChevronLeft,
  Eye,
  EyeOff,
  Plus,
  ReceiptText,
  Snowflake,
  Sun,
} from "lucide-react";
import {
  useCardTransactions,
  useRevealCard,
  useToggleCardFreeze,
  type RevealedCardDetails,
  type VirtualCard,
  useSendCardOtp,
} from "@narbit/data/card";
import { extractApiErrorMessage } from "@/lib/api/error-message";
import { useBalanceVisibility } from "@/lib/balance-visibility";
import { useOfflineGate } from "@/components/offline-gate";
import { CardVisual } from "./card-visual";
import { CardSwitcher } from "./card-switcher";
import { CardTransactionsList } from "./card-transactions-list";
import { CardLimits } from "./card-limits";
import { CardDetailsPanel } from "./card-details-panel";
import { ActionOtpSheet } from "@/components/otp/action-otp-sheet";
import { FreezeConfirmSheet } from "./freeze-confirm-sheet";
import { useActionOtp } from "@/components/otp/use-action-otp";
import { formatUsd, formatUsdt } from "../_lib/format";

interface CardHomeProps {
  /** The card shown in detail (selected in the switcher). */
  card: VirtualCard;
  cards: VirtualCard[];
  onSelectCard: (uuid: string) => void;
  canAddMore: boolean;
  userUuid: string;
  phoneNumber: string;
  availableUsdt: string;
  /** Plays the entrance animation (arrived from a fresh issue). */
  justIssued?: boolean;
}

interface ActionDef {
  key: string;
  label: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  href?: string;
  onClick?: () => void;
  disabled?: boolean;
  tone?: "brand" | "default";
}

function ActionTile({ action }: { action: ActionDef }) {
  const cls = cn(
    "flex min-h-[76px] flex-col items-center justify-center gap-2 rounded-2xl p-3 text-xs font-medium transition-colors",
    action.tone === "brand"
      ? "bg-orange-600 text-white hover:bg-orange-600/90"
      : "bg-primary-foreground text-foreground hover:bg-muted lg:bg-background",
    action.disabled && "pointer-events-none opacity-50"
  );
  const content = (
    <>
      <action.icon className="size-5" strokeWidth={1.5} />
      {action.label}
    </>
  );
  if (action.href && !action.disabled) {
    return (
      <Link
        href={action.href}
        className={cls}
        id={`card-action-${action.key}`}
        data-attr={`card-action-${action.key}`}
      >
        {content}
      </Link>
    );
  }
  return (
    <button
      type="button"
      onClick={action.onClick}
      disabled={action.disabled}
      aria-disabled={action.disabled}
      className={cls}
      id={`card-action-${action.key}`}
      data-attr={`card-action-${action.key}`}
    >
      {content}
    </button>
  );
}

export function CardHome({
  card,
  cards,
  onSelectCard,
  canAddMore,
  userUuid,
  phoneNumber,
  availableUsdt,
  justIssued = false,
}: CardHomeProps) {
  const offline = useOfflineGate();
  const isFrozen = card.status === "FROZEN";
  const { isBalanceVisible, toggleBalanceVisibility } = useBalanceVisibility();

  const txQ = useCardTransactions(userUuid, {
    cardUuid: card.uuid,
    page: 1,
    pageSize: 5,
  });
  const freeze = useToggleCardFreeze(userUuid);
  const reveal = useRevealCard(userUuid);
  const otp = useActionOtp(useSendCardOtp());

  const [freezeOpen, setFreezeOpen] = useState(false);
  const [revealed, setRevealed] = useState<RevealedCardDetails | null>(null);
  const [flipped, setFlipped] = useState(false);

  const hideDetails = useCallback(() => {
    setRevealed(null);
    setFlipped(false);
  }, []);

  const handleRevealConfirm = async (code: string) => {
    otp.setError(null);
    try {
      const details = await reveal.mutateAsync({
        cardUuid: card.uuid,
        otp: code,
      });
      setRevealed(details);
      otp.close();
    } catch (err) {
      otp.setError(extractApiErrorMessage(err, "نمایش مشخصات ناموفق بود."));
    }
  };

  const handleFreezeConfirm = async () => {
    try {
      await freeze.mutateAsync({ cardUuid: card.uuid, frozen: !isFrozen });
      toast.success(isFrozen ? "کارت دوباره فعال شد." : "کارت مسدود موقت شد.");
      setFreezeOpen(false);
      if (!isFrozen) hideDetails();
    } catch {
      // global toast already shown
    }
  };

  const actions: ActionDef[] = [
    {
      key: "charge",
      label: "شارژ",
      icon: Plus,
      href: `/card/charge?card=${card.uuid}`,
      disabled: isFrozen,
      tone: "brand",
    },
    {
      key: "details",
      label: revealed ? "پنهان کن" : "مشخصات",
      icon: revealed ? EyeOff : Eye,
      onClick: revealed ? hideDetails : () => void otp.request(),
      disabled: isFrozen || otp.isSending || offline.isOffline,
    },
    {
      key: "freeze",
      label: isFrozen ? "فعال‌سازی" : "مسدود موقت",
      icon: isFrozen ? Sun : Snowflake,
      onClick: () => setFreezeOpen(true),
      disabled: offline.isOffline,
    },
    {
      key: "transactions",
      label: "تراکنش‌ها",
      icon: ReceiptText,
      href: `/card/transactions?card=${card.uuid}`,
    },
  ];

  return (
    <div className="mx-auto w-full max-w-[1040px] px-4 pt-4 pb-16 lg:mt-8 lg:pb-8">
      <h1 className="mb-4 text-xl font-bold tracking-tight text-foreground">
        کارت‌های من
      </h1>

      <div className="mb-5">
        <CardSwitcher
          cards={cards}
          selectedUuid={card.uuid}
          onSelect={onSelectCard}
          canAddMore={canAddMore}
        />
      </div>

      <div className="mb-4 flex items-center justify-between">
        <span dir="ltr" className="text-sm font-bold text-foreground">
          {card.productName}
        </span>
        <span
          className={cn(
            "flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium",
            isFrozen
              ? "bg-sky-500/10 text-sky-600 dark:text-sky-400"
              : "bg-green-500/10 text-green-600 dark:text-green-400"
          )}
        >
          <span
            className={cn(
              "size-1.5 rounded-full",
              isFrozen ? "bg-sky-500" : "bg-green-500"
            )}
          />
          {isFrozen ? "مسدود موقت" : "فعال"}
        </span>
      </div>

      <div className="grid gap-6 lg:grid-cols-[420px_1fr]">
        <div className="flex flex-col gap-4">
          <CardVisual
            face={card}
            revealed={revealed}
            frozen={isFrozen}
            flipped={flipped}
            animateIn={justIssued}
            className="mx-auto max-w-[400px]"
          />

          {isFrozen && (
            <p className="rounded-xl bg-sky-500/10 px-3 py-2 text-xs leading-5 text-sky-700 dark:text-sky-300">
              کارت مسدود موقت است؛ پرداخت، شارژ و نمایش مشخصات تا فعال‌سازی
              دوباره ممکن نیست.
            </p>
          )}

          <div className="grid grid-cols-4 gap-2">
            {actions.map((a) => (
              <ActionTile key={a.key} action={a} />
            ))}
          </div>
          {otp.error && !otp.open && (
            <p className="text-xs text-destructive" role="alert">
              {otp.error}
            </p>
          )}
          {offline.notice}

          {revealed && (
            <CardDetailsPanel
              details={revealed}
              onHide={hideDetails}
              onFlip={() => setFlipped((f) => !f)}
              flipped={flipped}
            />
          )}
        </div>

        <div className="flex flex-col gap-4">
          <section className="flex flex-col gap-4 rounded-2xl bg-primary-foreground p-5 lg:bg-background">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">موجودی کارت</span>
              <Button
                variant="ghost"
                size="icon"
                className="size-8 text-muted-foreground"
                onClick={toggleBalanceVisibility}
                aria-label={
                  isBalanceVisible ? "پنهان کردن موجودی" : "نمایش موجودی"
                }
              >
                {isBalanceVisible ? (
                  <EyeOff className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
              </Button>
            </div>
            <p
              dir="ltr"
              className="text-right text-3xl font-black tracking-tight text-foreground tabular-nums"
            >
              {isBalanceVisible ? `$${formatUsd(card.balanceUsd)}` : "*****"}
            </p>
            <div className="flex items-center justify-between border-t border-border/60 pt-3 text-xs">
              <span className="text-muted-foreground">موجودی تتر کیف پول</span>
              <span dir="ltr" className="font-medium text-foreground">
                {isBalanceVisible
                  ? `${formatUsdt(availableUsdt)} USDT`
                  : "*****"}
              </span>
            </div>
          </section>

          <section className="rounded-2xl bg-primary-foreground p-5 lg:bg-background">
            <h2 className="mb-4 text-sm font-bold text-foreground">
              سقف‌های مصرف
            </h2>
            <CardLimits limits={card.limits} />
          </section>

          <section className="rounded-2xl bg-primary-foreground p-5 lg:bg-background">
            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-sm font-bold text-foreground">
                تراکنش‌های اخیر
              </h2>
              <Link
                href={`/card/transactions?card=${card.uuid}`}
                className="flex items-center gap-0.5 text-xs font-medium text-orange-600 hover:underline"
              >
                همه
                <ChevronLeft className="size-3.5" />
              </Link>
            </div>
            <CardTransactionsList
              items={txQ.data?.items}
              isLoading={txQ.isLoading}
            />
          </section>
        </div>
      </div>

      <ActionOtpSheet
        open={otp.open}
        onOpenChange={(o) => !o && otp.close()}
        title="نمایش مشخصات کارت"
        confirmLabel="نمایش مشخصات"
        phoneNumber={phoneNumber}
        expiresAt={otp.expiresAt}
        onConfirm={(code) => void handleRevealConfirm(code)}
        onResend={() => void otp.request()}
        isSubmitting={reveal.isPending}
        error={otp.error}
        idPrefix="card-reveal"
      >
        <p className="text-xs leading-6 text-muted-foreground">
          برای امنیت بیشتر، شماره‌ی کامل کارت و CVV2 فقط پس از تأیید و به مدت ۶۰
          ثانیه نمایش داده می‌شود.
        </p>
      </ActionOtpSheet>

      <FreezeConfirmSheet
        open={freezeOpen}
        onOpenChange={setFreezeOpen}
        frozen={isFrozen}
        onConfirm={() => void handleFreezeConfirm()}
        isPending={freeze.isPending}
      />
    </div>
  );
}
