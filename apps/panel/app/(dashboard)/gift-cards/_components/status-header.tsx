import React from "react";
import { cn } from "@narbit/uikit";
import { CircleCheck, CircleX, LoaderCircle, Timer } from "lucide-react";

export type StatusHeaderTone = "green" | "amber" | "sky" | "red";

const TONES: Record<
  StatusHeaderTone,
  { ring: string; Icon: React.ComponentType<{ className?: string }> }
> = {
  green: {
    ring: "border-[rgba(34,197,94,0.25)] bg-[rgba(34,197,94,0.12)] text-[#22c55e]",
    Icon: CircleCheck,
  },
  amber: {
    ring: "border-[rgba(245,158,11,0.25)] bg-[rgba(245,158,11,0.12)] text-[#f59e0b]",
    Icon: Timer,
  },
  sky: {
    ring: "border-[rgba(14,165,233,0.25)] bg-[rgba(14,165,233,0.12)] text-[#0ea5e9]",
    Icon: LoaderCircle,
  },
  red: {
    ring: "border-[rgba(239,68,68,0.25)] bg-[rgba(239,68,68,0.12)] text-[#ef4444]",
    Icon: CircleX,
  },
};

/** The state of an order, said once at the top of its panel. */
export function StatusHeader({
  tone,
  title,
  children,
  className,
}: {
  tone: StatusHeaderTone;
  title: string;
  children?: React.ReactNode;
  className?: string;
}) {
  const { ring, Icon } = TONES[tone];
  return (
    <div
      className={cn(
        "flex w-full flex-col items-center gap-4 text-center",
        className
      )}
    >
      <span
        className={cn(
          "flex size-16 items-center justify-center rounded-full border lg:size-[72px]",
          ring
        )}
      >
        <Icon
          className={cn(
            "size-[30px] stroke-[1.5] lg:size-[34px]",
            tone === "sky" && "animate-spin motion-reduce:animate-none"
          )}
        />
      </span>
      <div className="flex w-full flex-col gap-2">
        <h2 className="text-xl font-bold text-primary lg:text-[22px]">
          {title}
        </h2>
        {children && (
          <p className="text-[13px] text-muted-foreground lg:text-sm">
            {children}
          </p>
        )}
      </div>
    </div>
  );
}
