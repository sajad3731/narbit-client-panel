"use client";

import React from "react";
import { Drawer, DrawerContent, DrawerTitle } from "@narbit/uikit";
import PriceSection, { PriceSectionTitle } from "./PriceSection";

interface PriceChartsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currency: string;
  quoteCurrency: string;
  /** The card's live quote price for the selected side. */
  livePrice: string | undefined;
  isLivePriceLoading: boolean;
}

export function PriceChartsModal({
  open,
  onOpenChange,
  currency,
  quoteCurrency,
  livePrice,
  isLivePriceLoading,
}: PriceChartsModalProps) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="max-h-dvh border-none">
        <div className="flex flex-col gap-6 overflow-y-auto px-4 pt-4 pb-6">
          <div className="flex items-center gap-2" dir="rtl">
            <DrawerTitle asChild>
              <div>
                <PriceSectionTitle currency={currency} />
              </div>
            </DrawerTitle>
          </div>
          <PriceSection
            currency={currency}
            quoteCurrency={quoteCurrency}
            livePrice={livePrice}
            isLivePriceLoading={isLivePriceLoading}
            layout="mobile"
          />
        </div>
      </DrawerContent>
    </Drawer>
  );
}
