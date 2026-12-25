"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@narbit/uikit";
import { ChevronLeft, ShieldAlert } from "lucide-react";
import { DrawerOrModal } from "@/components/drawer-or-modal";

const VERIFICATION_ONBOARDING_PATH = "/verification/level1/onboarding";

interface KycRequiredSheetProps {
  open: boolean;
}

export function KycRequiredSheet({ open }: KycRequiredSheetProps) {
  const router = useRouter();

  return (
    <DrawerOrModal
      open={open}
      onOpenChange={() => {}}
      dismissible={false}
      title=""
      dialogContentClassName="max-w-sm"
    >
      <div className="flex flex-col items-center gap-6 py-4 pb-2" dir="rtl">
        <ShieldAlert
          className="size-10 text-muted-foreground"
          strokeWidth={1}
        />

        <div className="flex flex-col items-center gap-1 text-center">
          <p className="text-xl font-bold tracking-tight text-foreground">
            نیاز به احراز هویت
          </p>
          <p className="max-w-[265px] text-center text-xs leading-5 font-medium text-muted-foreground">
            شما برای دسترسی به این بخش نیاز به احراز هویت دارید.
          </p>
        </div>

        <Button
          size="lg"
          className="h-14 w-full gap-1"
          onClick={() => router.push(VERIFICATION_ONBOARDING_PATH)}
          data-attr="kyc-required-sheet-btn-start-verification"
          id="kyc-required-sheet-btn-start-verification"
        >
          شروع احراز هویت
          <ChevronLeft className="size-4 stroke-1 text-primary-foreground" />
        </Button>
      </div>
    </DrawerOrModal>
  );
}
