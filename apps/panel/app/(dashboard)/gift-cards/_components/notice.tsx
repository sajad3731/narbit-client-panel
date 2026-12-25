import React from "react";
import {
  AlertRtl,
  AlertRtlBody,
  AlertRtlDescription,
  AlertRtlIcon,
  AlertRtlTitle,
} from "@narbit/uikit";
import { CircleAlert, Info } from "lucide-react";

type NoticeTone = "amber" | "blue" | "red";

const VARIANT = {
  amber: "warning",
  blue: "info",
  red: "destructive",
} as const;

/** Tinted callout: region warning, cancel window, keep-it-secret, low balance. */
export function Notice({
  tone,
  title,
  children,
  role,
  className,
}: {
  tone: NoticeTone;
  title: string;
  children?: React.ReactNode;
  /** Defaults to the tone's own: `alert` for amber and red, `status` for blue. */
  role?: "status" | "alert";
  className?: string;
}) {
  return (
    <AlertRtl variant={VARIANT[tone]} role={role} className={className}>
      <AlertRtlIcon>
        {tone === "blue" ? (
          <Info strokeWidth={1.5} />
        ) : (
          <CircleAlert strokeWidth={1.5} />
        )}
      </AlertRtlIcon>
      <AlertRtlBody>
        <AlertRtlTitle>{title}</AlertRtlTitle>
        {children && <AlertRtlDescription>{children}</AlertRtlDescription>}
      </AlertRtlBody>
    </AlertRtl>
  );
}
