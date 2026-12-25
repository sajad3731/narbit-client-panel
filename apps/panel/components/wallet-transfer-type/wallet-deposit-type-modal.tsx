"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { getApiRouterTypeWALLETGetDepositOptionsQueryOptions } from "@narbit/data";
import { DrawerOrModal } from "@/components/drawer-or-modal";
import { useFiatDepositMethodModal } from "@/components/fiat-deposit-method";
import { FeatureGate, FeatureBadge } from "@/components/features";
import { useProfileUser } from "@/components/profile";
import { Bitcoin } from "lucide-react";
import { TomanIcon } from "@narbit/uikit";

interface WalletDepositTypeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function WalletDepositTypeModal({
  open,
  onOpenChange,
}: WalletDepositTypeModalProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { userUuid } = useProfileUser();
  const { open: openFiatDepositMethodModal } = useFiatDepositMethodModal();

  function handleNavigate(path: string) {
    onOpenChange(false);
    router.push(path);
  }

  function handleFiatDeposit() {
    onOpenChange(false);
    openFiatDepositMethodModal();
  }

  function prefetchCryptoDepositOptions() {
    if (!userUuid) return;
    void queryClient.prefetchQuery(
      getApiRouterTypeWALLETGetDepositOptionsQueryOptions(userUuid)
    );
  }

  return (
    <DrawerOrModal open={open} onOpenChange={onOpenChange} title="واریز">
      <div className="grid grid-cols-2 gap-3 py-2">
        {/* واریز تومان — right side in RTL */}
        <FeatureGate feature="DEPOSIT_FIAT">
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
                  واریز تومان
                  {badge ? <FeatureBadge badge={badge} /> : null}
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFiatDeposit}
                data-attr="deposit-type-modal-btn-start-fiat-deposit"
                id="deposit-type-modal-btn-start-fiat-deposit"
                className="flex flex-col items-center gap-2 rounded-xl border-border bg-primary-foreground p-5 transition-colors hover:border-orange-500 hover:bg-orange-500/10"
              >
                <TomanIcon className="size-8 text-orange-500" />
                <span className="text-sm font-medium text-muted-foreground">
                  واریز تومان
                  {badge ? <FeatureBadge badge={badge} /> : null}
                </span>
              </button>
            )
          }
        </FeatureGate>

        {/* واریز رمزارز — left side in RTL */}
        <FeatureGate feature="DEPOSIT_CRYPTO">
          {({ displayType, badge }) =>
            displayType === "DISABLED" ? (
              <button
                type="button"
                className="flex cursor-not-allowed flex-col items-center gap-2 rounded-xl bg-primary-foreground p-5 opacity-50 transition-colors"
                disabled
                aria-disabled
              >
                <Bitcoin className="size-8 text-orange-500" />
                <span className="text-sm font-medium text-muted-foreground">
                  واریز رمزارز
                  {badge ? <FeatureBadge badge={badge} /> : null}
                </span>
              </button>
            ) : (
              <button
                type="button"
                onMouseEnter={prefetchCryptoDepositOptions}
                onFocus={prefetchCryptoDepositOptions}
                onClick={() => handleNavigate("/deposit/crypto")}
                data-attr="deposit-type-modal-btn-start-crypto-deposit"
                id="deposit-type-modal-btn-start-crypto-deposit"
                className="flex flex-col items-center gap-2 rounded-xl border-border bg-primary-foreground p-5 transition-colors hover:border-orange-500 hover:bg-orange-500/10"
              >
                <Bitcoin className="size-8 text-orange-500" />
                <span className="text-sm font-medium text-muted-foreground">
                  واریز رمزارز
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
