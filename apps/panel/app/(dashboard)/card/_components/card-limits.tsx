"use client";

import React from "react";
import { Progress } from "@narbit/uikit";
import { decimalize } from "@narbit/utils";
import type { VirtualCardLimits } from "@narbit/data/card";
import { formatUsd } from "../_lib/format";

function LimitRow({
  label,
  spent,
  limit,
}: {
  label: string;
  spent: string;
  limit: string;
}) {
  const limitD = decimalize(limit);
  const pct = limitD.isZero()
    ? 0
    : Math.min(100, decimalize(spent).div(limitD).mul(100).toNumber());
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-foreground">{label}</span>
        <span className="text-muted-foreground" dir="ltr">
          ${formatUsd(spent)} / ${formatUsd(limit)}
        </span>
      </div>
      <Progress
        value={pct}
        className="h-1.5"
        aria-label={`${label}: ${Math.round(pct)}٪ مصرف شده`}
      />
    </div>
  );
}

export function CardLimits({ limits }: { limits: VirtualCardLimits }) {
  return (
    <div className="flex flex-col gap-4">
      <LimitRow
        label="سقف روزانه"
        spent={limits.dailySpentUsd}
        limit={limits.dailyUsd}
      />
      <LimitRow
        label="سقف ماهانه"
        spent={limits.monthlySpentUsd}
        limit={limits.monthlyUsd}
      />
      <p className="text-[11px] leading-5 text-muted-foreground">
        سقف هر تراکنش:{" "}
        <span dir="ltr">${formatUsd(limits.perTransactionUsd)}</span>
      </p>
    </div>
  );
}
