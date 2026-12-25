import React from "react";
import type { Metadata } from "next";
import { readWizardParams } from "../../_shared/crypto-flow/url-state";
import { CryptoWithdrawFlowPage } from "./_components/crypto-withdraw-flow-page";
import { messages } from "./_data/messages";

export const metadata: Metadata = {
  title: messages.meta.title,
  description: messages.meta.description,
};

interface PageProps {
  searchParams: Promise<{
    currency?: string;
    chain?: string;
    /** Legacy alias for `chain`. */
    network?: string;
    step?: string;
  }>;
}

export default async function Page({ searchParams }: PageProps) {
  const { currency, chain, step } = readWizardParams(await searchParams);

  return (
    <CryptoWithdrawFlowPage
      initialCurrency={currency}
      initialChain={chain}
      initialStep={step}
    />
  );
}
