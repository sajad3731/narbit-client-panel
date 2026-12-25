"use client";

import { useSyncExternalStore } from "react";
import { TriangleAlertIcon } from "lucide-react";
import { cn } from "@narbit/uikit";
import { sameTradeCurrencyCode } from "@/lib/trade-href";

/** USDT against IRR/TMN, either way round. */
export function isUsdtIrtPair(base: string, quote: string): boolean {
  return (
    (sameTradeCurrencyCode(base, "USDT") &&
      sameTradeCurrencyCode(quote, "IRR")) ||
    (sameTradeCurrencyCode(base, "IRR") && sameTradeCurrencyCode(quote, "USDT"))
  );
}

const TEHRAN_TIME_ZONE = "Asia/Tehran";
/** Flip to true when the 23:30–11:30 Tehran halt notice should appear. */
export const SHOW_USDT_IRT_HALT_ALERT = true;
/** 23:30 Tehran — USDT/IRT trading halt starts. */
const USDT_IRT_HALT_START_MINUTES = 23.5 * 60;
/** 11:30 Tehran — USDT/IRT trading halt ends. */
const USDT_IRT_HALT_END_MINUTES = 11.5 * 60;

function tehranMinutesOfDay(date: Date): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TEHRAN_TIME_ZONE,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  let hour = Number(parts.find((part) => part.type === "hour")?.value);
  const minute = Number(parts.find((part) => part.type === "minute")?.value);
  if (!Number.isFinite(hour) || !Number.isFinite(minute)) return 0;
  if (hour === 24) hour = 0;
  return hour * 60 + minute;
}

/** True from 23:30 inclusive until 11:30 exclusive, Tehran time. */
export function isUsdtIrtTradingHalted(date = new Date()): boolean {
  const minutes = tehranMinutesOfDay(date);
  return (
    minutes >= USDT_IRT_HALT_START_MINUTES ||
    minutes < USDT_IRT_HALT_END_MINUTES
  );
}

function subscribeUsdtIrtHalt(onStoreChange: () => void) {
  const intervalId = window.setInterval(onStoreChange, 30_000);
  const onVisible = () => {
    if (document.visibilityState === "visible") onStoreChange();
  };
  document.addEventListener("visibilitychange", onVisible);
  return () => {
    window.clearInterval(intervalId);
    document.removeEventListener("visibilitychange", onVisible);
  };
}

export function useUsdtIrtTradingHalted() {
  return useSyncExternalStore(
    subscribeUsdtIrtHalt,
    isUsdtIrtTradingHalted,
    isUsdtIrtTradingHalted
  );
}

/** True while the halt window is on; callers also gate on the USDT/IRT pair. */
export function shouldShowUsdtIrtHaltNotice(
  halted = isUsdtIrtTradingHalted()
): boolean {
  return SHOW_USDT_IRT_HALT_ALERT && halted;
}

/** Static central-bank notice shown above the cards on the USDT/IRT market. */
export function UsdtIrtNotice({ className }: { className?: string }) {
  return (
    <div
      role="note"
      className={cn(
        "flex gap-2 rounded-lg bg-[#EAB30829] p-4 text-yellow-600",
        className
      )}
      dir="rtl"
    >
      <TriangleAlertIcon className="h-4 w-4 shrink-0" />
      <p className="text-xs font-medium">
        به دستور بانک مرکزی معاملات تتر-تومان از ساعت 11:30 شب تا 11:30 صبح
        متوقف شده است.
      </p>
    </div>
  );
}
