"use client";

import React, { useState } from "react";
import { Button, Separator } from "@narbit/uikit";
import { Info } from "lucide-react";
import { type Irt, formatIrt, subIrt, maxIrt, isZeroIrt } from "@narbit/utils";
import { calcServiceFee, type WithdrawFeeConfig } from "../_data/types";
import { DrawerOrModal } from "@/components/drawer-or-modal";
import StatefulText from "@/components/stateful-text/StatefulText";

function formatTomanLabel(value: Irt | string): string {
  return `${formatIrt(value)} تومان`;
}

interface SummarySectionProps {
  amountToman: Irt | null;
  dailyLimitToman: Irt | null;
  feeConfig: WithdrawFeeConfig;
}

export function SummarySection({
  amountToman,
  dailyLimitToman,
  feeConfig,
}: SummarySectionProps) {
  const hasAmount = amountToman !== null && !isZeroIrt(amountToman);
  const fee = hasAmount ? calcServiceFee(amountToman, feeConfig) : ("0" as Irt);
  const finalAmount = hasAmount
    ? maxIrt("0", subIrt(amountToman, fee))
    : ("0" as Irt);

  const [isDailyLimitModalOpen, setIsDailyLimitModalOpen] = useState(false);

  const closeDailyLimitModal = () => {
    setIsDailyLimitModalOpen(false);
  };

  return (
    <>
      <div className="flex flex-col gap-2 rounded-xl" dir="rtl">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-muted-foreground">کارمزد</span>
          <span className="text-muted-foreground">{formatTomanLabel(fee)}</span>
        </div>

        <Separator />

        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-foreground">مبلغ نهایی</span>
          <span className="font-bold text-foreground">
            {formatTomanLabel(finalAmount)}
          </span>
        </div>

        <Separator />

        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-1 text-muted-foreground">
            {/* TODO: open modal */}
            <span className="font-medium">سقف مجاز امروز</span>
            <Button
              variant={"ghost"}
              className="h-4! w-4! p-0! hover:bg-transparent"
              onClick={() => {
                setIsDailyLimitModalOpen(true);
              }}
              data-attr="withdraw-fiat-summary-daily-limit-btn-open-daily-limit-info"
              id="withdraw-fiat-summary-daily-limit-btn-open-daily-limit-info"
            >
              <Info className="size-4" />
            </Button>
          </div>
          <span className="text-muted-foreground">
            {dailyLimitToman === null
              ? "نامحدود"
              : formatTomanLabel(dailyLimitToman)}
          </span>
        </div>
      </div>

      <DailyLimitModal
        isOpen={isDailyLimitModalOpen}
        onClose={closeDailyLimitModal}
        dailyLimitToman={dailyLimitToman}
      />
    </>
  );
}

const DailyLimitModal = ({
  isOpen,
  onClose,
  dailyLimitToman,
}: {
  isOpen: boolean;
  onClose: () => void;
  dailyLimitToman: Irt | null;
}) => {
  return (
    <DrawerOrModal
      open={isOpen}
      onOpenChange={onClose}
      showCloseButton={false}
      dialogContentClassName="max-w-[400px]"
    >
      <div className="flex w-full flex-col items-center">
        <Info className="h-10 w-10 stroke-1 text-muted-foreground" />
        <div className="mt-4 flex items-center gap-x-1">
          {dailyLimitToman === null ? (
            <div className="text-xl font-bold text-primary">نامحدود</div>
          ) : (
            <>
              <StatefulText className="text-xl font-bold text-primary">
                {dailyLimitToman}
              </StatefulText>
              <div className="text-xl font-bold text-primary">تومان</div>
            </>
          )}
        </div>

        <p className="mt-1 max-w-[170px] text-center text-xs font-medium text-muted-foreground">
          سقف برداشت روزانه شما متناسب با سطح احراز هویت شما است.
        </p>

        <Button
          variant={"outline"}
          className="mt-8 w-full"
          id="withdraw-fiat-summary-daily-limit-modal-btn-dismiss-daily-limit-info"
          data-attr="withdraw-fiat-summary-daily-limit-modal-btn-dismiss-daily-limit-info"
          onClick={onClose}
        >
          متوجه شدم
        </Button>
      </div>
    </DrawerOrModal>
  );
};
