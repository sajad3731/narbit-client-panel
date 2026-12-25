"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button, Separator, Spinner } from "@narbit/uikit";
import { decimalize } from "@narbit/utils";
import {
  useCardProducts,
  useCards,
  useIssueCard,
  useIssueCardQuote,
  useSendCardOtp,
} from "@narbit/data/card";
import { useProfileUser } from "@/components/profile";
import { KycRequiredSheet } from "@/components/kyc-required-sheet";
import { useOfflineGate } from "@/components/offline-gate";
import { extractApiErrorMessage } from "@/lib/api/error-message";
import { invalidateUserBalances } from "@/lib/api";
import { useDebounce } from "@/lib/hooks/useDebounce";
import {
  CryptoFlowShell,
  clearSessionDraft,
  readSessionDraft,
  writeSessionDraft,
} from "../../_shared/crypto-flow";
import { ActionOtpSheet } from "@/components/otp/action-otp-sheet";
import { CardHomeSkeleton } from "../_components/card-skeleton";
import { ProductPicker } from "../_components/product-picker";
import { getAmountIssue } from "../_components/usd-amount-field";
import { isKycLevelOneOrAbove } from "@/lib/kyc/feature-eligibility";
import { useUsdtFundingBalance } from "@/lib/mock-funding/use-usdt-funding-balance";
import { useActionOtp } from "@/components/otp/use-action-otp";
import { formatUsd, formatUsdt } from "../_lib/format";
import { TermsStep } from "./_components/terms-step";
import { HolderStep } from "./_components/holder-step";
import { ChargeStep } from "./_components/charge-step";
import {
  EMPTY_ISSUE_DRAFT,
  ISSUE_DRAFT_KEY,
  ISSUE_DRAFT_SCOPE,
  ISSUE_STEPS,
  STEP_COPY,
  TOTAL_STEPS,
  getStepProgressPercent,
  holderNameError,
  stepNumber,
  type IssueDraft,
} from "./_data/flow-config";

