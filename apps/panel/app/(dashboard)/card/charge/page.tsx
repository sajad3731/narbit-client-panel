"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { Button, Separator, Spinner } from "@narbit/uikit";
import { Snowflake } from "lucide-react";
import { decimalize } from "@narbit/utils";
import {
  useCardProducts,
  useCardTopUpQuote,
  useCards,
  useTopUpCard,
  type CardTransaction,
  type VirtualCard,
  useSendCardOtp,
} from "@narbit/data/card";
import { useProfileUser } from "@/components/profile";
import { KycRequiredSheet } from "@/components/kyc-required-sheet";
import { useOfflineGate } from "@/components/offline-gate";
import { extractApiErrorMessage } from "@/lib/api/error-message";
import { invalidateUserBalances } from "@/lib/api";
import { useDebounce } from "@/lib/hooks/useDebounce";
import { CryptoFlowShell } from "../../_shared/crypto-flow";
import { ActionOtpSheet } from "@/components/otp/action-otp-sheet";
import { CardHomeSkeleton } from "../_components/card-skeleton";
import { CardSwitcher } from "../_components/card-switcher";
import {
  UsdAmountField,
  getAmountIssue,
} from "../_components/usd-amount-field";
import { isKycLevelOneOrAbove } from "@/lib/kyc/feature-eligibility";
import { useUsdtFundingBalance } from "@/lib/mock-funding/use-usdt-funding-balance";
import { useActionOtp } from "@/components/otp/use-action-otp";
import { formatUsd, formatUsdt } from "../_lib/format";
import { ChargeSuccess } from "./_components/charge-success";

