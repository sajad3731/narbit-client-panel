"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  KYCLevelType,
  useApiRouterTypeFIATGetUserLimitationsNormalized,
} from "@narbit/data";
import { Button, Progress, Skeleton } from "@narbit/uikit";
import { decimalize, isUnlimitedLimit, type Irt } from "@narbit/utils";
import { ChevronLeft, OctagonAlert } from "lucide-react";
import { DrawerOrModal } from "@/components/drawer-or-modal";
import StatefulText from "@/components/stateful-text/StatefulText";
import { useProfileUser } from "@/components/profile";
import { messages } from "../_data/messages";
import {
  formatDailyLimitationCountdown,
  getSecondsUntilEndOfDay,
  isCryptoDailyWithdrawCapExhausted,
} from "../_data/daily-limitation";
import "./daily-limitation-countdown.css";

const LEVEL2_ONBOARDING_PATH = "/verification/level2/onboarding";

/** Progress scale: min=0, value=used 24h, max=daily cap (IRT after IRR normalize). */
function progressScale(
  used: Irt | null | undefined,
  max: Irt | null | undefined
): { value: number; max: number } {
  if (used == null || max == null) return { value: 0, max: 100 };
  const maxAmount = decimalize(max);
  if (maxAmount.isZero()) return { value: 0, max: 100 };
  const value = Number(decimalize(used).toFixed(0));
  const maxValue = Number(maxAmount.toFixed(0));
  if (!Number.isFinite(value) || !Number.isFinite(maxValue) || maxValue <= 0) {
    return { value: 0, max: 100 };
  }
  return { value: Math.max(0, value), max: maxValue };
}

function useEndOfDayCountdown(enabled: boolean): string {
  const [remainingSeconds, setRemainingSeconds] = useState(() =>
    getSecondsUntilEndOfDay()
  );

  useEffect(() => {
    if (!enabled) return;

    const timer = setInterval(() => {
      setRemainingSeconds(getSecondsUntilEndOfDay());
    }, 1000);

    return () => clearInterval(timer);
  }, [enabled]);

  return formatDailyLimitationCountdown(remainingSeconds);
}

function CountdownDigit({ value }: { value: string }) {
  return (
    <span className="daily-limit-digit px-0.5" aria-hidden="true">
      <span key={value} className="daily-limit-digit-value">
        {value}
      </span>
    </span>
  );
}

function AnimatedCountdown({ value }: { value: string }) {
  return (
    <div
      className="daily-limit-countdown mt-2 gap-x-0.5 text-xl font-bold tracking-tight text-muted-foreground tabular-nums"
      dir="ltr"
      role="timer"
      aria-live="polite"
      aria-atomic="true"
      aria-label={value}
    >
      {value.split("").map((char, index) =>
        char === ":" ? (
          <span
            key={`sep-${index}`}
            className="daily-limit-sep px-px"
            aria-hidden="true"
          >
            :
          </span>
        ) : (
          <CountdownDigit key={`digit-${index}`} value={char} />
        )
      )}
    </div>
  );
}

function AmountLabel({
  value,
  toman,
  emphasize,
  unlimited,
}: {
  value: Irt | undefined;
  toman: string;
  emphasize?: boolean;
  unlimited?: boolean;
}) {
  return (
    <div
      className={
        emphasize
          ? "flex items-center gap-x-1 text-xs font-medium text-orange-500"
          : "flex items-center gap-x-1 text-xs font-medium text-muted-foreground"
      }
    >
      {unlimited ? (
        <span>{messages.dailyLimitation.unlimited}</span>
      ) : (
        <>
          <StatefulText>{value}</StatefulText>
          <span>{toman}</span>
        </>
      )}
    </div>
  );
}

const DailyLimitationModal = ({
  isOpen,
  onClose,
  /** When true, hide usage UI and never continue the withdraw flow. */
  forceExhausted = false,
}: {
  isOpen: boolean;
  onClose: () => void;
  forceExhausted?: boolean;
}) => {
  const { userUuid, kycLevel } = useProfileUser();
  const copy = messages.dailyLimitation;
  const isLevelOne = kycLevel === KYCLevelType.ONE;
  const countdown = useEndOfDayCountdown(isOpen);

  const { data: limitationsResponse, isPending: isLoading } =
    useApiRouterTypeFIATGetUserLimitationsNormalized(userUuid, {
      query: { enabled: isOpen && Boolean(userUuid) },
    });

  const limitations = limitationsResponse?.data;
  // API: crypto_*_24h_irr → normalized to *_irt (toman)
  const usedIrt = limitations?.crypto_withdraw_total_amount_24h_irt;
  const maxIrt = limitations?.crypto_maximum_withdraw_amount_24h_irt;
  const isUnlimited = isUnlimitedLimit(maxIrt);
  const isExhausted =
    !isUnlimited &&
    (forceExhausted || isCryptoDailyWithdrawCapExhausted(usedIrt, maxIrt));

  const { value: progressValue, max: progressMax } = progressScale(
    usedIrt,
    maxIrt
  );
  const showUpgradeCta = isLevelOne;

  return (
    <DrawerOrModal
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      dialogContentClassName="max-w-[380px]"
      showCloseButton={false}
    >
      <div className="flex w-full flex-col items-center" dir="rtl">
        <OctagonAlert className="h-10 w-10 stroke-1 text-muted-foreground" />
        <AnimatedCountdown value={countdown} />
        <div className="mt-4 text-center text-xl font-bold text-foreground">
          {copy.title}
        </div>
        <p className="mt-2 max-w-[272px] text-center text-xs font-medium text-muted-foreground">
          {isExhausted ? copy.exhaustedBody : copy.body}
        </p>

        {isExhausted ? null : (
          <div className="mt-6 w-full px-1">
            <div className="flex w-full items-center justify-between gap-4">
              {isLoading ? (
                <>
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-4 w-24" />
                </>
              ) : (
                <>
                  {/* RTL start (right) = used; end (left) = daily max */}
                  <AmountLabel value={usedIrt} toman={copy.toman} emphasize />
                  <AmountLabel
                    value={maxIrt}
                    toman={copy.toman}
                    unlimited={isUnlimited}
                  />
                </>
              )}
            </div>
            <div className="mt-4 w-full">
              {isLoading ? (
                <Skeleton className="h-2 w-full rounded-full" />
              ) : isUnlimited ? null : (
                <Progress
                  className="h-2 rtl:rotate-180"
                  value={progressValue}
                  max={progressMax}
                />
              )}
            </div>
          </div>
        )}

        {showUpgradeCta ? (
          <Link
            href={LEVEL2_ONBOARDING_PATH}
            className="mt-8 w-full"
            data-attr="withdraw-crypto-daily-limit-modal-link-upgrade-kyc"
            id="withdraw-crypto-daily-limit-modal-link-upgrade-kyc"
          >
            <Button className="w-full bg-foreground text-background hover:bg-foreground/90">
              {copy.upgradeCta}
              <ChevronLeft className="h-4 w-4" />
            </Button>
          </Link>
        ) : null}

        <Button
          variant="outline"
          className={showUpgradeCta ? "mt-3 w-full" : "mt-8 w-full"}
          onClick={onClose}
          data-attr="withdraw-crypto-daily-limit-modal-btn-dismiss-daily-limit"
          id="withdraw-crypto-daily-limit-modal-btn-dismiss-daily-limit"
        >
          {copy.gotIt}
        </Button>
      </div>
    </DrawerOrModal>
  );
};

export default DailyLimitationModal;
