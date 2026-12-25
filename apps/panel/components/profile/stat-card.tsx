"use client";

import React from "react";
import { cn } from "@narbit/uikit";

export type StatTone = "neutral" | "success" | "warning" | "danger";

const TONE_CLASSES: Record<StatTone, { wrapper: string; icon: string }> = {
  neutral: { wrapper: "bg-muted/60", icon: "text-muted-foreground" },
  success: { wrapper: "bg-green-500/10", icon: "text-green-500" },
  warning: { wrapper: "bg-amber-500/10", icon: "text-amber-500" },
  danger: { wrapper: "bg-destructive/10", icon: "text-destructive" },
};

interface StatCardProps {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  tone?: StatTone;
  className?: string;
}

/**
 * Compact status card used on the security overview page (2-up grid on desktop).
 */
export const StatCard = React.memo(function StatCard({
  icon: Icon,
  title,
  description,
  tone = "neutral",
  className,
}: StatCardProps) {
  const { wrapper, icon } = TONE_CLASSES[tone];
  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-2xl border border-border bg-card p-4",
        className
      )}
    >
      <div
        className={cn(
          "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
          wrapper
        )}
      >
        <Icon className={cn("h-5 w-5", icon)} />
      </div>
      <div className="flex min-w-0 flex-col">
        <span className="truncate text-sm font-medium text-foreground">
          {title}
        </span>
        <span className="truncate text-xs text-muted-foreground">
          {description}
        </span>
      </div>
    </div>
  );
});
