import { DrawerOrModal } from "@/components/drawer-or-modal";
import { Button } from "@narbit/uikit";
import { ChevronLeft, ShieldAlert } from "lucide-react";
import Link from "next/link";
import { messages } from "../_data/messages";

const KycNeededModal = ({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) => {
  return (
    <DrawerOrModal
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      dialogContentClassName="max-w-[370px]"
      showCloseButton={false}
    >
      <div className="flex w-full flex-col items-center">
        <ShieldAlert className="h-10 w-10 stroke-1 text-muted-foreground" />
        <div className="mt-4 text-xl font-bold text-primary">
          {messages.kyc.title}
        </div>
        <p className="mt-1 max-w-[170px] text-center text-xs font-medium text-muted-foreground">
          {messages.kyc.body}
        </p>

        <Link
          href={"/verification/level1/onboarding"}
          className="mt-8 w-full"
          data-attr="withdraw-crypto-kyc-needed-modal-link-start-verification"
          id="withdraw-crypto-kyc-needed-modal-link-start-verification"
        >
          <Button className="w-full">
            {messages.kyc.cta}
            <ChevronLeft className="h-4 w-4" />
          </Button>
        </Link>
      </div>
    </DrawerOrModal>
  );
};

export default KycNeededModal;
