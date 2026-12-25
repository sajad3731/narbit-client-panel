import { DrawerOrModal } from "@/components/drawer-or-modal";
import { Button } from "@narbit/uikit";
import { LockKeyhole } from "lucide-react";
import { messages } from "../_data/messages";

/**
 * Withdrawal restriction gate. Not dismissible: while the restriction holds,
 * the only way out is the "back to dashboard" action (`onClose`).
 */
const WithdrawalLimit = ({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) => {
  return (
    <DrawerOrModal
      open={isOpen}
      onOpenChange={() => {}}
      dismissible={false}
      dialogContentClassName="max-w-[370px]"
      title=""
      showCloseButton={false}
    >
      <div className="flex w-full flex-col items-center">
        <LockKeyhole className="h-10! w-10! text-muted-foreground" />
        {/* Static placeholder — the API exposes no unlock timestamp yet. */}
        <div className="mt-2 text-xl font-bold text-muted-foreground">
          {messages.limit.countdown}
        </div>
        <div className="mt-4 text-xl font-bold text-primary">
          {messages.limit.title}
        </div>
        <p className="mt-2 max-w-[260px] text-center text-xs font-medium text-muted-foreground">
          {messages.limit.body}
        </p>
        <Button
          variant={"outline"}
          className="mt-6 w-full"
          onClick={onClose}
          data-attr="withdraw-crypto-limit-modal-btn-dismiss-limit-info"
          id="withdraw-crypto-limit-modal-btn-dismiss-limit-info"
        >
          {messages.limit.backToDashboard}
        </Button>
      </div>
    </DrawerOrModal>
  );
};

export default WithdrawalLimit;
