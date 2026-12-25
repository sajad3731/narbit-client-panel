"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { getApiRouterTypeCRYPTOGetWithdrawOptionsQueryOptions } from "@narbit/data";
import { Bitcoin } from "lucide-react";
import { DrawerOrModal } from "@/components/drawer-or-modal";
import { FeatureGate, FeatureBadge } from "@/components/features";
import { useProfileUser } from "@/components/profile";
import { TomanIcon } from "@narbit/uikit";

interface WalletWithdrawTypeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function WalletWithdrawTypeModal({
  open,
  onOpenChange,
}: WalletWithdrawTypeModalProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { userUuid } = useProfileUser();

  function handleNavigate(path: string) {
    onOpenChange(false);
    router.push(path);
  }

  function prefetchCryptoWithdrawOptions() {
    if (!userUuid) return;
    void queryClient.prefetchQuery(
      getApiRouterTypeCRYPTOGetWithdrawOptionsQueryOptions(userUuid)
    );
  }

  return (
    <DrawerOrModal open={open} onOpenChange={onOpenChange} title="برداشت">
      <div className="grid grid-cols-2 gap-3 py-2">
        {/* برداشت تومان — right side in RTL */}
        <FeatureGate feature="WITHDRAWAL_FIAT">
          {({ displayType, badge }) =>
            displayType === "DISABLED" ? (
              <button
                type="button"
                className="flex cursor-not-allowed flex-col items-center gap-2 rounded-xl bg-primary-foreground p-5 opacity-50 transition-colors"
                disabled
                aria-disabled
              >
                <TomanIcon className="size-8 text-orange-500" />
                <span className="text-sm font-medium text-muted-foreground">
                  برداشت تومان
                  {badge ? <FeatureBadge badge={badge} /> : null}
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleNavigate("/withdraw/fiat")}
                data-attr="withdraw-type-modal-btn-start-fiat-withdraw"
                id="withdraw-type-modal-btn-start-fiat-withdraw"
                className="flex flex-col items-center gap-2 rounded-xl bg-primary-foreground p-5 transition-colors hover:border-orange-500 hover:bg-orange-500/10"
              >
                <TomanIcon className="size-8 text-orange-500" />
                <span className="text-sm font-medium text-muted-foreground">
                  برداشت تومان
                </span>
              </button>
            )
          }
        </FeatureGate>

        {/* برداشت رمزارز — left side in RTL */}
        <FeatureGate feature="WITHDRAWAL_CRYPTO">
          {({ displayType, badge }) =>
            displayType === "DISABLED" ? (
              <button
                type="button"
                className="flex cursor-not-allowed flex-col items-center gap-2 rounded-xl bg-primary-foreground p-5 opacity-50 transition-colors"
                disabled
                aria-disabled
              >
                <Bitcoin className="h-8! w-8! text-orange-500" />
                <span className="text-sm font-medium text-muted-foreground">
                  برداشت رمزارز
                  {badge ? <FeatureBadge badge={badge} /> : null}
                </span>
              </button>
            ) : (
              <button
                type="button"
                onMouseEnter={prefetchCryptoWithdrawOptions}
                onFocus={prefetchCryptoWithdrawOptions}
                onClick={() => handleNavigate("/withdraw/crypto")}
                data-attr="withdraw-type-modal-btn-start-crypto-withdraw"
                id="withdraw-type-modal-btn-start-crypto-withdraw"
                className="flex flex-col items-center gap-2 rounded-xl bg-primary-foreground p-5 transition-colors hover:border-orange-500 hover:bg-orange-500/10"
              >
                <Bitcoin className="h-8! w-8! text-orange-500" />
                <span className="text-sm font-medium text-muted-foreground">
                  برداشت رمزارز
                  {badge ? <FeatureBadge badge={badge} /> : null}
                </span>
              </button>
            )
          }
        </FeatureGate>
      </div>
    </DrawerOrModal>
  );
}
