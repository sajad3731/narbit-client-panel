"use client";

import { DrawerOrModal } from "@/components/drawer-or-modal";
import { Button } from "@narbit/uikit";
import { X } from "lucide-react";
import { messages } from "../_data/messages";

const TagTipModal = ({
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
      title={
        <div className="flex w-full items-center justify-between">
          <div className="text-xl font-bold text-foreground">
            {messages.tagTip.title}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-6! w-6! items-center justify-center border-none! text-foreground transition-colors outline-none"
            aria-label={messages.close}
            autoFocus={false}
            data-attr="deposit-crypto-tag-tip-close-btn-close-tag-tip"
            id="deposit-crypto-tag-tip-close-btn-close-tag-tip"
          >
            <X className="h-6 w-6" />
          </button>
        </div>
      }
      showCloseButton={false}
    >
      <div className="w-full">
        <p className="w-full text-sm font-medium text-foreground">
          {messages.tagTip.body1}
        </p>
        <p className="mt-6 w-full text-sm font-medium text-foreground">
          {messages.tagTip.body2}
        </p>

        <Button
          variant={"outline"}
          size={"lg"}
          className="mt-6 w-full"
          onClick={onClose}
          data-attr="deposit-crypto-tag-tip-confirm-btn-dismiss-tag-tip"
          id="deposit-crypto-tag-tip-confirm-btn-dismiss-tag-tip"
        >
          {messages.tagTip.gotIt}
        </Button>
      </div>
    </DrawerOrModal>
  );
};

export default TagTipModal;
