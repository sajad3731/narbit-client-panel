"use client";

/**
 * Single mount point for every PWA behaviour: service worker registration and
 * update prompting, the server-driven release gate, the offline banner, and the
 * install CTA.
 *
 * Mounted inside `Providers` (below `UIKitProvider`, so `sonner` and the drawer
 * primitives are available). Renders nothing of its own beyond the three child
 * surfaces.
 *
 * Inert inside the React Native WebView. The native shell owns its own update
 * and install story there, and a web "reload for the new version" toast layered
 * on top of a native app the user cannot update from the web is just confusing.
 */

import React, { useEffect, useRef } from "react";
import { toast } from "sonner";
import { Button } from "@narbit/uikit";
import faPwa from "@narbit/i18n/locales/fa/panel/pwa.json";
import { DrawerOrModal } from "@/components/drawer-or-modal";
import { isMobileApp } from "@/lib/auth/mobile-bridge";
import { useIsClient } from "@/lib/pwa/use-is-client";
import { useServiceWorker } from "@/lib/pwa/use-service-worker";
import { useAppUpdate } from "@/lib/pwa/use-app-update";
import { OfflineBanner } from "./offline-banner";

/** Stable id so repeated renders replace the toast instead of stacking copies. */
const UPDATE_TOAST_ID = "pwa-update-available";

function UpdateSurfaces() {
  const { updateReady, applyUpdate } = useServiceWorker();
  const { kind, message, link, dismiss } = useAppUpdate();
  const promptedRef = useRef(false);

  // A new build is installed and waiting. Prompt rather than reload: someone
  // may be part-way through a withdraw form, and swapping the controller out
  // from under them would discard it. It applies on the next cold start anyway.
  useEffect(() => {
    if (!updateReady || promptedRef.current) return;
    promptedRef.current = true;

    toast(faPwa.updateAvailable, {
      id: UPDATE_TOAST_ID,
      duration: Infinity,
      action: {
        label: faPwa.updateAction,
        onClick: applyUpdate,
      },
    });
  }, [updateReady, applyUpdate]);

  const handleServerUpdate = () => {
    if (link) {
      window.location.href = link;
      return;
    }
    window.location.reload();
  };

  // Server says this build is no longer acceptable. `dismissible={false}` is
  // the point of FORCE_UPDATE — no escape, no overlay click, no close button —
  // and DrawerOrModal already implements exactly that for money confirmations.
  if (kind === "force") {
    return (
      <DrawerOrModal
        open
        onOpenChange={() => {}}
        title={faPwa.updateForceTitle}
        dismissible={false}
      >
        <div className="space-y-4 px-4 pb-6">
          <p className="text-sm font-medium text-muted-foreground">
            {message ?? faPwa.updateForceDescription}
          </p>
          <Button
            className="w-full"
            onClick={handleServerUpdate}
            data-attr="pwa-force-update-btn-apply-update"
            id="pwa-force-update-btn-apply-update"
          >
            {faPwa.updateForceAction}
          </Button>
        </div>
      </DrawerOrModal>
    );
  }

  if (kind === "optional") {
    return (
      <div className="flex items-center justify-center gap-3 bg-secondary px-4 py-2 text-xs font-medium text-secondary-foreground">
        <span>{message ?? faPwa.updateOptionalTitle}</span>
        <Button
          size="sm"
          variant="default"
          onClick={handleServerUpdate}
          data-attr="pwa-optional-update-btn-apply-update"
          id="pwa-optional-update-btn-apply-update"
        >
          {faPwa.updateOptionalAction}
        </Button>
        <Button
          size="sm"
          variant="ghost"
          onClick={dismiss}
          data-attr="pwa-optional-update-btn-dismiss-update"
          id="pwa-optional-update-btn-dismiss-update"
        >
          {faPwa.dismiss}
        </Button>
      </div>
    );
  }

  return null;
}

export function PwaProvider() {
  // Derived during render rather than assigned from an effect: `isMobileApp()`
  // reads a flag the WebView injects before hydration, and `useIsClient` gives
  // a server snapshot of `false` so the markup still matches on first paint.
  const isClient = useIsClient();
  if (!isClient || isMobileApp()) return null;

  return (
    <>
      <OfflineBanner />
      <UpdateSurfaces />
      {/*
        Install prompt (the A2HS card + iOS Share sheet) is disabled for now.
        `InstallPrompt` and `useInstallPrompt` are left intact — re-enable by
        restoring the element below.

        Not rendering it also stops `useInstallPrompt` from running, so nothing
        calls `preventDefault()` on `beforeinstallprompt` any more and Chrome's
        own native install affordance behaves normally again.
      */}
    </>
  );
}
