"use client";

import React from "react";
import { Landmark, Trash2, Check, Clock, Pin } from "lucide-react";
import { Badge, Button, Spinner, cn } from "@narbit/uikit";
import {
  type BankAccountItemOutputDTOV1,
  type BankAccountOutputDTOV1,
  ActivationStatusType as BankStatus,
} from "@narbit/data";
import { digitsOnly } from "@narbit/utils";

type ActivationStatus = BankAccountOutputDTOV1["status_type"];

interface BankAccountCardProps {
  account: BankAccountItemOutputDTOV1;
  onDelete?: (bankAccountUuid: string) => void;
  isDeleting?: boolean;
}

function formatCardNumber(cardNumber: string | null | undefined): string {
  if (!cardNumber) return "";
  const digits = digitsOnly(String(cardNumber));
  return digits.replace(/(.{4})/g, "$1 ").trim();
}

function formatSheba(sheba: string | null | undefined): string {
  if (!sheba) return "";
  const value = String(sheba).replace(/^IR/i, "");
  return `IR ${value}`;
}

function getStatusInfo(status: ActivationStatus): {
  label: string;
  tone: "success" | "warning" | "danger";
  Icon: typeof Check;
} {
  switch (status) {
    case BankStatus.ACTIVE:
      return { label: "فعال", tone: "success", Icon: Check };
    case BankStatus.INACTIVE:
      return { label: "غیرفعال", tone: "warning", Icon: Clock };
    default:
      return { label: String(status), tone: "warning", Icon: Clock };
  }
}

export const BankAccountCard = React.memo(function BankAccountCard({
  account,
  onDelete,
  isDeleting = false,
}: BankAccountCardProps) {
  const {
    label: statusLabel,
    tone,
    Icon: StatusIcon,
  } = getStatusInfo(account.status_type);
  const cardDisplay = formatCardNumber(account.card_number);
  const shebaDisplay = formatSheba(account.sheba_number);

  return (
    <div className="flex items-start gap-3 rounded-2xl border border-border bg-card p-4">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-muted/60">
        <Landmark className="h-5 w-5 text-muted-foreground" />
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="truncate text-sm font-medium text-foreground">
            {account.bank_type_meta.persian_name}
          </span>
          {account.is_pinned && (
            <Badge
              variant="secondary"
              className="h-5 gap-0.5 border-0 bg-primary/10 text-[10px] text-primary"
            >
              <Pin className="h-3 w-3" />
              پیش‌فرض
            </Badge>
          )}
          <Badge
            variant="secondary"
            className={cn(
              "h-5 gap-0.5 border-0 text-[10px]",
              tone === "success" && "bg-green-500/10 text-green-600",
              tone === "warning" && "bg-amber-500/10 text-amber-600",
              tone === "danger" && "bg-destructive/10 text-destructive"
            )}
          >
            <StatusIcon className="h-3 w-3" />
            {statusLabel}
          </Badge>
        </div>
        {cardDisplay && (
          <span className="truncate text-xs tracking-wider text-muted-foreground">
            {cardDisplay}
          </span>
        )}
        {shebaDisplay && (
          <span className="truncate text-xs text-muted-foreground">
            {shebaDisplay}
          </span>
        )}
      </div>

      {onDelete && (
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 shrink-0 text-destructive hover:bg-destructive/10 hover:text-destructive"
          disabled={isDeleting}
          onClick={() => onDelete(account.bank_account_uuid)}
          data-attr="profile-bank-account-card-delete-btn-delete-bank-account"
          id={`profile-bank-account-card-delete-btn-delete-bank-account-${account.bank_account_uuid}`}
        >
          {isDeleting ? (
            <Spinner className="h-3 w-3" />
          ) : (
            <Trash2 className="h-4 w-4" />
          )}
          <span className="sr-only">حذف حساب</span>
        </Button>
      )}
    </div>
  );
});
