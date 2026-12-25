import React from "react";
import { Separator, cn } from "@narbit/uikit";

interface AuthDividerProps {
  label: string;
  className?: string;
}

/** "یا" rule between two ways to sign in. */
export function AuthDivider({ label, className }: AuthDividerProps) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <Separator className="w-auto flex-1" />
      <span className="shrink-0 text-xs text-muted-foreground">{label}</span>
      <Separator className="w-auto flex-1" />
    </div>
  );
}
