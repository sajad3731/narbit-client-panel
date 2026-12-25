"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Button } from "@narbit/uikit";
import {
  getOtcGetTradeQueryKey,
  useOtcCancelLimitOrder,
} from "@narbit/data/hooks/otc";
import { invalidateAfterTrade } from "@/lib/api";
import { SUPPRESS_ERROR_TOAST } from "@/lib/api/query-client";
import { DrawerOrModal } from "@/components/drawer-or-modal";
import { useOfflineGate } from "@/components/offline-gate";
import { otcErrorMessage } from "../otc-helpers";

/** "لغو سفارش" and its confirmation; cancelling releases the blocked funds. */
export function CancelLimitOrderButton({
  userUuid,
  tradeUuid,
}: {
  userUuid: string;
  tradeUuid: string;
}) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const queryClient = useQueryClient();
  const offline = useOfflineGate();
  // The catch below toasts the API's message itself.
  const cancelMut = useOtcCancelLimitOrder(SUPPRESS_ERROR_TOAST);

  const refreshOrder = () => {
    invalidateAfterTrade(queryClient, userUuid);
    void queryClient.invalidateQueries({
      queryKey: getOtcGetTradeQueryKey(userUuid, tradeUuid),
    });
  };

  const handleConfirm = async () => {
    try {
      const res = await cancelMut.mutateAsync({ userUuid, tradeUuid });
      if (res.status === 200) {
        setConfirmOpen(false);
        toast.success("سفارش با موفقیت لغو شد.");
        refreshOrder();
      }
    } catch (e) {
      toast.error(otcErrorMessage(e, "لغو سفارش انجام نشد."));
      // The order may have filled or expired meanwhile (409). Once the refetch
      // shows it is no longer open, this button and its sheet unmount.
      refreshOrder();
    }
  };

  return (
    <>
      <Button
        variant="ghost"
        className="w-full bg-destructive/10 text-destructive hover:bg-destructive/20 hover:text-destructive"
        onClick={() => setConfirmOpen(true)}
        data-attr="trade-detail-cancel-btn-open-cancel-confirm"
        id="trade-detail-cancel-btn-open-cancel-confirm"
      >
        لغو سفارش
      </Button>
      <DrawerOrModal
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="لغو سفارش"
        dialogContentClassName="max-w-[372px]"
        dismissible={!cancelMut.isPending}
      >
        <div className="flex flex-col gap-6 pb-6" dir="rtl">
          <p className="py-4 text-center text-xs font-medium text-muted-foreground">
            آیا از لغو این سفارش مطمئن هستید؟
          </p>
          <div className="flex flex-col gap-2.5">
            <Button
              className="h-12 rounded-xl bg-destructive text-sm font-semibold text-white hover:bg-destructive/90"
              onClick={handleConfirm}
              disabled={cancelMut.isPending || offline.isOffline}
              data-attr="trade-detail-cancel-confirm-btn-confirm-cancel"
              id="trade-detail-cancel-confirm-btn-confirm-cancel"
            >
              {cancelMut.isPending && (
                <Loader2 className="ms-1 size-4 animate-spin" />
              )}
              بله، لغو سفارش
            </Button>
            {offline.notice}
            <Button
              variant="outline"
              className="h-12 rounded-xl text-sm font-semibold"
              onClick={() => setConfirmOpen(false)}
              disabled={cancelMut.isPending}
              data-attr="trade-detail-cancel-confirm-btn-dismiss"
              id="trade-detail-cancel-confirm-btn-dismiss"
            >
              خیر، بازگشت
            </Button>
          </div>
        </div>
      </DrawerOrModal>
    </>
  );
}
