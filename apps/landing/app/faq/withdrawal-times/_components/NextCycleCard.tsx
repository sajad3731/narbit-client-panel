"use client";

import { useEffect, useState } from "react";
import { Skeleton } from "@narbit/uikit";
import { Clock3 } from "lucide-react";
import {
  ARRIVAL_MAX_DELAY,
  ARRIVAL_MIN_DELAY,
  CYCLES_BY_WEEKDAY,
  WEEKDAY_NAMES,
  formatMinutes,
} from "./constants";

const WEEKDAY_INDEX: Record<string, number> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

const tehranFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Tehran",
  weekday: "short",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

/** Current weekday + minutes-from-midnight in Tehran, whatever the viewer's zone. */
function tehranNow() {
  const parts = tehranFormatter.formatToParts(new Date());
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return {
    weekday: WEEKDAY_INDEX[get("weekday")] ?? 0,
    minutes: Number(get("hour")) * 60 + Number(get("minute")),
  };
}

interface NextCycle {
  dayOffset: number;
  weekday: number;
  time: number;
  minutesLeft: number;
}

function findNextCycle(): NextCycle | null {
  const { weekday, minutes } = tehranNow();
  for (let offset = 0; offset < 8; offset++) {
    const day = (weekday + offset) % 7;
    const next = CYCLES_BY_WEEKDAY[day].find(
      (time) => offset > 0 || time > minutes
    );
    if (next !== undefined) {
      return {
        dayOffset: offset,
        weekday: day,
        time: next,
        minutesLeft: offset * 1440 + next - minutes,
      };
    }
  }
  return null;
}

const dayLabel = ({ dayOffset, weekday }: NextCycle) => {
  if (dayOffset === 0) return "امروز";
  if (dayOffset === 1) return "فردا";
  return WEEKDAY_NAMES[weekday];
};

const formatCountdown = (minutesLeft: number) => {
  const h = Math.floor(minutesLeft / 60);
  const m = minutesLeft % 60;
  if (h === 0) return `${m} دقیقه`;
  if (m === 0) return `${h} ساعت`;
  return `${h} ساعت و ${m} دقیقه`;
};

export function NextCycleCard() {
  const [cycle, setCycle] = useState<NextCycle | null | undefined>(undefined);

  useEffect(() => {
    const update = () => setCycle(findNextCycle());
    update();
    const timer = setInterval(update, 30_000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="relative w-full overflow-hidden rounded-2xl border bg-card p-5 shadow-sm md:p-6">
      <div className="pointer-events-none absolute -end-16 -top-16 h-40 w-40 rounded-full bg-orange-500/15 blur-3xl" />
      <div className="relative flex items-center gap-2">
        <span className="relative flex h-2.5 w-2.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-orange-500 opacity-60" />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-orange-500" />
        </span>
        <span className="text-xs font-bold text-muted-foreground">
          سیکل بعدی پایا
        </span>
      </div>

      {cycle === undefined ? (
        <div className="relative mt-4 space-y-3">
          <Skeleton className="h-10 w-40" />
          <Skeleton className="h-4 w-56" />
          <Skeleton className="h-16 w-full" />
        </div>
      ) : cycle === null ? null : (
        <div className="relative mt-4">
          <p className="flex items-baseline gap-2 text-foreground">
            <span className="text-4xl font-black tracking-tight">
              {formatMinutes(cycle.time)}
            </span>
            <span className="text-sm font-bold text-muted-foreground">
              {dayLabel(cycle)}
            </span>
          </p>
          <p className="mt-2 flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
            <Clock3 className="h-4 w-4 shrink-0" />
            حدود {formatCountdown(cycle.minutesLeft)} دیگر
          </p>
          <div className="mt-5 rounded-xl bg-muted p-4">
            <p className="text-xs font-medium text-muted-foreground">
              زمان تقریبی نشستن پول در حساب
            </p>
            <p className="mt-1 text-base font-bold text-foreground">
              {formatMinutes(cycle.time + ARRIVAL_MIN_DELAY)} تا{" "}
              {formatMinutes(cycle.time + ARRIVAL_MAX_DELAY)}
            </p>
          </div>
        </div>
      )}

      <p className="relative mt-4 text-[11px] leading-5 font-medium text-muted-foreground">
        تعطیلات رسمی در این محاسبه لحاظ نشده است.
      </p>
    </div>
  );
}
