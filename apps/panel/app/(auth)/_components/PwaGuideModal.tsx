"use client";

import { ThemedImage } from "@/app/_components/themed-image";
import { DrawerOrModal } from "@/components/drawer-or-modal";
import { Button } from "@narbit/uikit";
import { useEffect } from "react";
import {
  dismissIosInstallGuide,
  markIosInstallGuideSeen,
  useIosInstallGuide,
} from "@/lib/pwa";

const guideStep = [
  {
    id: "1",
    description: "از منوی پایین مطابق تصویر گزینه‌ها را انتخاب کنید.",
    image: "/assets/images/auth/pwa-guide-1.png",
  },
  {
    id: "2",
    description: "گزینه اشتراک گذاری را انتخاب کنید.",
    image: "/assets/images/auth/pwa-guide-2.png",
  },
  {
    id: "3",
    description:
      "مطابق تصویر گزینه افزودن به خانه را انتخاب و سپس Add را بزنید.",
    image: "/assets/images/auth/pwa-guide-3.png",
  },
];

const PwaGuideModal = () => {
  // iOS Safari, not already installed, not the RN WebView, not shown before.
  // Latched for the page load, so persisting the flag below keeps it open.
  const isOpen = useIosInstallGuide();

  /**
   * "Show once" means once it has been shown — not once it has been dismissed.
   * Recorded as soon as it opens, so leaving without tapping the button (app
   * switch, tab swiped away, reload) still counts.
   */
  useEffect(() => {
    if (!isOpen) return;
    markIosInstallGuideSeen();
    // A field focused before the guide latched open would keep the keyboard up
    // behind the drawer; the auth pages hold their own focus until it closes.
    const active = document.activeElement;
    if (
      active instanceof HTMLElement &&
      active.matches("input, textarea, [contenteditable]")
    ) {
      active.blur();
    }
  }, [isOpen]);

  const onClose = dismissIosInstallGuide;

  return (
    <DrawerOrModal
      open={isOpen}
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
      showCloseButton={false}
      dialogContentClassName="max-w-[360px]"
      // Never move focus into the guide: nothing in it needs the keyboard.
      onOpenAutoFocus={(event) => event.preventDefault()}
      title={
        <div className="flex items-center gap-x-4">
          <ThemedImage
            src="/assets/images/logo.webp"
            alt="Narbit"
            width={24}
            height={24}
            priority
          />
          <div className="text-2xl font-bold text-foreground">
            وب اپلیکیشن ناربیت
          </div>
        </div>
      }
    >
      <div className="w-full pt-6">
        <div className="flex w-full flex-col gap-y-5">
          {guideStep.map((item) => (
            <div key={item.id} className="flex w-full items-center gap-x-3">
              {/* eslint-disable-next-line @next/next/no-img-element -- small static guide screenshots; intrinsic size varies */}
              <img src={item.image} alt="" className="w-[140px] shrink-0" />
              <div className="flex-1">
                <div className="text-xl font-bold text-foreground">
                  {item.id}
                </div>
                <div className="text-xs font-medium text-muted-foreground">
                  {item.description}
                </div>
              </div>
            </div>
          ))}
        </div>
        <Button variant={"outline"} className="mt-6 w-full" onClick={onClose}>
          متوجه شدم
        </Button>
      </div>
    </DrawerOrModal>
  );
};

export default PwaGuideModal;
