"use client";

import React from "react";
import { Button } from "@narbit/uikit";
import { DrawerOrModal } from "@/components/drawer-or-modal";
import type { DepositFlowKind } from "../_data/platform-account";

interface DepositGuideSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  flowKind: DepositFlowKind;
}

interface GuideContent {
  title: string;
  intro: string;
  steps: readonly { title: string; body: string }[];
}

const ACCOUNT_TO_ACCOUNT_GUIDE: GuideContent = {
  title: "راهنمای واریز حساب به حساب",
  intro:
    "برای افزایش موجودی از طریق حساب به حساب، کافی است مراحل زیر را دنبال کنید:",
  steps: [
    {
      title: "۱. انتخاب حساب مبدا",
      body: "از بین حساب‌های ثبت‌شده، حساب مورد نظر را انتخاب کنید. اگر حساب شما در لیست نبود، حساب جدید ثبت کنید. توجه داشته باشید واریز باید از حساب متعلق به خودتان انجام شود.",
    },
    {
      title: "۲. کپی شماره حساب مقصد",
      body: "پس از انتخاب حساب خود، شماره حساب و شبای مقصد نمایش داده می‌شود. لطفاً آن‌ها را با دقت کپی کنید.",
    },
    {
      title: "۳. واریز در اپ بانک",
      body: "در اپ بانک یا دستگاه خودپرداز، مبلغ موردنظر را به حساب مقصد واریز کنید. حتماً واریز را از همان حساب ثبت‌شده انجام دهید.",
    },
    {
      title: "۴. شارژ خودکار کیف پول",
      body: "پس از واریز، کیف پول شما در سیکل پایا بعدی شارژ می‌گردد.",
    },
  ],
};

const CARD_TO_CARD_GUIDE: GuideContent = {
  title: "راهنمای واریز کارت به کارت",
  intro:
    "برای افزایش موجودی از طریق کارت به کارت، کافی است مراحل زیر را دنبال کنید:",
  steps: [
    {
      title: "۱. انتخاب کارت مبدا",
      body: "از بین کارت‌های ثبت‌شده، کارت مورد نظر را انتخاب کنید. اگر کارت شما در لیست نبود، کارت جدید ثبت کنید. توجه داشته باشید واریز باید از کارت متعلق به خودتان انجام شود.",
    },
    {
      title: "۲. کپی اطلاعات بانکی مقصد",
      body: "پس از انتخاب کارت خود، شماره کارت مقصد نمایش داده می‌شود. لطفاً آن را با دقت کپی کنید.",
    },
    {
      title: "۳. انجام واریز در اپلیکیشن بانکی یا خودپرداز",
      body: "در اپ بانک یا دستگاه خودپرداز، مبلغ موردنظر را به شماره کارت مقصد واریز کنید. حتماً واریز را از همان کارت ثبت‌شده انجام دهید.",
    },
  ],
};

const PAYA_SCHEDULE = [
  {
    title: "روزهای غیر تعطیل",
    body: "ثبت پیش از ۱۳ ظهر: ساعت ۱۳:۴۵ همان روز · ثبت پیش از ۱۸:۰۰ عصر: ساعت ۱۸:۴۵ همان روز · ثبت پس از ساعت ۱۸:۰۰ عصر: ساعت ۱۳:۴۵ روز کاری بعد",
  },
  {
    title: "روزهای تعطیل",
    body: "ساعت ۱۳:۴۵ روز کاری بعد",
  },
] as const;

function getGuideContent(flowKind: DepositFlowKind): GuideContent {
  return flowKind === "card-to-card"
    ? CARD_TO_CARD_GUIDE
    : ACCOUNT_TO_ACCOUNT_GUIDE;
}

export function DepositGuideSheet({
  open,
  onOpenChange,
  flowKind,
}: DepositGuideSheetProps) {
  const guide = getGuideContent(flowKind);

  return (
    <DrawerOrModal
      open={open}
      onOpenChange={onOpenChange}
      title={guide.title}
      dialogContentClassName="max-w-md"
    >
      <div
        className="flex flex-col gap-5 pb-2 text-right text-foreground"
        dir="rtl"
      >
        <p className="text-xs leading-5 text-muted-foreground">{guide.intro}</p>

        <ol className="flex flex-col gap-3">
          {guide.steps.map((step) => (
            <li key={step.title} className="flex flex-col gap-1">
              <p className="text-xs font-bold text-foreground">{step.title}</p>
              <p className="text-xs leading-5 text-muted-foreground">
                {step.body}
              </p>
            </li>
          ))}
        </ol>

        {flowKind === "account-to-account" ? (
          <div className="flex flex-col gap-2 rounded-xl bg-muted/50 p-3">
            <p className="text-xs font-bold text-foreground">زمان‌بندی پایا</p>
            {PAYA_SCHEDULE.map((row) => (
              <div key={row.title} className="flex flex-col gap-0.5">
                <p className="text-[11px] font-medium text-foreground">
                  {row.title}
                </p>
                <p className="text-[11px] leading-5 text-muted-foreground">
                  {row.body}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs leading-5 text-muted-foreground">
            پس از واریز، کیف پول شما حداکثر طی 10 دقیقه شارژ می‌شود. در صورت
            تأخیر بیش از ۳۰ دقیقه، لطفاً با پشتیبانی تماس بگیرید.
          </p>
        )}

        <Button
          className="h-10 w-full"
          onClick={() => onOpenChange(false)}
          data-attr="deposit-fiat-guide-sheet-btn-close-guide"
          id="deposit-fiat-guide-sheet-btn-close-guide"
        >
          متوجه شدم
        </Button>
      </div>
    </DrawerOrModal>
  );
}
