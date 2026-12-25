"use client";

/**
 * One-time "set up a passkey" nudge after a password sign-in.
 *
 * Mounted in the root providers because the landing page is not fixed
 * (`?redirect=`, a staged redirect, or verification onboarding). Opens when
 * every gate holds: a password sign-in is pending in this tab and the nudge
 * has never shown on this browser (`lib/passkey/nudge.ts`), the session is
 * authenticated and off the `(auth)` routes, `PROFILE_PASSKEY` is visible,
 * the device has a platform authenticator, and this account has no passkey
 * hint here already. Recorded as seen the moment it opens.
 */

import React, { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Button } from "@narbit/uikit";
import { Fingerprint, KeyRound, ShieldCheck, Zap } from "lucide-react";
import { DrawerOrModal } from "@/components/drawer-or-modal";
import { useAuthStore } from "@/lib/auth";
import { isAuthRoute } from "@/lib/api/routes";
import {
  dismissPasskeyNudge,
  markPasskeyNudgeSeen,
  passkeyMessages as m,
  trackPasskey,
  usePasskeyAvailability,
  usePasskeyNudge,
  usePasskeyStore,
} from "@/lib/passkey";

const PASSKEYS_PATH = "/profile/security/passkeys";

const POINTS = [
  { key: "biometric", icon: Fingerprint, label: m.hero.biometricTitle },
  { key: "phishing", icon: ShieldCheck, label: m.hero.phishingTitle },
  { key: "fast", icon: Zap, label: m.hero.fastTitle },
] as const;

export function PasskeyNudge() {
  const router = useRouter();
  const pathname = usePathname();
  const isPending = usePasskeyNudge();
  const isInitialized = useAuthStore((s) => s.isInitialized);
  const isLoading = useAuthStore((s) => s.isLoading);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const userUuid = useAuthStore((s) => s.user?.id ?? null);
  const availability = usePasskeyAvailability();
  const hasHintForUser = usePasskeyStore((s) =>
    userUuid ? s.hints[userUuid] !== undefined : false
  );

  const isOpen =
    isPending &&
    isInitialized &&
    !isLoading &&
    isAuthenticated &&
    userUuid !== null &&
    !isAuthRoute(pathname ?? "") &&
    !availability.isLoading &&
    availability.isAvailable &&
    !hasHintForUser;

  // "Once" means once it has opened, not once it was answered: a reload or an
  // app switch while it is up still counts.
  useEffect(() => {
    if (!isOpen) return;
    markPasskeyNudgeSeen();
    trackPasskey("passkey_nudge_shown");
  }, [isOpen]);

  const handleSetup = () => {
    trackPasskey("passkey_nudge_accepted");
    dismissPasskeyNudge();
    router.push(PASSKEYS_PATH);
  };

  const handleLater = () => {
    trackPasskey("passkey_nudge_dismissed");
    dismissPasskeyNudge();
  };

  return (
    <DrawerOrModal
      open={isOpen}
      onOpenChange={(next) => {
        if (!next) handleLater();
      }}
      dialogContentClassName="max-w-[382px]"
      onOpenAutoFocus={(event) => event.preventDefault()}
    >
      <div
        className="flex flex-col items-center gap-5 overflow-hidden pt-8 text-center motion-safe:animate-in motion-safe:duration-200 motion-safe:fade-in-0"
        dir="rtl"
      >
        <div className="relative">
          <div
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-1/2 size-32 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(255,92,0,0.2),transparent)]"
          />
          <div className="relative flex size-16 items-center justify-center rounded-2xl bg-orange-500/10">
            <KeyRound
              className="size-8 text-orange-600"
              strokeWidth={1.5}
              aria-hidden
            />
          </div>
        </div>
        <div className="relative flex flex-col gap-2">
          <h2 className="text-lg font-bold tracking-[-0.4px] text-foreground">
            {m.nudge.title}
          </h2>
          <p className="max-w-[300px] text-sm leading-6 text-pretty text-muted-foreground">
            {m.nudge.description}
          </p>
        </div>
        <ul className="flex w-full flex-col gap-2 rounded-2xl border border-border/60 bg-card p-3 text-start">
          {POINTS.map(({ key, icon: Icon, label }) => (
            <li key={key} className="flex items-center gap-3 text-xs">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-muted">
                <Icon className="size-3.5 text-muted-foreground" aria-hidden />
              </span>
              <span className="font-medium text-foreground">{label}</span>
            </li>
          ))}
        </ul>
        <div className="flex w-full flex-col gap-2">
          <Button
            type="button"
            size="lg"
            className="h-12 w-full text-base font-semibold"
            onClick={handleSetup}
            data-attr="passkey-nudge-btn-setup"
            id="passkey-nudge-btn-setup"
          >
            {m.nudge.cta}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="lg"
            className="h-11 w-full text-sm font-medium text-muted-foreground"
            onClick={handleLater}
            data-attr="passkey-nudge-btn-later"
            id="passkey-nudge-btn-later"
          >
            {m.nudge.later}
          </Button>
        </div>
      </div>
    </DrawerOrModal>
  );
}
