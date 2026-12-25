import { compareIrt, isUnlimitedLimit, type Irt } from "@narbit/utils";

/** True when 24h crypto withdraw usage has reached the KYC daily max. */
export function isCryptoDailyWithdrawCapExhausted(
  usedIrt: Irt | null | undefined,
  maxIrt: Irt | null | undefined
): boolean {
  if (usedIrt == null || maxIrt == null) return false;
  if (isUnlimitedLimit(maxIrt)) return false;
  return compareIrt(usedIrt, maxIrt) >= 0;
}

/** Seconds remaining until local midnight (`24:00:00 − now`). */
export function getSecondsUntilEndOfDay(now = new Date()): number {
  const end = new Date(now);
  end.setHours(24, 0, 0, 0);
  return Math.max(0, Math.floor((end.getTime() - now.getTime()) / 1000));
}

export function formatDailyLimitationCountdown(totalSeconds: number): string {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return [h, m, s].map((n) => String(n).padStart(2, "0")).join(":");
}
