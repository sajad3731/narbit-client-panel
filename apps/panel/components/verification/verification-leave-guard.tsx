"use client";

import React, { createContext, useContext } from "react";
import { usePathname } from "next/navigation";
import { Button } from "@narbit/uikit";
import { DrawerOrModal } from "@/components/drawer-or-modal";
import { useLeaveConfirmation } from "@/hooks/use-leave-confirmation";
import { normalizePath, readStack } from "@/lib/back-stack/stack";

type VerificationLeaveContextValue = {
  requestLeave: () => void;
};

const VerificationLeaveContext =
  createContext<VerificationLeaveContextValue | null>(null);

export function useVerificationLeave() {
  const ctx = useContext(VerificationLeaveContext);
  if (!ctx) {
    throw new Error(
      "useVerificationLeave must be used within VerificationLeaveGuard"
    );
  }
  return ctx;
}

/** Optional: pages outside the guard can no-op. */
export function useVerificationLeaveOptional() {
  return useContext(VerificationLeaveContext);
}

function isVerificationResultPath(pathname: string) {
  return /\/verification\/level[12]\/result(?:\/|$)/.test(pathname);
}

function isVerificationStepPath(path: string) {
  return /^\/verification\/level[12](?:\/|$)/.test(normalizePath(path));
}

/**
 * Where the user was before entering the KYC steps: the latest back-stack
 * entry outside `/verification/level1|2`. Read at leave time, since the stack
 * keeps growing while the user moves through the steps.
 */
function resolveVerificationExitHref(): string {
  const stack = readStack();
  if (stack.length === 0) return "/";
  for (let i = stack.length - 1; i >= 0; i--) {
    const entry = stack[i];
    if (entry && !isVerificationStepPath(entry)) return entry;
  }
  return "/verification";
}

/**
 * Traps browser Back + provides `requestLeave` for "لغو فرایند".
 * Confirm → the page the user entered verification from (see
 * `resolveVerificationExitHref`). Only the level 1/2 steps are guarded: the
 * `/verification` levels overview is not a flow, so its Back leaves freely,
 * and result pages are excluded.
 */
export function VerificationLeaveGuard({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname() ?? "";
  const enabled =
    isVerificationStepPath(pathname) && !isVerificationResultPath(pathname);
  const { isOpen, setIsOpen, requestLeave, confirmLeave, cancelLeave } =
    useLeaveConfirmation({
      exitHref: resolveVerificationExitHref,
      enabled,
    });

  return (
    <VerificationLeaveContext.Provider value={{ requestLeave }}>
      {children}
      <DrawerOrModal
        open={isOpen}
        onOpenChange={(open) => {
          if (!open) cancelLeave();
          else setIsOpen(true);
        }}
        title="انصراف از احراز هویت"
        dialogContentClassName="max-w-[360px]"
      >
        <div className="mt-2 space-y-6" dir="rtl">
          <p className="text-xs text-foreground">
            آیا از انصراف احراز هویت اطمینان دارید؟
          </p>
          <div className="flex flex-col gap-2">
            <Button
              type="button"
              className="w-full"
              variant="destructive"
              onClick={confirmLeave}
              data-attr="kyc-leave-guard-btn-confirm-leave"
              id="kyc-leave-guard-btn-confirm-leave"
            >
              انصراف
            </Button>
            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={cancelLeave}
              data-attr="kyc-leave-guard-btn-cancel-leave"
              id="kyc-leave-guard-btn-cancel-leave"
            >
              بازگشت
            </Button>
          </div>
        </div>
      </DrawerOrModal>
    </VerificationLeaveContext.Provider>
  );
}
