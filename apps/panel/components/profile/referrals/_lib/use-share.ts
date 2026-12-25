"use client";

import { useCallback } from "react";
import { toast } from "sonner";

interface ShareInviteInput {
  referCode?: string;
  inviteLink?: string;
}

/**
 * Hands the invite off to the device's native share sheet, falling back to the
 * clipboard where the Web Share API is unavailable (most desktop browsers).
 * An aborted share is the user closing the sheet — never an error.
 */
export function useShareInvite() {
  return useCallback(async ({ referCode, inviteLink }: ShareInviteInput) => {
    if (!inviteLink) return;
    const text = referCode
      ? `با کد دعوت ${referCode} در ناربیت ثبت‌نام کنید.`
      : "در ناربیت ثبت‌نام کنید.";

    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: "دعوت به ناربیت",
          text,
          url: inviteLink,
        });
        return;
      } catch (error) {
        if ((error as DOMException)?.name === "AbortError") return;
      }
    }

    if (typeof navigator === "undefined" || !navigator.clipboard) {
      toast.error("اشتراک‌گذاری در این مرورگر در دسترس نیست.");
      return;
    }
    void navigator.clipboard
      .writeText(`${text}\n${inviteLink}`)
      .then(() => toast.success("لینک دعوت کپی شد."))
      .catch(() => toast.error("اشتراک‌گذاری با خطا مواجه شد."));
  }, []);
}
