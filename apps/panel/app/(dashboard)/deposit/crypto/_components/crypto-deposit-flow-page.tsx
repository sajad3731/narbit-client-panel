"use client";

import React from "react";
import { CryptoFeesLink, CryptoFlowShell } from "../../../_shared/crypto-flow";
import {
  getStepHeader,
  getStepProgressPercent,
  TOTAL_STEPS,
} from "../_data/flow-config";
import { messages, t } from "../_data/messages";
import {
  CryptoDepositProvider,
  useCryptoDeposit,
} from "./crypto-deposit-provider";
import CurrencyStep from "./CurrencyStep";
import NetworkStep from "./NetworkStep";
import { WalletAddressStep } from "./lazy-steps";
import CryptoDepositKeyPoints from "@/app/(dashboard)/withdraw/crypto/_components/CryptoDepositKeyPoints";
import Link from "next/link";
import { Button } from "@narbit/uikit";
import { History } from "lucide-react";
import { historyHref } from "@/app/(dashboard)/history/_lib/search-params";
import { ALERT_ANCHOR } from "@/lib/announcements/anchor-keys";

interface CryptoDepositFlowPageProps {
  initialCurrency?: string | null;
  initialChain?: string | null;
  initialStep?: string | null;
}

function CryptoDepositFlowShell() {
  const { state, actions } = useCryptoDeposit();
  const activeStep = getStepHeader(state.step);

  return (
    <div className="w-full" data-alert-anchor={ALERT_ANCHOR.DEPOSIT_FORM}>
      <div className="mx-auto flex w-full max-w-[1072px] items-start gap-x-6 lg:px-4">
        <CryptoFlowShell
          title={t(activeStep.titleKey)}
          description={t(activeStep.descriptionKey)}
          stepNumber={activeStep.step}
          totalSteps={TOTAL_STEPS}
          progressPercent={getStepProgressPercent(state.step)}
          backLabel={messages.back}
          onBack={actions.goBack}
          backButtonClassName="p-0! h-6! hover:bg-transparent"
          analyticsId="deposit-crypto"
          headerAction={<CryptoFeesLink flow="deposit" variant="compact" />}
        >
          {state.step === "currency" && <CurrencyStep />}
          {state.step === "network" && <NetworkStep />}
          {state.step === "wallet_address" && <WalletAddressStep />}
        </CryptoFlowShell>

        <div className="mt-6 hidden flex-1 flex-col items-end gap-y-4 lg:flex">
          <Link
            href={historyHref("deposit", "crypto")}
            data-attr="deposit-crypto-history-link-go-to-history"
            id="deposit-crypto-history-link-go-to-history"
          >
            <Button variant={"secondary"} size={"sm"} className="h-8!">
              <History className="h-4 w-4" />
              تاریخچه
            </Button>
          </Link>
          <CryptoFeesLink flow="deposit" variant="card" />
          <CryptoDepositKeyPoints />
        </div>
      </div>
    </div>
  );
}

export function CryptoDepositFlowPage({
  initialCurrency,
  initialChain,
  initialStep,
}: CryptoDepositFlowPageProps) {
  return (
    <CryptoDepositProvider
      initialCurrency={initialCurrency}
      initialChain={initialChain}
      initialStep={initialStep}
    >
      <CryptoDepositFlowShell />
    </CryptoDepositProvider>
  );
}
