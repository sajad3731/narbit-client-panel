"use client";

import { useState } from "react";
import { Button, InstagramCustomIcon } from "@narbit/uikit";
import { ChevronLeft, ShieldCheck, Sparkles } from "lucide-react";
import { DrawerOrModal } from "@/components/drawer-or-modal";

/** Flip to false to stop showing the referral-campaign pause notice on the dashboard. */
export const SHOW_REFERRAL_PAUSE_NOTICE = true;

const INSTAGRAM_URL = "https://www.instagram.com/";
const INSTAGRAM_HANDLE = "example.com";

function ReferralPauseNoticeModal() {
  // Re-initialised on every dashboard mount, so the notice shows on each visit.
  const [open, setOpen] = useState(SHOW_REFERRAL_PAUSE_NOTICE);

  if (!SHOW_REFERRAL_PAUSE_NOTICE) return null;

  return (
    <DrawerOrModal
      open={open}
      onOpenChange={setOpen}
      title=""
      dialogContentClassName="max-w-md overflow-hidden p-0"
      drawerContentClassName="px-0 pb-0"
    >
      <div className="flex flex-col" dir="rtl">
        {/* Hero */}
        <div className="relative flex flex-col items-center gap-3 overflow-hidden px-6 pt-8 pb-6 text-center">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#dd2a7b]/15 via-[#FF5C00]/5 to-transparent"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -top-16 left-1/2 size-48 -translate-x-1/2 rounded-full bg-[#FF5C00]/20 blur-3xl"
          />

          <div className="relative flex size-16 items-center justify-center rounded-2xl bg-gradient-to-tr from-[#f58529] via-[#dd2a7b] to-[#8134af] text-white shadow-lg shadow-[#dd2a7b]/30">
            <InstagramCustomIcon className="size-8" />
          </div>

          <span className="relative rounded-full bg-[#FF5C00]/10 px-3 py-1 text-[11px] font-semibold text-[#FF5C00]">
            اطلاعیه مهم
          </span>

          <h2 className="relative text-lg leading-7 font-bold text-foreground sm:text-xl">
            کمپین دعوت از دوستان موقتاً متوقف شد
          </h2>

          <p className="relative max-w-sm text-sm leading-6 text-muted-foreground">
            به‌دلیل محدودیت‌های جدید بانک مرکزی در خرید و فروش تتر، کمپین دعوت
            از دوستان از ۲۸ مهر به‌طور موقت غیرفعال شده است.
          </p>
        </div>

        {/* Highlights */}
        <div className="flex flex-col gap-3 px-4 sm:px-6">
          <div className="flex items-start gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3.5">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
              <ShieldCheck className="size-5" strokeWidth={1.75} />
            </div>
            <div className="flex flex-col gap-0.5">
              <p className="text-sm font-semibold text-foreground">
                پاداش‌های شما کاملاً امن است
              </p>
              <p className="text-xs leading-5 text-muted-foreground">
                همه پاداش‌هایی که تا امروز گرفته‌اید برای همیشه در حسابتان
                می‌ماند و هر زمان بخواهید می‌توانید برداشت یا با آن معامله کنید.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-xl border border-[#FF5C00]/20 bg-[#FF5C00]/5 p-3.5">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#FF5C00]/15 text-[#FF5C00]">
              <Sparkles className="size-5" strokeWidth={1.75} />
            </div>
            <div className="flex flex-col gap-0.5">
              <p className="text-sm font-semibold text-foreground">
                کمپین بعدی با جوایز بهتر در راه است
              </p>
              <p className="text-xs leading-5 text-muted-foreground">
                زمان شروع و جزئیات کمپین‌های جدید در اینستاگرام ناربیت اعلام
                می‌شود. همین حالا دنبال کنید تا جزو اولین نفرهایی باشید که باخبر
                می‌شوند.
              </p>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-2 px-4 pt-5 pb-6 sm:px-6">
          <Button
            asChild
            size="lg"
            className="h-14 w-full gap-2 bg-gradient-to-l from-[#f58529] via-[#dd2a7b] to-[#8134af] text-base font-semibold text-white shadow-md shadow-[#dd2a7b]/25 transition-opacity hover:opacity-90"
          >
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              data-attr="referral-pause-notice-btn-follow-instagram"
              id="referral-pause-notice-btn-follow-instagram"
            >
              <InstagramCustomIcon className="size-5" />
              دنبال کردن ناربیت در اینستاگرام
              <ChevronLeft className="size-4" />
            </a>
          </Button>

          <p className="text-center text-xs text-muted-foreground" dir="ltr">
            @{INSTAGRAM_HANDLE}
          </p>

          <Button
            variant="ghost"
            className="h-11 w-full text-sm text-muted-foreground"
            onClick={() => setOpen(false)}
            data-attr="referral-pause-notice-btn-dismiss"
            id="referral-pause-notice-btn-dismiss"
          >
            متوجه شدم
          </Button>
        </div>
      </div>
    </DrawerOrModal>
  );
}

export default ReferralPauseNoticeModal;