export default function CardIssuePage() {
  const router = useRouter();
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
  const issue = useIssueCard(userUuid, funding.availableUsdt);

  // Draft survives refresh (sessionStorage, never the URL — it holds a name/amount).
  // A `?product=` deep link (landing page, intro rail) preselects the product
  // and opens on the terms step.
  const [draft, setDraft] = useState<IssueDraft>(() => {
    const saved =
      readSessionDraft<IssueDraft>(ISSUE_DRAFT_KEY, ISSUE_DRAFT_SCOPE) ??
      EMPTY_ISSUE_DRAFT;
    const linked = searchParams.get("product");
    if (linked && linked !== saved.productId) {
      return { ...EMPTY_ISSUE_DRAFT, productId: linked, step: "terms" };
    }
    return saved;
  });
  useEffect(() => {
    writeSessionDraft(ISSUE_DRAFT_KEY, ISSUE_DRAFT_SCOPE, draft);
  }, [draft]);
  const patch = useCallback(
    (p: Partial<IssueDraft>) => setDraft((d) => ({ ...d, ...p })),
    []
  );

  const ownedIds = useMemo(
    () => new Set((cardsQ.data ?? []).map((c) => c.productId)),
    [cardsQ.data]
  );
  const products = productsQ.data;
  const product = products?.find((p) => p.id === draft.productId);
  const allOwned = !!products && products.every((p) => ownedIds.has(p.id));

  // A product the user already holds (stale draft or deep link) can't be issued
  // again: drop back to the picker.
  // Adjusted during render (not in an effect) so the stale step never paints.
  const productOwned = !!draft.productId && ownedIds.has(draft.productId);
  const [ownedNotice, setOwnedNotice] = useState(false);
  if (productOwned && !issue.isSuccess && !issue.isPending) {
    setDraft((d) => ({
      ...d,
      productId: null,
      step: "product",
      acceptedTerms: false,
    }));
    setOwnedNotice(true);
  }

  const topUp = draft.initialTopUpUsd;
  const debouncedTopUp = useDebounce(topUp, 300);
  const hasTopUp = decimalize(debouncedTopUp || 0).gt(0);
  const inRange =
    !!product &&
    (!hasTopUp ||
      (decimalize(debouncedTopUp).gte(product.minTopUpUsd) &&
        decimalize(debouncedTopUp).lte(product.maxTopUpUsd)));
  const quoteQ = useIssueCardQuote(
    product?.id,
    hasTopUp ? debouncedTopUp : "0",
    inRange
  );
  const quote = quoteQ.data;
  const isQuoting = quoteQ.isFetching || debouncedTopUp !== topUp;

  const amountIssue = getAmountIssue(
    topUp,
    product,
    quote && hasTopUp ? quote.totalUsdt : undefined,
    funding.availableUsdt
  );
  const issueFeeShort =
    !!product && decimalize(funding.availableUsdt).lt(product.issueFeeUsdt);

  const step = draft.step;
  const canContinue =
    step === "product"
      ? !!product && !ownedIds.has(product.id)
      : step === "terms"
        ? draft.acceptedTerms
        : step === "holder"
          ? holderNameError(draft.holderName) === null
          : !amountIssue && !issueFeeShort && !isQuoting && !!quote;

  const goBack = () => {
    const idx = ISSUE_STEPS.indexOf(step);
    if (idx <= 0) {
      router.push("/card");
      return;
    }
    patch({ step: ISSUE_STEPS[idx - 1] });
  };

  const goNext = async () => {
    if (!canContinue) return;
    const idx = ISSUE_STEPS.indexOf(step);
    if (idx < ISSUE_STEPS.length - 1) {
      patch({ step: ISSUE_STEPS[idx + 1] });
      return;
    }
    await otp.request();
  };

  const handleConfirm = async (code: string) => {
    if (!product) return;
    otp.setError(null);
    try {
      const card = await issue.mutateAsync({
        productId: product.id,
        holderName: draft.holderName.trim(),
        initialTopUpUsd: hasTopUp ? debouncedTopUp : undefined,
        otp: code,
      });
      clearSessionDraft(ISSUE_DRAFT_KEY);
      void invalidateUserBalances(queryClient, userUuid);
      otp.close();
      toast.success(`کارت ${product.name} شما صادر شد.`);
      router.replace(`/card?card=${card.uuid}&issued=1`);
    } catch (err) {
      otp.setError(extractApiErrorMessage(err, "صدور کارت ناموفق بود."));
    }
  };

  if (isUserLoading || cardsQ.isLoading) return <CardHomeSkeleton />;

  const copy = STEP_COPY[step];
  const ctaLabel =
    step === "charge"
      ? hasTopUp
        ? "صدور و شارژ کارت"
        : "صدور کارت"
      : step === "product" && product
        ? `ادامه با ${product.name}`
        : "ادامه";

  return (
    <div className="flex w-full justify-center pb-28 md:pb-8">
      <CryptoFlowShell
        title={copy.title}
        description={copy.description}
        stepNumber={stepNumber(step)}
        totalSteps={TOTAL_STEPS}
        progressPercent={getStepProgressPercent(step)}
        backLabel={step === "product" ? "کارت‌های من" : "بازگشت"}
        onBack={goBack}
        analyticsId="card-issue"
      >
        <div
          key={step}
          className="animate-in duration-300 fade-in slide-in-from-left-2"
        >
          {step === "product" &&
            (allOwned ? (
              <p className="rounded-2xl bg-primary-foreground p-6 text-center text-sm leading-7 text-muted-foreground">
                شما همه‌ی انواع کارت را صادر کرده‌اید.
              </p>
            ) : (
              <>
                {ownedNotice && (
                  <p
                    role="status"
                    className="mb-3 rounded-xl bg-amber-500/10 p-3 text-xs leading-5 text-foreground"
                  >
                    این نوع کارت را قبلاً صادر کرده‌اید؛ کارت دیگری انتخاب کنید.
                  </p>
                )}
                <ProductPicker
                  products={products}
                  isLoading={productsQ.isLoading}
                  ownedIds={ownedIds}
                  selectedId={draft.productId}
                  onSelect={(productId) =>
                    patch({
                      productId,
                      // A different product means different fees: re-confirm terms.
                      acceptedTerms:
                        productId === draft.productId
                          ? draft.acceptedTerms
                          : false,
                    })
                  }
                />
              </>
            ))}
          {step === "terms" && (
            <TermsStep
              product={product}
              accepted={draft.acceptedTerms}
              onAcceptedChange={(acceptedTerms) => patch({ acceptedTerms })}
            />
          )}
          {step === "holder" && (
            <HolderStep
              product={product}
              value={draft.holderName}
              onChange={(holderName) => patch({ holderName })}
            />
          )}
          {step === "charge" && (
            <ChargeStep
              value={topUp}
              onChange={(initialTopUpUsd) => patch({ initialTopUpUsd })}
              fees={product}
              quote={hasTopUp ? quote?.topUp : null}
              isQuoting={isQuoting}
              availableUsdt={funding.availableUsdt}
              issue={amountIssue}
            />
          )}
        </div>

        {step === "charge" && quote && (
          <div className="mt-4 flex items-center justify-between rounded-2xl bg-orange-500/10 p-4">
            <span className="text-xs font-medium text-foreground">
              مجموع کسر از کیف پول
            </span>
            <span dir="ltr" className="text-base font-black text-foreground">
              {isQuoting ? "…" : `${formatUsdt(quote.totalUsdt)} USDT`}
            </span>
          </div>
        )}
        {step === "charge" && issueFeeShort && product && (
          <p role="alert" className="mt-2 text-xs font-medium text-destructive">
            برای صدور این کارت دست‌کم {formatUsdt(product.issueFeeUsdt)} تتر در
            کیف پول لازم است.
          </p>
        )}

        <div className="fixed inset-x-0 bottom-0 z-20 border-t border-border/60 bg-background/95 p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] backdrop-blur md:static md:mt-6 md:border-0 md:bg-transparent md:p-0 md:backdrop-blur-none">
          <Button
            size="lg"
            className="h-12 w-full"
            disabled={!canContinue || otp.isSending || offline.isOffline}
            onClick={() => void goNext()}
            id={`card-issue-cta-${step}`}
            data-attr={`card-issue-cta-${step}`}
          >
            {otp.isSending ? <Spinner className="size-4" /> : ctaLabel}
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
      </CryptoFlowShell>

      <ActionOtpSheet
        open={otp.open}
        onOpenChange={(o) => !o && otp.close()}
        title="تأیید صدور کارت"
        confirmLabel="تأیید و صدور"
        phoneNumber={phoneNumber}
        expiresAt={otp.expiresAt}
        onConfirm={(code) => void handleConfirm(code)}
        onResend={() => void otp.request()}
        isSubmitting={issue.isPending}
        error={otp.error}
        idPrefix="card-issue"
      >
        {quote && product && (
          <dl className="flex flex-col gap-2 rounded-2xl bg-primary-foreground p-4 text-xs">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">نوع کارت</dt>
              <dd dir="ltr" className="font-bold text-foreground">
                {product.name}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">نام روی کارت</dt>
              <dd dir="ltr" className="font-mono font-bold text-foreground">
                {draft.holderName}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">هزینه‌ی صدور</dt>
              <dd dir="ltr" className="font-medium text-foreground">
                {formatUsdt(quote.issueFeeUsdt)} USDT
              </dd>
            </div>
            {quote.topUp && (
              <>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">شارژ اولیه</dt>
                  <dd dir="ltr" className="font-medium text-foreground">
                    ${formatUsd(quote.topUp.amountUsd)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">کارمزد شارژ</dt>
                  <dd dir="ltr" className="font-medium text-foreground">
                    {formatUsdt(quote.topUp.feeUsdt)} USDT
                  </dd>
                </div>
              </>
            )}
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
