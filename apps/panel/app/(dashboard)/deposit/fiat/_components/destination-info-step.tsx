"use client";

import React, { useCallback, useEffect, useMemo, useRef } from "react";
import { Alert, AlertDescription, Button } from "@narbit/uikit";
import { Info } from "lucide-react";
import { toast } from "sonner";
import {
  useApiRouterTypeFIATSearchPlatformBankAccounts,
  type TransferMethodType,
} from "@narbit/data";
import { formatBankCardNumber } from "@narbit/utils";
import { useProfileUser } from "@/components/profile";
import { CopyableInfoRow, DecorativeBankCard } from "./decorative-bank-card";
import type { DestinationAccount, DestinationVariant } from "../_data/types";
import {
  findDepositPlatformAccount,
  mapToDestinationAccount,
} from "../_data/platform-account";
import { DestinationInfoStepSkeleton } from "./destination-info-step-skeleton";
import { RemoteLogoImage } from "@/components/remote-logo-image";

interface DestinationInfoStepProps {
  destination: DestinationAccount | null;
  transferMethodTypes: TransferMethodType[];
  variant: DestinationVariant;
  onLoaded: (destination: DestinationAccount) => void;
}

const ACCOUNT_HINTS = [
  "واریز باید حتما از حساب‌های ثبت شده در ناربیت باشد.",
  "حداکثر مبلغ مجاز سقف بانکی شما است.",
  "برای تجربه بهتر، واریز را فقط از نرم‌افزار رسمی بانک انجام دهید.",
] as const;

const CARD_HINTS = [
  "واریز باید حتما از کارت‌های ثبت شده در ناربیت باشد.",
  "حداکثر مبلغ مجاز برای کارت به کارت، 15 میلیون تومان است.",
  "برای تجربه بهتر، واریز را فقط از نرم‌افزار رسمی بانک انجام دهید.",
] as const;

function formatSheba(value: string): string {
  const digits = value.replace(/^IR/i, "");
  return `IR${digits}`;
}

export function DestinationInfoStep({
  destination,
  transferMethodTypes,
  variant,
  onLoaded,
}: DestinationInfoStepProps) {
  const { userUuid } = useProfileUser();
  const hasFiredRef = useRef(false);

  const { isLoading, isError, refetch, data } =
    useApiRouterTypeFIATSearchPlatformBankAccounts(userUuid);

  const platformAccount = useMemo(
    () => findDepositPlatformAccount(data?.data?.items, transferMethodTypes),
    [data?.data?.items, transferMethodTypes]
  );

  useEffect(() => {
    if (destination) return;
    if (isLoading || hasFiredRef.current) return;
    if (!platformAccount) return;
    hasFiredRef.current = true;
    onLoaded(mapToDestinationAccount(platformAccount, variant));
  }, [destination, isLoading, platformAccount, onLoaded, variant]);

  const handleCopy = useCallback((label: string, value: string) => {
    if (typeof navigator === "undefined" || !navigator.clipboard) {
      toast.error("کپی در این مرورگر در دسترس نیست.");
      return;
    }
    void navigator.clipboard
      .writeText(value)
      .then(() => toast.success(`${label} کپی شد.`))
      .catch(() => toast.error("کپی با خطا مواجه شد."));
  }, []);

  if (isLoading) {
    return <DestinationInfoStepSkeleton />;
  }

  if (isError || (!isLoading && !platformAccount)) {
    return (
      <Alert variant="destructive" dir="rtl">
        <AlertDescription className="flex items-center justify-between gap-3">
          <span>دریافت اطلاعات حساب مقصد با خطا مواجه شد.</span>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => void refetch()}
            data-attr="deposit-fiat-destination-retry-btn-retry-destination"
            id="deposit-fiat-destination-retry-btn-retry-destination"
          >
            تلاش مجدد
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  if (!destination) {
    return <DestinationInfoStepSkeleton />;
  }

  const hints = variant === "card" ? CARD_HINTS : ACCOUNT_HINTS;
  const sheba = formatSheba(destination.shebaNumber);
  const formattedCardNumber = destination.cardNumber
    ? formatBankCardNumber(destination.cardNumber)
    : null;

  return (
    <div className="flex flex-col gap-4" dir="rtl">
      <DecorativeBankCard className="w-full">
        <div className="flex flex-col items-center gap-4 px-6 pt-6 pb-5 text-center">
          <RemoteLogoImage
            src={destination.bankLogo}
            alt={destination.bankNameFa}
            size={20}
            fallbackText={destination.bankNameFa}
            className="rounded-none"
          />
          <div className="flex flex-col items-center gap-1">
            <p className="text-sm font-bold text-foreground">
              {destination.bankNameFa}
            </p>
            <p className="text-xs text-foreground">
              {destination.accountTitle}
            </p>
          </div>
          <div className="flex w-full flex-col gap-2">
            {variant === "card" && formattedCardNumber ? (
              <CopyableInfoRow
                label="کپی"
                value={formattedCardNumber}
                onCopy={() =>
                  handleCopy("شماره کارت", destination.cardNumber ?? "")
                }
                analyticsId="deposit-fiat-destination-copy-card-number"
              />
            ) : (
              <>
                <CopyableInfoRow
                  label="شماره حساب"
                  value={destination.accountNumber}
                  onCopy={() =>
                    handleCopy("شماره حساب", destination.accountNumber)
                  }
                  analyticsId="deposit-fiat-destination-copy-account-number"
                />
                <CopyableInfoRow
                  label="شماره شبا"
                  value={sheba}
                  onCopy={() => handleCopy("شماره شبا", sheba)}
                  analyticsId="deposit-fiat-destination-copy-sheba"
                />
                <CopyableInfoRow
                  label="بابت"
                  value={destination.purposeFa}
                  copyable={false}
                />
              </>
            )}
          </div>
        </div>
      </DecorativeBankCard>

      <div className="flex flex-col gap-2">
        <p className="text-xs font-bold text-foreground">نکات مهم:</p>
        <ul className="flex flex-col gap-2">
          {hints.map((hint) => (
            <li
              key={hint}
              className="flex items-center gap-2 text-right text-[10px] leading-4 text-muted-foreground"
            >
              <Info className="mt-0.5 size-4 shrink-0" />
              <span className="flex-1">{hint}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
