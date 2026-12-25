import {
  decimalize,
  formatNumberWithCommas,
  isUnlimitedLimit,
} from "@narbit/utils";

export type WithdrawRail = "crypto" | "fiat";

function tomanFromIrr(irrValue: string | null | undefined): string {
  return decimalize(irrValue).dividedBy(10).toFixed(0);
}

export function formatLimitationTomanText(tomanValue: string): string {
  const amount = decimalize(tomanValue);
  if (amount.greaterThanOrEqualTo(1_000_000_000)) {
    return `${formatNumberWithCommas(amount.dividedBy(1_000_000_000).toFixed())} میلیارد تومان`;
  }
  if (amount.greaterThanOrEqualTo(1_000_000)) {
    return `${formatNumberWithCommas(amount.dividedBy(1_000_000).toFixed())} میلیون تومان`;
  }
  return `${formatNumberWithCommas(tomanValue)} تومان`;
}

function unlimitedWithdrawTitle(rail: WithdrawRail): string {
  switch (rail) {
    case "crypto":
      return "برداشت نامحدود رمزارز";
    case "fiat":
      return "برداشت نامحدود تومان";
    default: {
      const _never: never = rail;
      return _never;
    }
  }
}

function cappedWithdrawTitle(rail: WithdrawRail, amountText: string): string {
  switch (rail) {
    case "crypto":
      return `برداشت رمزارز تا ${amountText}`;
    case "fiat":
      return `برداشت تومان تا ${amountText}`;
    default: {
      const _never: never = rail;
      return _never;
    }
  }
}

/** Feature row on the verification levels page. Negative IRR = unlimited. */
export function getWithdrawFeatureTitle(
  rail: WithdrawRail,
  irrValue: string | null | undefined
): string {
  if (isUnlimitedLimit(irrValue)) {
    return unlimitedWithdrawTitle(rail);
  }
  return cappedWithdrawTitle(
    rail,
    formatLimitationTomanText(tomanFromIrr(irrValue))
  );
}

export function formatOnboardingWithdrawAmount(
  irrValue: string | null | undefined
): { unlimited: boolean; amountText: string } {
  if (isUnlimitedLimit(irrValue)) {
    return { unlimited: true, amountText: "" };
  }
  return {
    unlimited: false,
    amountText: formatLimitationTomanText(tomanFromIrr(irrValue)),
  };
}
