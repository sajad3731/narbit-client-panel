"use client";

import React, { useCallback, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { Button, cn, Spinner } from "@narbit/uikit";
import {
  type BankAccountItemOutputDTOV1,
  KYCLevelType,
  TransferMethodType,
} from "@narbit/data";
import { type Irt, isZeroIrt } from "@narbit/utils";
import { useProfileUser } from "@/components/profile";
import { invalidateFiatDepositHistory } from "@/lib/api";
import { useBackStack } from "@/lib/back-stack";
import { KycRequiredSheet } from "@/components/kyc-required-sheet";
import { useResetOnActivityHide } from "@/hooks/use-reset-on-activity-hide";
import { DepositHeader } from "./deposit-header";
import { DepositStepProgress } from "./deposit-step-progress";
import { SelectSourceStep } from "./select-source-step";
import { DestinationInfoStep } from "./destination-info-step";
import { ReceiptUploadStep } from "./receipt-upload-step";
import { DepositGuideSheet } from "./deposit-guide-sheet";
import {
  EMPTY_DRAFT,
  type DepositDraft,
  type DestinationAccount,
  type DestinationVariant,
  type ReceiptUploadState,
} from "../_data/types";
import {
  getStepHeader,
  getTotalSteps,
  type ActiveDepositStep,
} from "../_data/flow-config";
import type { DepositFlowKind } from "../_data/platform-account";
import { submitFiatDeposit } from "../_data/submit-deposit";
import { extractApiErrorMessage } from "@/lib/api/error-message";
import { useOfflineGate } from "@/components/offline-gate";
import { ALERT_ANCHOR } from "@/lib/announcements/anchor-keys";

interface DepositFlowPageProps {
  flowKind: DepositFlowKind;
  transferMethodTypes: TransferMethodType[];
  destinationVariant: DestinationVariant;
}

export function DepositFlowPage({
  flowKind,
  transferMethodTypes,
  destinationVariant,
}: DepositFlowPageProps) {
  const offline = useOfflineGate();
  const router = useRouter();
  const { goBack } = useBackStack();
  const queryClient = useQueryClient();
  const { userUuid, kycLevel, isLoading: isLoadingProfile } = useProfileUser();

  const requiresKyc = !isLoadingProfile && kycLevel === KYCLevelType.BASIC;

  const [step, setStep] = useState<ActiveDepositStep>("select");
  const [draft, setDraft] = useState<DepositDraft>(EMPTY_DRAFT);
  const [guideOpen, setGuideOpen] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const resetVisitState = useCallback(() => {
    setStep("select");
    setDraft(EMPTY_DRAFT);
    setGuideOpen(false);
    setSubmitError(null);
    setIsSubmitting(false);
  }, []);
  useResetOnActivityHide(resetVisitState);

  const isAutoFlow = useMemo(() => {
    if (!draft.destination) return flowKind === "card-to-card";
    return draft.destination.transferMethodType !== TransferMethodType.MANUAL;
  }, [draft.destination, flowKind]);

  const totalSteps = getTotalSteps(flowKind, isAutoFlow);
  const stepHeader = getStepHeader(flowKind, step, isAutoFlow);

  const handleBack = useCallback(() => {
    if (step === "receipt") {
      setStep("info");
      return;
    }
    if (step === "info") {
      setStep("select");
      return;
    }
    void goBack("/wallet");
  }, [goBack, step]);

  const handleSelectAccount = useCallback(
    (account: BankAccountItemOutputDTOV1) => {
      setDraft((prev) => ({ ...prev, sourceAccount: account }));
      setStep("info");
    },
    []
  );

  const handleDestinationLoaded = useCallback(
    (destination: DestinationAccount) => {
      setDraft((prev) => ({ ...prev, destination }));
    },
    []
  );

  const handleAmountChange = useCallback((amount: Irt | null) => {
    setDraft((prev) => ({ ...prev, amountToman: amount }));
  }, []);

  const handleTrackingChange = useCallback((trackingCode: string) => {
    setDraft((prev) => ({ ...prev, trackingCode }));
  }, []);

  const handleReceiptChange = useCallback((receipt: ReceiptUploadState) => {
    setDraft((prev) => ({ ...prev, receipt }));
  }, []);

  const handleSubmit = useCallback(async () => {
    if (
      !draft.sourceAccount ||
      !draft.destination ||
      draft.amountToman === null ||
      isZeroIrt(draft.amountToman) ||
      draft.receipt.kind !== "preview"
    ) {
      return;
    }
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const res = await submitFiatDeposit({
        userUuid,
        sourceAccount: draft.sourceAccount,
        platformBankAccountConfigUuid:
          draft.destination.platform_bank_account_config_uuid,
        receiptFileUuid: draft.receipt.fileUuid,
        amountToman: draft.amountToman,
        trackingCode: draft.trackingCode,
      });
      // A manual deposit is created pending admin approval, so no balance
      // moves here — only the deposit list gains a row. Deliberately not
      // invalidating the ledger: it would refetch every wallet query to
      // re-read numbers that did not change.
      void invalidateFiatDepositHistory(queryClient, userUuid);
      router.push(`/deposit/fiat/${res.trackingId}`);
    } catch (_error) {
      setSubmitError(
        extractApiErrorMessage(
          _error,
          "ثبت واریز با خطا مواجه شد. لطفاً دوباره تلاش کنید."
        )
      );
    } finally {
      setIsSubmitting(false);
    }
  }, [draft, userUuid, queryClient, router]);

  const handleAutoFlowConfirm = useCallback(() => {
    router.push(`/deposit/fiat/awaiting?flow=${flowKind}`);
  }, [router, flowKind]);

  const isReceiptValid = useMemo(() => {
    return (
      draft.sourceAccount !== null &&
      draft.destination !== null &&
      draft.amountToman !== null &&
      draft.trackingCode !== null &&
      !isZeroIrt(draft.amountToman) &&
      draft.receipt.kind === "preview"
    );
  }, [draft]);

  const ctaDisabled = (() => {
    // Offline blocks any step that posts — with networkMode 'online' the
    // mutation would pause silently and the spinner would never resolve.
    if (offline.isOffline) return true;
    if (step === "info") return draft.destination === null;
    if (step === "receipt") return !isReceiptValid || isSubmitting;
    return false;
  })();

  const ctaLabel = (() => {
    if (step === "info") return "واریز کردم";
    if (step === "receipt") return "ثبت فیش واریزی";
    return "";
  })();

  const handleCta = useCallback(() => {
    if (step === "info") {
      if (isAutoFlow) {
        handleAutoFlowConfirm();
        return;
      }
      setStep("receipt");
      return;
    }
    if (step === "receipt") {
      void handleSubmit();
    }
  }, [step, isAutoFlow, handleSubmit, handleAutoFlowConfirm]);

  return (
    <div
      data-alert-anchor={ALERT_ANCHOR.DEPOSIT_FORM}
      className={cn(
        "mx-auto w-full",
        step === "select" ? "max-w-[686px]" : "max-w-[404px]"
      )}
    >
      <DepositHeader onBack={handleBack} onHelp={() => setGuideOpen(true)} />

      <div className="flex flex-col overflow-hidden rounded-3xl bg-background px-4 md:p-6 md:shadow-card-md">
        <div className="flex min-h-[calc(100dvh-60px)] flex-col gap-5 md:min-h-auto">
          <DepositStepProgress
            title={stepHeader.title}
            description={stepHeader.description}
            step={stepHeader.step}
            totalSteps={totalSteps}
          />

          {step === "select" ? (
            <SelectSourceStep
              selectedAccountUuid={
                draft.sourceAccount?.bank_account_uuid ?? null
              }
              onSelect={handleSelectAccount}
            />
          ) : null}

          {step === "info" ? (
            <DestinationInfoStep
              destination={draft.destination}
              transferMethodTypes={transferMethodTypes}
              variant={destinationVariant}
              onLoaded={handleDestinationLoaded}
            />
          ) : null}

          {step === "receipt" ? (
            <ReceiptUploadStep
              userUuid={userUuid}
              amountToman={draft.amountToman}
              trackingCode={draft.trackingCode}
              receipt={draft.receipt}
              errorMessage={submitError}
              onAmountChange={handleAmountChange}
              onTrackingCodeChange={handleTrackingChange}
              onReceiptChange={handleReceiptChange}
              onErrorMessageChange={setSubmitError}
            />
          ) : null}
        </div>

        {step !== "select" ? (
          <div className="fixed bottom-0 left-0 mt-4 w-full bg-background p-4 md:static md:p-0">
            <Button
              size="lg"
              className="h-11 w-full"
              onClick={handleCta}
              disabled={ctaDisabled}
              data-attr="deposit-fiat-cta-btn-go-to-next-step"
              id="deposit-fiat-cta-btn-go-to-next-step"
            >
              {isSubmitting ? <Spinner className="size-4" /> : ctaLabel}
            </Button>
            {offline.notice}
          </div>
        ) : null}
      </div>

      <DepositGuideSheet
        open={guideOpen}
        onOpenChange={setGuideOpen}
        flowKind={flowKind}
      />

      <KycRequiredSheet open={requiresKyc} />
    </div>
  );
}
