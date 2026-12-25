"use client";

import React from "react";
import type { CardProduct, CardTopUpQuote } from "@narbit/data/card";
import {
  UsdAmountField,
  type AmountIssue,
} from "../../_components/usd-amount-field";

interface ChargeStepProps {
  value: string;
  onChange: (value: string) => void;
  fees: CardProduct | undefined;
  quote: CardTopUpQuote | null | undefined;
  isQuoting: boolean;
  availableUsdt: string;
  issue: AmountIssue;
}

export function ChargeStep(props: ChargeStepProps) {
  return (
    <div className="flex flex-col gap-4">
      <UsdAmountField
        {...props}
        label="شارژ اولیه (اختیاری)"
        extraUsdt={props.fees?.issueFeeUsdt ?? "0"}
      />
      <p className="text-[11px] leading-5 text-muted-foreground">
        اگر الان شارژ نکنید، کارت با موجودی صفر صادر می‌شود و هر زمان می‌توانید
        از صفحه‌ی کارت شارژش کنید.
      </p>
    </div>
  );
}
