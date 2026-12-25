import { CircleCheck } from "lucide-react";
import { Skeleton } from "@narbit/uikit";
import {
  formatOnboardingWithdrawAmount,
  type WithdrawRail,
} from "./limitation-text";

function LimitationTextSkeleton() {
  return <Skeleton className="inline-block h-3 w-24 rounded-md align-middle" />;
}

function withdrawAction(rail: WithdrawRail): string {
  switch (rail) {
    case "fiat":
      return "برداشت ریالی کنید!";
    case "crypto":
      return "برداشت رمز ارزی کنید!";
    default: {
      const _never: never = rail;
      return _never;
    }
  }
}

export function OnboardingWithdrawBenefit({
  irrAmount,
  isLoading,
  rail,
}: {
  irrAmount: string | undefined;
  isLoading: boolean;
  rail: WithdrawRail;
}) {
  const action = withdrawAction(rail);
  const { unlimited, amountText } = formatOnboardingWithdrawAmount(irrAmount);

  return (
    <div className="flex items-center gap-2">
      <CircleCheck className="h-5 w-5 fill-green-500 text-background" />
      {isLoading ? (
        <div className="flex items-center gap-1 text-xs text-foreground">
          <LimitationTextSkeleton />
        </div>
      ) : unlimited ? (
        <p className="flex gap-1 text-xs text-foreground">
          به صورت
          <span className="font-bold">نامحدود</span>
          {action}
        </p>
      ) : (
        <div className="flex items-center gap-1 text-xs text-foreground">
          تا
          <span className="font-bold">{amountText}</span>
          {action}
        </div>
      )}
    </div>
  );
}
