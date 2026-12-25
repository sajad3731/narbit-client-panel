"use client";

import React from "react";
import { Button } from "@narbit/uikit";
import { ChevronRight, CircleHelp } from "lucide-react";

interface WithdrawHeaderProps {
  onBack: () => void;
  onHelp?: () => void;
  showHelp?: boolean;
  showBack?: boolean;
}

export function WithdrawHeader({
  onBack,
  onHelp,
  showHelp = true,
  showBack = true,
}: WithdrawHeaderProps) {
  return (
    <div
      className="flex items-center justify-between gap-2 px-4 py-3 md:px-0"
      dir="rtl"
    >
      {showBack ? (
        <Button
          variant="ghost"
          size="sm"
          className="gap-1 text-muted-foreground"
          onClick={onBack}
          data-attr="withdraw-fiat-header-back-btn-go-to-previous-step"
          id="withdraw-fiat-header-back-btn-go-to-previous-step"
        >
          <ChevronRight className="size-4 stroke-1" />
          بازگشت
        </Button>
      ) : (
        <span aria-hidden />
      )}

      {showHelp ? (
        <Button
          variant="ghost"
          size="icon"
          aria-label="راهنما"
          className="size-6 text-muted-foreground"
          onClick={onHelp}
          disabled={!onHelp}
          data-attr="withdraw-fiat-header-help-btn-open-guide"
          id="withdraw-fiat-header-help-btn-open-guide"
        >
          <CircleHelp size={40} />
        </Button>
      ) : (
        <span className="size-9" aria-hidden />
      )}
    </div>
  );
}
