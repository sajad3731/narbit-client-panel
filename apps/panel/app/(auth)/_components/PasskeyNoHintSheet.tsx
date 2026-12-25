"use client";

/**
 * Opens when the passkey button is tapped on a browser with no passkey hint.
 * A ceremony here could only fail (nothing is enrolled on this device), so the
 * sheet points to the password form and says where a passkey gets created.
 */

import React, { useRef } from "react";
import { Button } from "@narbit/uikit";
import { KeyRound } from "lucide-react";
import { DrawerOrModal } from "@/components/drawer-or-modal";
import { passkeyMessages as m } from "@/lib/passkey";

interface PasskeyNoHintSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** After the CTA closed the sheet: move the user to the password form. */
  onContinue: () => void;
}

export function PasskeyNoHintSheet({
  open,
  onOpenChange,
  onContinue,
}: PasskeyNoHintSheetProps) {
  // Set by the CTA so the close-focus handler can tell "continue" from a
  // plain dismiss, which keeps the default focus return to the trigger.
  const continuedRef = useRef(false);

  return (
    <DrawerOrModal
      open={open}
      onOpenChange={onOpenChange}
      dialogContentClassName="max-w-[382px]"
      // Nothing in the sheet needs the keyboard.
      onOpenAutoFocus={(event) => event.preventDefault()}
      onCloseAutoFocus={(event) => {
        if (!continuedRef.current) return;
        continuedRef.current = false;
        event.preventDefault();
        onContinue();
      }}
    >
      <div
        className="flex flex-col items-center gap-4 pt-4 text-center motion-safe:animate-in motion-safe:duration-200 motion-safe:fade-in-0"
        dir="rtl"
      >
        <div className="flex size-14 items-center justify-center rounded-2xl bg-orange-500/10">
          <KeyRound
            className="size-7 text-orange-600"
            strokeWidth={1.5}
            aria-hidden
          />
        </div>
        <div className="flex flex-col gap-2">
          <h2 className="text-lg font-bold tracking-[-0.4px] text-foreground">
            {m.login.noHintTitle}
          </h2>
          <p className="max-w-[300px] text-sm leading-6 text-pretty text-muted-foreground">
            {m.login.noHintDescription}
          </p>
        </div>
        <Button
          type="button"
          size="lg"
          className="mt-2 h-12 w-full text-base font-semibold"
          onClick={() => {
            continuedRef.current = true;
            onOpenChange(false);
          }}
          data-attr="auth-signin-passkey-nohint-btn-continue"
          id="auth-signin-passkey-nohint-btn-continue"
        >
          {m.login.noHintCta}
        </Button>
      </div>
    </DrawerOrModal>
  );
}
