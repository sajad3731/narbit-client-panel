import { cn } from "@narbit/uikit";
import { ChevronLeft } from "lucide-react";
import React, { memo, type ReactNode } from "react";

interface Props {
  icon: ReactNode;
  title: string;
  date: string;
  statusText: string;
  statusClassName?: string;
  /** Row identity, handed back to `onSelect` so the callback stays stable. */
  itemId: string;
  onSelect: (itemId: string) => void;
}

const MobileRewardItem = memo(function MobileRewardItem({
  icon,
  title,
  date,
  statusClassName,
  statusText,
  itemId,
  onSelect,
}: Props) {
  return (
    <div
      className="flex w-full items-center justify-between gap-x-2 border-b border-border py-5 last:border-none"
      onClick={() => onSelect(itemId)}
    >
      <div className="flex items-center gap-x-4">
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-foreground">
          {icon}
        </div>
        <div>
          <div className="text-sm font-semibold text-foreground">{title}</div>
          <div className="mt-1 text-xs font-medium text-muted-foreground">
            {date}
          </div>
        </div>
      </div>
      <div className="flex items-center gap-x-1">
        <div
          className={cn(
            "rounded-full bg-secondary px-2.5 py-1 text-xs font-medium text-muted-foreground",
            statusClassName
          )}
        >
          {statusText}
        </div>
        <ChevronLeft className="h-6 w-6 stroke-1 text-muted-foreground" />
      </div>
    </div>
  );
});

export default MobileRewardItem;