export default function CardChargePage() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const offline = useOfflineGate();
  const {
    userUuid,
    kycLevel,
    phoneNumber,
    isLoading: isUserLoading,
  } = useProfileUser();
  const cardsQ = useCards(userUuid);
  const productsQ = useCardProducts();
  const funding = useUsdtFundingBalance(userUuid);
  const otp = useActionOtp(useSendCardOtp());
  const topUp = useTopUpCard(userUuid, funding.availableUsdt);

  const [amount, setAmount] = useState("");
  const [result, setResult] = useState<{
    card: VirtualCard;
    transaction: CardTransaction;
  } | null>(null);

  // No cards yet → the issue flow owns the first top-up.
  const cards = cardsQ.data ?? [];
  const noCards = !cardsQ.isLoading && cards.length === 0;
  useEffect(() => {
    if (userUuid && noCards && !result) router.replace("/card/issue");
  }, [userUuid, noCards, result, router]);

  // `?card=` picks the card; otherwise the first active one.
  const requested = searchParams.get("card");
  const card =
    cards.find((c) => c.uuid === requested) ??
    cards.find((c) => c.status === "ACTIVE") ??
    cards[0];
  const product = productsQ.data?.find((p) => p.id === card?.productId);
  const isFrozen = card?.status === "FROZEN";

  const debounced = useDebounce(amount, 300);
  const hasAmount = decimalize(debounced || 0).gt(0);
  const inRange =
    !!product &&
    hasAmount &&
    decimalize(debounced).gte(product.minTopUpUsd) &&
    decimalize(debounced).lte(product.maxTopUpUsd);
  const quoteQ = useCardTopUpQuote(product?.id, debounced || "0", inRange);
  const quote = inRange ? quoteQ.data : undefined;
  const isQuoting = quoteQ.isFetching || debounced !== amount;
  const amountIssue = getAmountIssue(
    amount,
    product,
    quote?.totalUsdt,
    funding.availableUsdt
  );
  const canSubmit =
    !!quote && !amountIssue && !isQuoting && !isFrozen && hasAmount;

  const handleConfirm = async (code: string) => {
    if (!card) return;
    otp.setError(null);
    try {
      const res = await topUp.mutateAsync({
        cardUuid: card.uuid,
        amountUsd: debounced,
        otp: code,
      });
      void invalidateUserBalances(queryClient, userUuid);
      otp.close();
      setResult(res);
    } catch (err) {
      otp.setError(extractApiErrorMessage(err, "شارژ کارت ناموفق بود."));
    }
  };

  if (result) {
    return (
      <div className="flex w-full justify-center p-4 lg:mt-8 lg:p-0">
        <div className="w-full max-w-[510px]">
          <ChargeSuccess card={result.card} transaction={result.transaction} />
        </div>
      </div>
    );
  }

  if (isUserLoading || cardsQ.isLoading || !card) return <CardHomeSkeleton />;

  return (
    <div className="flex w-full justify-center pb-28 md:pb-8">
      <CryptoFlowShell
        title="شارژ کارت"
        description="مبلغ دلاری را وارد کنید؛ معادل آن به‌اضافه‌ی کارمزد از کیف پول تتر کسر می‌شود."
        stepNumber={0}
        totalSteps={1}
        progressPercent={100}
        backLabel="کارت‌های من"
        onBack={() => router.push(`/card?card=${card.uuid}`)}
        analyticsId="card-charge"
      >
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            {cards.length > 1 && (
              <span className="text-xs font-medium text-muted-foreground">
                کدام کارت را شارژ می‌کنید؟
              </span>
            )}
            <CardSwitcher
              cards={cards}
              selectedUuid={card.uuid}
              onSelect={(uuid) =>
                router.replace(`${pathname}?card=${uuid}`, { scroll: false })
              }
              canAddMore={false}
            />
          </div>

          {isFrozen ? (
            <div className="flex flex-col items-center gap-3 rounded-2xl bg-sky-500/10 p-6 text-center">
              <Snowflake className="size-8 text-sky-600" strokeWidth={1.25} />
              <p className="text-sm font-bold text-foreground">
                این کارت مسدود موقت است
              </p>
              <p className="text-xs leading-5 text-muted-foreground">
                برای شارژ، ابتدا کارت را از صفحه‌ی کارت‌ها فعال کنید.
              </p>
              <Button asChild variant="secondary">
                <Link href={`/card?card=${card.uuid}`}>
                  رفتن به صفحه‌ی کارت
                </Link>
              </Button>
            </div>
          ) : (
            <UsdAmountField
              value={amount}
              onChange={setAmount}
              fees={product}
              quote={hasAmount ? quote : null}
              isQuoting={isQuoting}
              availableUsdt={funding.availableUsdt}
              issue={amountIssue}
            />
          )}

          {quote && !amountIssue && !isFrozen && (
            <div className="flex items-center justify-between rounded-2xl bg-orange-500/10 p-4">
              <span className="text-xs font-medium text-foreground">
                مجموع کسر از کیف پول
              </span>
              <span dir="ltr" className="text-base font-black text-foreground">
                {isQuoting ? "…" : `${formatUsdt(quote.totalUsdt)} USDT`}
              </span>
            </div>
          )}
        </div>

        {!isFrozen && (
          <div className="fixed inset-x-0 bottom-0 z-20 border-t border-border/60 bg-background/95 p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] backdrop-blur md:static md:mt-6 md:border-0 md:bg-transparent md:p-0 md:backdrop-blur-none">
            <Button
              size="lg"
              className="h-12 w-full"
              disabled={!canSubmit || otp.isSending || offline.isOffline}
              onClick={() => void otp.request()}
              id="card-charge-cta"
              data-attr="card-charge-cta"
            >
              {otp.isSending ? <Spinner className="size-4" /> : "ادامه و تأیید"}
            </Button>
            {otp.error && !otp.open && (
              <p
                role="alert"
                className="mt-2 text-center text-xs text-destructive"
              >
                {otp.error}
              </p>
            )}
            {offline.notice}
          </div>
        )}
      </CryptoFlowShell>

      <ActionOtpSheet
        open={otp.open}
        onOpenChange={(o) => !o && otp.close()}
        title="تأیید شارژ کارت"
        confirmLabel="تأیید و شارژ"
        phoneNumber={phoneNumber}
        expiresAt={otp.expiresAt}
        onConfirm={(code) => void handleConfirm(code)}
        onResend={() => void otp.request()}
        isSubmitting={topUp.isPending}
        error={otp.error}
        idPrefix="card-charge"
      >
        {quote && (
          <dl className="flex flex-col gap-2 rounded-2xl bg-primary-foreground p-4 text-xs">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">کارت</dt>
              <dd dir="ltr" className="font-bold text-foreground">
                {card.productName} •••• {card.last4}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">واریز به کارت</dt>
              <dd dir="ltr" className="font-medium text-foreground">
                ${formatUsd(quote.amountUsd)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">کارمزد</dt>
              <dd dir="ltr" className="font-medium text-foreground">
                {formatUsdt(quote.feeUsdt)} USDT
              </dd>
            </div>
            <Separator className="my-1" />
            <div className="flex justify-between">
              <dt className="font-bold text-foreground">مجموع</dt>
              <dd dir="ltr" className="font-black text-foreground">
                {formatUsdt(quote.totalUsdt)} USDT
              </dd>
            </div>
          </dl>
        )}
      </ActionOtpSheet>

      <KycRequiredSheet open={!isKycLevelOneOrAbove(kycLevel)} />
    </div>
  );
}
