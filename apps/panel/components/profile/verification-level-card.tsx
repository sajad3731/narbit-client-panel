"use client";

import React from "react";
import Link from "next/link";
import { Check, ChevronLeft } from "lucide-react";
import { Badge, Button, cn } from "@narbit/uikit";

export type VerificationLevelStatus = "completed" | "next" | "locked";

interface VerificationLevelCardProps {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  status: VerificationLevelStatus;
  startHref?: string;
}

const STATUS_WRAPPER: Record<VerificationLevelStatus, string> = {
  completed: "border-green-500/30 bg-green-500/5",
  next: "border-primary/30 bg-card",
  locked: "border-border bg-card opacity-60",
};

export const VerificationLevelCard = React.memo(function VerificationLevelCard({
  icon: Icon,
  title,
  description,
  status,
  startHref,
}: VerificationLevelCardProps) {
  const isCompleted = status === "completed";
  const isNext = status === "next";

  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-2xl border p-4 transition-colors",
        STATUS_WRAPPER[status]
      )}
    >
      <div
        className={cn(
          "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
          isCompleted ? "bg-green-500/10" : "bg-muted/60"
        )}
      >
        {isCompleted ? (
          <Check className="h-5 w-5 text-green-500" />
        ) : (
          <Icon className="h-5 w-5 text-muted-foreground" />
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-sm font-medium text-foreground">
          {title}
        </span>
        <span className="truncate text-xs text-muted-foreground">
          {description}
        </span>
      </div>
      {isCompleted && (
        <Badge
          variant="secondary"
          className="shrink-0 border-0 bg-green-500/10 text-xs text-green-600"
        >
          تکمیل شده
        </Badge>
      )}
      {isNext && startHref && (
        <Button variant="default" size="sm" className="shrink-0 gap-1" asChild>
          <Link
            href={startHref}
            data-attr="profile-verification-level-card-link-start-kyc-level"
            id="profile-verification-level-card-link-start-kyc-level"
          >
            شروع
            <ChevronLeft className="h-4 w-4 stroke-1" />
          </Link>
        </Button>
      )}
    </div>
  );
});
