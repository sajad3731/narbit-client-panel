"use client";

import { useCallback, useEffect, useState } from "react";
import { isMobileApp } from "@/lib/auth/mobile-bridge";
import { useIsClient } from "./use-is-client";
import { isIosSafari, isStandalone } from "./environment";

const SNOOZE_KEY = "narbit_pwa_install_snoozed_until";
const SNOOZE_MS = 14 * 24 * 60 * 60 * 1000;

/** Not in lib.dom yet — Chromium-only, and deliberately non-standard. */
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export interface InstallPromptState {
  /** Chromium can show the native install dialog. */
  canPrompt: boolean;
  /** iOS Safari: no event exists, so the UI must explain Share → Add to Home Screen. */
  isIosSafari: boolean;
  /** Either surface should be shown right now. */
  shouldShow: boolean;
  /** Fire the native dialog. Resolves once the user has chosen. */
  promptInstall: () => Promise<void>;
  /** Hide for 14 days. */
  snooze: () => void;
}

function isSnoozed(): boolean {
  try {
    const until = localStorage.getItem(SNOOZE_KEY);
    return until !== null && Date.now() < Number(until);
  } catch {
    return false;
  }
}

/**
 * Add-to-home-screen prompting.
 *
 * Suppressed entirely inside the React Native WebView: the panel is already
 * running in an installed app there, and offering to "install" it is nonsense.
 * Also suppressed once running standalone, and for 14 days after a dismissal —
 * an install nag on a financial app reads as a scam if it keeps reappearing.
 */
export function useInstallPrompt(): InstallPromptState {
  const isClient = useIsClient();
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(
    null
  );
  // Only user/browser *events* move state here — dismissing, and the browser
  // reporting a completed install. Everything else is derived during render.
  const [closed, setClosed] = useState(false);

  // Derived, not stored: these are constants of the environment, so computing
  // them per render is both cheaper and simpler than syncing them into state.
  const iosSafari = isClient && isIosSafari();
  const eligible =
    isClient && !closed && !isMobileApp() && !isStandalone() && !isSnoozed();

  useEffect(() => {
    if (!eligible) return;

    const onBeforeInstallPrompt = (event: Event) => {
      // Without preventDefault Chromium shows its own mini-infobar and never
      // hands us the event, so the in-app CTA could never work.
      event.preventDefault();
      setDeferred(event as BeforeInstallPromptEvent);
    };

    const onInstalled = () => {
      setDeferred(null);
      setClosed(true);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstallPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstallPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, [eligible]);

  const snooze = useCallback(() => {
    setClosed(true);
    setDeferred(null);
    try {
      localStorage.setItem(SNOOZE_KEY, String(Date.now() + SNOOZE_MS));
    } catch {
      // Storage unavailable — it reappears next visit. Acceptable.
    }
  }, []);

  const promptInstall = useCallback(async () => {
    if (!deferred) return;
    await deferred.prompt();
    await deferred.userChoice;
    // The event is single-use; Chromium fires a fresh one if still eligible.
    setDeferred(null);
    setClosed(true);
  }, [deferred]);

  return {
    canPrompt: deferred !== null,
    isIosSafari: iosSafari,
    shouldShow: eligible && (deferred !== null || iosSafari),
    promptInstall,
    snooze,
  };
}
