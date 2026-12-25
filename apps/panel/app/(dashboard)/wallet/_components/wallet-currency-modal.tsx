"use client";

import React from "react";
import { CircleDollarSign } from "lucide-react";
import { TomanIcon, cn } from "@narbit/uikit";
import { DrawerOrModal } from "@/components/drawer-or-modal";

interface WalletCurrencyModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedCurrency: "TMN" | "USDT";
  onSelectCurrency: (currency: "TMN" | "USDT") => void;
}

export function WalletCurrencyModal({
  open,
  onOpenChange,
  selectedCurrency,
  onSelectCurrency,
}: WalletCurrencyModalProps) {
  function handleSelect(currency: "TMN" | "USDT") {
    onSelectCurrency(currency);
    onOpenChange(false);
  }

  return (
    <DrawerOrModal
      open={open}
      onOpenChange={onOpenChange}
      title="انتخاب واحد ارز"
    >
      <div className="grid grid-cols-2 gap-3 py-2">
        {/* تومان — right side in RTL (first DOM child) */}
        <button
          type="button"
          onClick={() => handleSelect("TMN")}
          data-attr="wallet-currency-modal-btn-select-toman"
          id="wallet-currency-modal-btn-select-toman"
          className={cn(
            "flex flex-col items-center gap-2 rounded-xl bg-primary-foreground p-5 transition-colors hover:bg-muted",
            selectedCurrency === "TMN"
              ? "border border-orange-500 text-orange-500"
              : "text-muted-foreground"
          )}
        >
          <TomanIcon className="size-8 text-orange-500" />
          <span className="text-sm font-medium">تومان</span>
        </button>

        {/* تتر — left side in RTL (second DOM child) */}
        <button
          type="button"
          onClick={() => handleSelect("USDT")}
          data-attr="wallet-currency-modal-btn-select-tether"
          id="wallet-currency-modal-btn-select-tether"
          className={cn(
            "flex flex-col items-center gap-2 rounded-xl bg-primary-foreground p-5 transition-colors hover:bg-muted",
            selectedCurrency === "USDT"
              ? "border border-orange-500 text-orange-500"
              : "text-muted-foreground"
          )}
        >
          <CircleDollarSign className="size-8 text-orange-500" />
          <span className="text-sm font-medium">تتر</span>
        </button>
      </div>
    </DrawerOrModal>
  );
}
