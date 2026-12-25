"use client";

import { CircleCheck, Info, LoaderCircle, TriangleAlert } from "lucide-react";
import { useTheme } from "next-themes";
import { Toaster as Sonner } from "sonner";

type ToasterProps = React.ComponentProps<typeof Sonner>;

/**
 * Toast design (Figma — Narbit Library / Toast)
 *
 * Variants map to sonner types:
 * - default / success / loading → zinc-950 @ 70% (zinc-700 @ 70% in dark)
 * - error   → destructive: red-500 @ 70%
 * - warning → #CF9E07 @ 70%
 * - info    → blue-500 @ 70%
 *
 * Colours are applied through sonner's own CSS variables (`--normal-bg`,
 * `--normal-text`) so its layout, stacking and enter/exit animations stay
 * untouched. Properties sonner sets directly on the toast need `!` because
 * its injected stylesheet is unlayered and beats Tailwind's utilities layer.
 */
const TOAST_WIDTH = "266px";

const Toaster = ({ style, ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme();

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      style={{ "--width": TOAST_WIDTH, ...style } as React.CSSProperties}
      icons={{
        success: <CircleCheck className="h-4 w-4" />,
        info: <Info className="h-4 w-4" />,
        warning: <TriangleAlert className="h-4 w-4" />,
        error: <TriangleAlert className="h-4 w-4" />,
        loading: <LoaderCircle className="h-4 w-4 animate-spin" />,
      }}
      toastOptions={{
        classNames: {
          toast: [
            "group toast font-['IRANYekanXFaNum']",
            // default palette
            "[--normal-bg:rgba(9,9,11,0.7)] [--normal-text:#f4f4f5]",
            "dark:[--normal-bg:rgba(63,63,70,0.7)]",
            // shape
            "gap-3! rounded-[12px]! border-0! p-4! shadow-none!",
            "backdrop-blur-md",
            // keep the designed width on mobile too (sonner stretches toasts to
            // full width < 600px, pinned to the inline-start edge, so center
            // with a start margin instead of `mx-auto`)
            "max-[600px]:[--toast-w:min(var(--width),calc(100%-var(--mobile-offset-left)*2))]",
            "max-[600px]:w-(--toast-w)! max-[600px]:ms-[calc((100%-var(--mobile-offset-left)*2-var(--toast-w))/2)]",
          ].join(" "),
          error: "[--normal-bg:rgba(239,68,68,0.7)]! [--normal-text:#fef2f2]!",
          warning:
            "[--normal-bg:rgba(207,158,7,0.7)]! [--normal-text:#fefce8]!",
          info: "[--normal-bg:rgba(59,130,246,0.7)]! [--normal-text:#eff6ff]!",
          icon: "m-0!",
          content: "min-w-0 flex-1",
          title: "text-[14px]/5! font-medium!",
          description: "text-current! opacity-80",
          actionButton:
            "group-[.toast]:bg-primary group-[.toast]:text-primary-foreground",
          cancelButton:
            "group-[.toast]:bg-muted group-[.toast]:text-muted-foreground",
        },
      }}
      position="top-center"
      swipeDirections={["left", "right", "top"]}
      duration={3_000}
      {...props}
    />
  );
};

export { Toaster };
