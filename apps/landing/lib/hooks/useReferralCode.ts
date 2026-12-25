"use client";

import { useEffect, useSyncExternalStore } from "react";
import {
  REFERRAL_CHANGE_EVENT,
  captureReferralFromUrl,
  readReferralCode,
  withReferral,
} from "@/lib/utils/referral";
import { panelUrl } from "@/lib/utils/panel-links";

function subscribe(onChange: () => void): () => void {
  window.addEventListener(REFERRAL_CHANGE_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(REFERRAL_CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

/** Server snapshot is `null`: links render bare, then gain the code on hydrate. */
export function useReferralCode(): string | null {
  return useSyncExternalStore(subscribe, readReferralCode, () => null);
}

/** Absolute panel signup URL, carrying the stored referral code if any. */
export function useSignupUrl(path = "/signup"): string {
  return withReferral(panelUrl(path), useReferralCode());
}

/** Saves `?referral=` from the landing URL on first load of any page. */
export function useCaptureReferral(): void {
  useEffect(() => {
    captureReferralFromUrl();
  }, []);
}
