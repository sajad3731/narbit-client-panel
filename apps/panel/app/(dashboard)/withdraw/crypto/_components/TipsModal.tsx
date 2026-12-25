import { DrawerOrModal } from "@/components/drawer-or-modal";
import { Button } from "@narbit/uikit";
import { Info, X } from "lucide-react";
import { TIPS_MODAL_KEYS } from "../_data/flow-config";
import { messages, t } from "../_data/messages";

const TipsModal = ({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) => {
  return (
    <DrawerOrModal
      open={isOpen}
      onOpenChange={onClose}
      dialogContentClassName="max-w-[370px]"
      title={
        <div className="flex w-full items-center justify-between">
          <div className="text-xl font-bold text-foreground">
            {messages.tips.modalTitle}
          </div>
          <button
            type="button"
            onClick={onClose}
            data-attr="withdraw-crypto-tips-modal-close-btn-close-tips"
            id="withdraw-crypto-tips-modal-close-btn-close-tips"
            className="flex h-6! w-6! items-center justify-center border-none! text-foreground transition-colors outline-none"
            aria-label={messages.close}
            autoFocus={false}
          >
            <X className="h-6 w-6" />
          </button>
        </div>
      }
      showCloseButton={false}
    >
      <div className="w-full">
        <div className="mt-2 flex w-full flex-col items-center gap-y-2">
          {TIPS_MODAL_KEYS.map((key) => (
            <div key={key} className="flex w-full items-center gap-x-2">
              <Info className="h-4 w-4 shrink-0 text-muted-foreground" />
              <div className="text-xs font-normal text-muted-foreground">
                {t(key)}
              </div>
            </div>
          ))}
        </div>
        <Button
          variant={"outline"}
          className="mt-10 w-full"
          onClick={onClose}
          data-attr="withdraw-crypto-tips-modal-btn-dismiss-tips"
          id="withdraw-crypto-tips-modal-btn-dismiss-tips"
        >
          {messages.tips.gotIt}
        </Button>
      </div>
    </DrawerOrModal>
  );
};

export default TipsModal;
