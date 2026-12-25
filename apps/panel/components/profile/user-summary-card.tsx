"use client";

import React from "react";
import { IdCard, CalendarHeart, User as UserIcon } from "lucide-react";
import { cn } from "@narbit/uikit";
import { BlurCircle } from "./blur-circle";

interface UserSummaryCardProps {
  fullName: string;
  nationalCode: string;
  birthday: string;
  avatarUrl?: string | null;
  className?: string;
}

/**
 * Hero card at the top of the profile sidebar.
 * Orange-glow background, avatar, name, national code, birthday.
 */
export const UserSummaryCard = React.memo(function UserSummaryCard({
  fullName,
  nationalCode,
  birthday,
  avatarUrl,
  className,
}: UserSummaryCardProps) {
  return (
    <div
      className={cn(
        "relative h-[241px] w-full overflow-hidden rounded-2xl border border-border bg-card",
        className
      )}
    >
      <BlurCircle className="absolute" style={{ left: 137, bottom: "-50%" }} />
      <BlurCircle
        className="absolute"
        style={{ right: -179, bottom: "-50%" }}
      />
      <BlurCircle className="absolute" style={{ bottom: -180, right: -40 }} />

      <div className="absolute inset-0 flex flex-col items-center px-4 pt-6">
        <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-full border-2 border-background bg-muted">
          {avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element -- remote avatar URL; not in next.config images
            <img
              src={avatarUrl}
              alt={fullName}
              className="h-full w-full object-cover"
            />
          ) : (
            <UserIcon className="h-7 w-7 text-muted-foreground" />
          )}
        </div>

        <p className="mt-4 max-w-full truncate text-center font-medium text-foreground">
          {fullName}
        </p>

        <div className="mt-4 flex w-full flex-col gap-2 rounded-lg bg-black/60 px-3 py-2">
          <div className="flex items-center gap-2 text-sm text-foreground">
            <IdCard className="h-4 w-4 shrink-0" />
            <span className="truncate">{nationalCode}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-foreground">
            <CalendarHeart className="h-4 w-4 shrink-0" />
            <span className="truncate">{birthday}</span>
          </div>
        </div>
      </div>
    </div>
  );
});
