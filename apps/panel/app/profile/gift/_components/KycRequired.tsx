import { DrawerOrModal } from "@/components/drawer-or-modal";
import { Button } from "@narbit/uikit";
import { ChevronLeft, ShieldAlert } from "lucide-react";
import Link from "next/link";
import React from "react";

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

const KycRequired = ({ isOpen, onClose }: Props) => {
  return (
    <DrawerOrModal
      open={isOpen}
      onOpenChange={onClose}
      dismissible={false}
      dialogContentClassName="w-[370px]"
    >
      <div className="relative mx-auto flex h-full flex-col items-center justify-center gap-4 overflow-hidden rounded-lg bg-background pt-10 text-center">
        <ShieldAlert className="h-10 w-10 stroke-1 text-muted-foreground" />
        <div className="flex min-w-0 flex-col items-center gap-1">
          <p className="text-xl font-semibold text-foreground">
            نیاز به احراز هویت
          </p>
          <p className="text-xs font-medium text-muted-foreground">
            شما برای دسترسی به این بخش نیاز به احراز هویت دارید.
          </p>
        </div>
        <Button className="mx-auto mt-6 flex w-full gap-1" size={"lg"} asChild>
          <Link
            href="/verification/level1/onboarding"
            data-attr="profile-gift-kyc-required-link-start-verification"
            id="profile-gift-kyc-required-link-start-verification"
          >
            شروع احراز هویت
            <ChevronLeft className="h-4 w-4 stroke-1 text-foreground" />
          </Link>
        </Button>
      </div>
    </DrawerOrModal>
  );
};

export default KycRequired;
