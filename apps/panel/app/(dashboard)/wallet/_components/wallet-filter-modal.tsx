"use client";

import React from "react";
import { Button, Checkbox, Label, cn } from "@narbit/uikit";
import { DrawerOrModal } from "@/components/drawer-or-modal";

export type WalletSortOption = "default" | "most_assets" | "change";

const SORT_OPTIONS: { value: WalletSortOption; label: string }[] = [
  { value: "default", label: "پیش‌فرض" },
  { value: "most_assets", label: "بیشترین دارایی" },
  { value: "change", label: "تغییرات" },
];

interface WalletFilterModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  sortOption: WalletSortOption;
  onSortChange: (option: WalletSortOption) => void;
  hideSmall: boolean;
  onHideSmallChange: (value: boolean) => void;
}

export function WalletFilterModal({
  open,
  onOpenChange,
  sortOption,
  onSortChange,
  hideSmall,
  onHideSmallChange,
}: WalletFilterModalProps) {
  return (
    <DrawerOrModal
      open={open}
      onOpenChange={onOpenChange}
      title="تنظیمات دارایی‌ها"
      dialogContentClassName="max-w-sm"
    >
      <div className="space-y-6 pb-2">
        {/* Sort section */}
        <div className="space-y-3">
          <p className="text-sm font-semibold text-foreground">مرتب‌سازی</p>
          <div className="flex flex-wrap gap-2">
            {SORT_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => onSortChange(opt.value)}
                data-attr={`wallet-filter-modal-sort-chip-sort-by-${opt.value}`}
                id={`wallet-filter-modal-sort-chip-sort-by-${opt.value}`}
                className={cn(
                  "rounded-lg border px-4 py-1.5 text-sm font-medium transition-colors",
                  sortOption === opt.value
                    ? "border-orange-500 text-orange-500"
                    : "border-border bg-background text-foreground hover:bg-muted"
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Hide small balances */}
        <div className="flex items-center gap-3">
          <Checkbox
            id="wallet-filter-modal-hide-small-checkbox-hide-small-balances"
            data-attr="wallet-filter-modal-hide-small-checkbox-hide-small-balances"
            checked={hideSmall}
            onCheckedChange={(checked) => onHideSmallChange(checked === true)}
          />
          <Label
            htmlFor="wallet-filter-modal-hide-small-checkbox-hide-small-balances"
            className="cursor-pointer text-sm text-foreground"
          >
            پنهان کردن مقادیر اندک
          </Label>
        </div>

        {/* Confirm */}
        <Button
          className="w-full"
          onClick={() => onOpenChange(false)}
          data-attr="wallet-filter-modal-confirm-btn-apply-filters"
          id="wallet-filter-modal-confirm-btn-apply-filters"
        >
          تایید
        </Button>
      </div>
    </DrawerOrModal>
  );
}
