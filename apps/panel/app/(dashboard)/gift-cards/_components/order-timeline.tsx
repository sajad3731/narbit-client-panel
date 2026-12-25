import React from "react";
import { cn } from "@narbit/uikit";
import { Check, X } from "lucide-react";

export type TimelineState =
  | "done"
  | "current-amber"
  | "current-sky"
  | "failed"
  | "upcoming";

export interface TimelineStep {
  title: string;
  description: React.ReactNode;
  state: TimelineState;
  /** When the order reached this step, already formatted (Latin digits). */
  time?: string;
}

const DOT: Record<TimelineState, string> = {
  done: "bg-[#22c55e] text-white",
  "current-amber": "border-[1.5px] border-[#f59e0b] bg-[rgba(245,158,11,0.15)]",
  "current-sky": "border-[1.5px] border-[#0ea5e9] bg-[rgba(14,165,233,0.15)]",
  failed: "bg-[#ef4444] text-white",
  upcoming: "border-[1.5px] border-border",
};

const DESCRIPTION: Record<TimelineState, string> = {
  done: "text-muted-foreground",
  "current-amber": "text-[#f59e0b]",
  "current-sky": "text-[#0ea5e9]",
  failed: "text-muted-foreground",
  upcoming: "text-muted-foreground",
};

/** Line leaving a step: solid once the step is behind us. */
const LINE: Record<TimelineState, string> = {
  done: "bg-[#22c55e]",
  "current-amber": "bg-border",
  "current-sky": "bg-border",
  failed: "bg-[rgba(239,68,68,0.4)]",
  upcoming: "bg-border",
};

/** Where an order is between payment and delivery. */
export function OrderTimeline({ steps }: { steps: TimelineStep[] }) {
  return (
    <ol className="flex w-full flex-col rounded-2xl bg-primary-foreground p-4">
      {steps.map((step, i) => {
        const last = i === steps.length - 1;
        const upcoming = step.state === "upcoming";
        return (
          <li key={step.title} className="flex gap-4">
            <div className="flex flex-col items-center">
              <span
                className={cn(
                  "flex size-[22px] shrink-0 items-center justify-center rounded-full",
                  DOT[step.state]
                )}
              >
                {step.state === "done" && (
                  <Check className="size-3" strokeWidth={3} />
                )}
                {step.state === "failed" && (
                  <X className="size-3" strokeWidth={3} />
                )}
                {step.state === "current-amber" && (
                  <span className="size-2 rounded-full bg-[#f59e0b]" />
                )}
                {step.state === "current-sky" && (
                  <span className="size-2 rounded-full bg-[#0ea5e9]" />
                )}
              </span>
              {!last && (
                <span
                  aria-hidden
                  className={cn("min-h-px w-0.5 flex-1", LINE[step.state])}
                />
              )}
            </div>
            <div
              className={cn(
                "flex min-w-0 flex-1 flex-col gap-0.5",
                !last && "pb-4"
              )}
            >
              <span className="flex items-baseline justify-between gap-3">
                <span
                  className={cn(
                    "text-[13px]",
                    upcoming
                      ? "text-muted-foreground"
                      : "font-bold text-primary",
                    step.state === "failed" && "text-[#ef4444]"
                  )}
                >
                  {step.title}
                </span>
                {step.time && (
                  <span
                    dir="ltr"
                    className="gc-latin shrink-0 text-[11px] text-muted-foreground"
                  >
                    {step.time}
                  </span>
                )}
              </span>
              <span className={cn("text-[11px]", DESCRIPTION[step.state])}>
                {step.description}
              </span>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
