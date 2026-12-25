"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import { Button } from "@narbit/uikit";
import { History } from "lucide-react";
import { CryptoFeesLink, CryptoFlowShell } from "../../../_shared/crypto-flow";
import {
  getStepHeader,
  getStepProgressPercent,
  TOTAL_STEPS,
} from "../_data/flow-config";
import { messages, t } from "../_data/messages";
import {
  CryptoWithdrawProvider,
  useCryptoWithdraw,
} from "./crypto-withdraw-provider";
import CurrencyStep from "./CurrencyStep";
import NetworkStep from "./NetworkStep";
import LowBalance from "./LowBalance";
import { WithdrawDetail } from "./lazy-steps";
import CryptoWithdrawKeyPoints from "./CryptoWithdrawKeyPoints";
import { WithdrawFlowSkeleton } from "./WithdrawFlowSkeleton";
import { expectedWithdrawStep } from "../_data/withdraw-options";
import Link from "next/link";
import { historyHref } from "@/app/(dashboard)/history/_lib/search-params";
import { ALERT_ANCHOR } from "@/lib/announcements/anchor-keys";

const WithdrawalLimit = dynamic(() => import("./WithdrawalLimit"), {
  ssr: false,
});

const KycNeededModal = dynamic(() => import("./KycNeededModal"), {
  ssr: false,
});

const TipsModal = dynamic(() => import("./TipsModal"), {
  ssr: false,
});

interface CryptoWithdrawFlowPageProps {
  initialCurrency?: string | null;
  initialChain?: string | null;
  initialStep?: string | null;
}

function CryptoWithdrawFlowShell({
  initialCurrency,
  initialStep,
}: Pick<CryptoWithdrawFlowPageProps, "initialCurrency" | "initialStep">) {
  const { state, actions, meta, ui } = useCryptoWithdraw();
  const activeStep = getStepHeader(state.step);
  const [isTipsModalOpen, setIsTipsModalOpen] = useState(false);

  return (
    <>
      <div className="w-full" data-alert-anchor={ALERT_ANCHOR.WITHDRAW_FORM}>
        <div className="mx-auto flex w-full max-w-[1072px] items-start gap-x-6 lg:px-4">
          {meta.isInitializing ? (
            <WithdrawFlowSkeleton
              step={expectedWithdrawStep(initialCurrency, initialStep)}
            />
          ) : (
            <CryptoFlowShell
              title={t(activeStep.titleKey)}
              description={t(activeStep.descriptionKey)}
              stepNumber={activeStep.step}
              totalSteps={TOTAL_STEPS}
              progressPercent={getStepProgressPercent(state.step)}
              backLabel={messages.back}
              onBack={actions.goBack}
              backButtonClassName="p-0! h-6! hover:bg-transparent"
              analyticsId="withdraw-crypto"
              headerAction={
                <CryptoFeesLink flow="withdraw" variant="compact" />
              }
              cardClassName="w-full min-h-[40vh] lg:rounded-3xl lg:p-6 bg-background mt-4"
            >
              {state.step === "currency" && <CurrencyStep />}
              {state.step === "network" && <NetworkStep />}
              {state.step === "withdraw_detail" && <WithdrawDetail />}
              {state.step === "zero" && meta.isLowBalance && <LowBalance />}
            </CryptoFlowShell>
          )}

          <div className="mt-6 hidden flex-1 flex-col items-end gap-y-4 lg:flex">
            <Link href={historyHref("withdraw", "crypto")}>
              <Button variant={"secondary"} size={"sm"} className="h-8!">
                <History className="h-4 w-4" />
                تاریخچه
              </Button>
            </Link>
            <CryptoFeesLink flow="withdraw" variant="card" />
            <CryptoWithdrawKeyPoints />
          </div>
        </div>
      </div>

      {ui.isWithdrawLimitOpen && (
        <WithdrawalLimit
          isOpen={ui.isWithdrawLimitOpen}
          onClose={actions.dismissWithdrawLimit}
        />
      )}

      {ui.isKycModalOpen && (
        <KycNeededModal
          isOpen={ui.isKycModalOpen}
          onClose={actions.dismissKycModal}
        />
      )}

      {isTipsModalOpen && (
        <TipsModal
          isOpen={isTipsModalOpen}
          onClose={() => setIsTipsModalOpen(false)}
        />
      )}
    </>
  );
}

export function CryptoWithdrawFlowPage({
  initialCurrency,
  initialChain,
  initialStep,
}: CryptoWithdrawFlowPageProps) {
  return (
    <CryptoWithdrawProvider
      initialCurrency={initialCurrency}
      initialChain={initialChain}
      initialStep={initialStep}
    >
      <CryptoWithdrawFlowShell
        initialCurrency={initialCurrency}
        initialStep={initialStep}
      />
    </CryptoWithdrawProvider>
  );
}
