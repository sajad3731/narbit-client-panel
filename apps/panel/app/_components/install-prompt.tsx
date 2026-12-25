"use client";

/**
 * Add-to-home-screen CTA.
 *
 * Chromium gets the native install dialog. iOS Safari has no equivalent event,
 * so it gets a sheet explaining the Share → Add to Home Screen path instead —
 * without that branch, iOS users (a large share of the audience here) would see
 * nothing at all.
 *
 * Eligibility, snoozing, and WebView suppression all live in `useInstallPrompt`.
 */

import React, { useState } from "react";
import { Download, Share, X } from "lucide-react";
import { Button } from "@narbit/uikit";
import faPwa from "@narbit/i18n/locales/fa/panel/pwa.json";
import { DrawerOrModal } from "@/components/drawer-or-modal";
import { useInstallPrompt } from "@/lib/pwa/use-install-prompt";

export function InstallPrompt() {
  const { shouldShow, isIosSafari, promptInstall, snooze } = useInstallPrompt();
  const [iosSheetOpen, setIosSheetOpen] = useState(false);

  if (!shouldShow) return null;

  const handleInstall = () => {
    if (isIosSafari) {
      setIosSheetOpen(true);
      return;
    }
    void promptInstall();
  };

  return (
    <>
      <div className="fixed inset-x-0 bottom-0 z-40 p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] md:inset-x-auto md:end-4 md:max-w-sm">
        <div className="rounded-2xl border border-border bg-card p-4 shadow-lg">
          <div className="flex items-start gap-3">
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-card-foreground">
                {faPwa.installTitle}
              </p>
              <p className="mt-1 text-xs font-medium text-muted-foreground">
                {faPwa.installDescription}
              </p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={snooze}
              aria-label={faPwa.dismiss}
              data-attr="pwa-install-prompt-close-btn-dismiss-install-prompt"
              id="pwa-install-prompt-close-btn-dismiss-install-prompt"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          <div className="mt-4 flex gap-2">
            <Button
              className="flex-1"
              onClick={handleInstall}
              data-attr="pwa-install-prompt-btn-install-app"
              id="pwa-install-prompt-btn-install-app"
            >
              {isIosSafari ? (
                <Share className="h-4 w-4" />
              ) : (
                <Download className="h-4 w-4" />
              )}
              {faPwa.installAction}
            </Button>
            <Button
              variant="outline"
              onClick={snooze}
              data-attr="pwa-install-prompt-btn-snooze-install-prompt"
              id="pwa-install-prompt-btn-snooze-install-prompt"
            >
              {faPwa.dismiss}
            </Button>
          </div>
        </div>
      </div>

      <DrawerOrModal
        open={iosSheetOpen}
        onOpenChange={setIosSheetOpen}
        title={faPwa.installIosTitle}
      >
        <ol className="space-y-3 px-4 pb-6 text-sm font-medium text-foreground">
          <li className="flex gap-3">
            <span className="text-muted-foreground">۱.</span>
            <span>{faPwa.installIosStep1}</span>
          </li>
          <li className="flex gap-3">
            <span className="text-muted-foreground">۲.</span>
            <span>{faPwa.installIosStep2}</span>
          </li>
          <li className="flex gap-3">
            <span className="text-muted-foreground">۳.</span>
            <span>{faPwa.installIosStep3}</span>
          </li>
        </ol>
        <div className="px-4 pb-6">
          <Button
            className="w-full"
            onClick={() => {
              setIosSheetOpen(false);
              snooze();
            }}
            data-attr="pwa-install-ios-sheet-btn-dismiss-ios-instructions"
            id="pwa-install-ios-sheet-btn-dismiss-ios-instructions"
          >
            {faPwa.installIosDone}
          </Button>
        </div>
      </DrawerOrModal>
    </>
  );
}
