"use client";

import { useCallback } from "react";
import { toast } from "sonner";

/** Clipboard copy with the Persian toasts the referral screens already use. */
export function useCopy() {
  return useCallback((label: string, value: string) => {
    if (typeof navigator === "undefined" || !navigator.clipboard) {
      toast.error("کپی در این مرورگر در دسترس نیست.");
      return;
    }
    void navigator.clipboard
      .writeText(value)
      .then(() => toast.success(`${label} کپی شد.`))
      .catch(() => toast.error("کپی با خطا مواجه شد."));
  }, []);
}
