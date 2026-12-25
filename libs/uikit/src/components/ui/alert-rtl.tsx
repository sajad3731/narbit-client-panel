import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { X } from "lucide-react";

import { cn } from "../../lib/utils";

/**
 * Alert-RTL from the Narbit Figma library. Separate from `Alert`, which keeps
 * its own look: this one is a borderless tinted surface with an optional
 * action and close button.
 */
const alertRtlVariants = cva(
  // A title or description alone centres on the row; with both, the icon sits
  // on the title line instead.
  "flex w-full items-center gap-3 rounded-lg p-4 text-right backdrop-blur-[12px] transition-[opacity,translate] duration-[180ms] has-[[data-slot=alert-rtl-title]+[data-slot=alert-rtl-description]]:items-start has-[[data-slot=alert-rtl-title]+[data-slot=alert-rtl-description]]:[&>[data-slot=alert-rtl-icon]]:mt-0.5 data-closing:-translate-y-1 data-closing:opacity-0 motion-reduce:transition-none",
  {
    variants: {
      variant: {
        default:
          "bg-[rgba(9,9,11,0.10)] text-[#09090b] dark:bg-[rgba(255,255,255,0.10)] dark:text-white",
        destructive:
          "bg-[rgba(239,68,68,0.16)] text-[#dc2626] dark:text-[#fca5a5]",
        warning: "bg-[rgba(234,179,8,0.16)] text-[#ca8a04] dark:text-[#ffbe99]",
        info: "bg-[rgba(59,130,246,0.16)] text-[#2563eb] dark:text-[#93c5fd]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

type AlertRtlVariant = NonNullable<
  VariantProps<typeof alertRtlVariants>["variant"]
>;

const ALERT_RTL_ROLE: Record<AlertRtlVariant, "alert" | "status"> = {
  default: "status",
  destructive: "alert",
  warning: "alert",
  info: "status",
};

interface AlertRtlProps
  extends
    React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof alertRtlVariants> {
  /** Plays the dismiss transition; the caller removes the alert after it. */
  closing?: boolean;
}

const AlertRtl = React.forwardRef<HTMLDivElement, AlertRtlProps>(
  ({ className, variant, closing, dir = "rtl", role, ...props }, ref) => (
    <div
      ref={ref}
      dir={dir}
      role={role ?? ALERT_RTL_ROLE[variant ?? "default"]}
      data-closing={closing ? "" : undefined}
      className={cn(alertRtlVariants({ variant }), className)}
      {...props}
    />
  )
);
AlertRtl.displayName = "AlertRtl";

const AlertRtlIcon = React.forwardRef<
  HTMLSpanElement,
  React.HTMLAttributes<HTMLSpanElement>
>(({ className, ...props }, ref) => (
  <span
    ref={ref}
    aria-hidden
    data-slot="alert-rtl-icon"
    className={cn("size-4 [&>svg]:size-4 flex-none [&>svg]:block", className)}
    {...props}
  />
));
AlertRtlIcon.displayName = "AlertRtlIcon";

const AlertRtlBody = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "min-w-0 gap-1 flex flex-1 flex-col wrap-break-word",
      className
    )}
    {...props}
  />
));
AlertRtlBody.displayName = "AlertRtlBody";

const AlertRtlTitle = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p
    ref={ref}
    data-slot="alert-rtl-title"
    className={cn("text-sm leading-5 font-bold", className)}
    {...props}
  />
));
AlertRtlTitle.displayName = "AlertRtlTitle";

/** A `div`, not a `p`, so it can hold rendered markdown. */
const AlertRtlDescription = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    data-slot="alert-rtl-description"
    className={cn("text-xs leading-4 font-normal", className)}
    {...props}
  />
));
AlertRtlDescription.displayName = "AlertRtlDescription";

const AlertRtlAction = React.forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement>
>(({ className, type = "button", ...props }, ref) => (
  <button
    ref={ref}
    type={type}
    className={cn(
      "h-8 rounded-md px-3 text-xs leading-4 font-bold flex-none cursor-pointer self-center bg-[color-mix(in_srgb,currentColor_16%,transparent)] whitespace-nowrap transition-colors duration-150 hover:bg-[color-mix(in_srgb,currentColor_24%,transparent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current active:bg-[color-mix(in_srgb,currentColor_30%,transparent)]",
      className
    )}
    {...props}
  />
));
AlertRtlAction.displayName = "AlertRtlAction";

/** 16px icon in a 24px hit area; the icon stays on the 16px padding edge. */
const AlertRtlClose = React.forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement>
>(({ className, type = "button", ...props }, ref) => (
  <button
    ref={ref}
    type={type}
    aria-label="بستن"
    className={cn(
      "-mx-1 size-6 grid flex-none cursor-pointer place-items-center self-center rounded opacity-70 transition-[opacity,background-color] duration-150 hover:bg-[color-mix(in_srgb,currentColor_16%,transparent)] hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current",
      className
    )}
    {...props}
  >
    <X aria-hidden className="size-4 block" />
  </button>
));
AlertRtlClose.displayName = "AlertRtlClose";

export {
  AlertRtl,
  AlertRtlIcon,
  AlertRtlBody,
  AlertRtlTitle,
  AlertRtlDescription,
  AlertRtlAction,
  AlertRtlClose,
};
export type { AlertRtlProps, AlertRtlVariant };
