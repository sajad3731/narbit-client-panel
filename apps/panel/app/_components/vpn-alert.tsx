"use client";

/**
 * "You seem to be on a VPN" warning, as a bottom sheet on mobile and a dialog
 * from `sm` up.
 *
 * Purely advisory: Iranian bank gateways and some upstreams reject foreign
 * exit IPs, so a user on a VPN gets slow pages or failed payments and has no
 * idea why. This tells them. It gates nothing — every flow behaves exactly
 * the same whether or not it is showing (see `lib/vpn/use-vpn-status.ts`).
 *
 * "Got it" hides it for the rest of the tab's session (sessionStorage).
 * Closing it any other way (overlay, swipe, Escape) only hides it until the
 * next load.
 *
 * Waits for auth to settle so it never opens over the guards' loading
 * fallback: that fallback is still hydrating, and the dialog's `aria-hidden`
 * on it causes a hydration mismatch.
 */
import React from "react";
import faVpn from "@narbit/i18n/locales/fa/panel/vpn.json";
import { Button } from "@narbit/uikit";
import { DrawerOrModal } from "@/components/drawer-or-modal";
import { useAuthStore } from "@/lib/auth";
import { useVpnStatus } from "@/lib/vpn";
import { VpnIllustration } from "./vpn-illustration";

export function VpnAlert() {
  const { showAlert, dismiss, close } = useVpnStatus();
  const isInitialized = useAuthStore((s) => s.isInitialized);
  const isLoading = useAuthStore((s) => s.isLoading);
  const authReady = isInitialized && !isLoading;

  return (
    <DrawerOrModal
      open={showAlert && authReady}
      onOpenChange={(open) => {
        if (!open) close();
      }}
      title={faVpn.title}
      hideTitle
      showCloseButton={false}
      dialogContentClassName="max-w-md gap-0 p-5"
      drawerContentClassName="pb-[calc(1rem+env(safe-area-inset-bottom))]"
    >
      <VpnIllustration />
      <div className="mt-5 flex flex-col items-center gap-1 text-center">
        <p
          aria-hidden="true"
          className="text-xl font-bold tracking-tight text-foreground"
        >
          {faVpn.title}
        </p>
        <p className="text-xs leading-5 font-medium text-muted-foreground">
          {faVpn.description}
        </p>
      </div>
      {/* Wrapped: the dialog hides its direct-child buttons when `showCloseButton` is off. */}
      <div className="mt-6">
        <Button
          size="lg"
          className="h-14 w-full"
          onClick={dismiss}
          data-attr="vpn-alert-btn-confirm"
          id="vpn-alert-btn-confirm"
        >
          {faVpn.confirm}
        </Button>
      </div>
    </DrawerOrModal>
  );
}
