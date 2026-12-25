"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import { WalletDepositTypeModal } from "./wallet-deposit-type-modal";
import { WalletWithdrawTypeModal } from "./wallet-withdraw-type-modal";

interface WalletTransferTypeModalControls {
  open: () => void;
  close: () => void;
  isOpen: boolean;
}

interface WalletTransferTypeContextValue {
  deposit: WalletTransferTypeModalControls;
  withdraw: WalletTransferTypeModalControls;
}

const WalletTransferTypeContext =
  createContext<WalletTransferTypeContextValue | null>(null);

export function WalletTransferTypeProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [depositOpen, setDepositOpen] = useState(false);
  const [withdrawOpen, setWithdrawOpen] = useState(false);

  const openDeposit = useCallback(() => {
    setWithdrawOpen(false);
    setDepositOpen(true);
  }, []);

  const closeDeposit = useCallback(() => {
    setDepositOpen(false);
  }, []);

  const openWithdraw = useCallback(() => {
    setDepositOpen(false);
    setWithdrawOpen(true);
  }, []);

  const closeWithdraw = useCallback(() => {
    setWithdrawOpen(false);
  }, []);

  const value = useMemo(
    () => ({
      deposit: {
        open: openDeposit,
        close: closeDeposit,
        isOpen: depositOpen,
      },
      withdraw: {
        open: openWithdraw,
        close: closeWithdraw,
        isOpen: withdrawOpen,
      },
    }),
    [
      depositOpen,
      withdrawOpen,
      openDeposit,
      closeDeposit,
      openWithdraw,
      closeWithdraw,
    ]
  );

  return (
    <WalletTransferTypeContext.Provider value={value}>
      {children}
      <WalletDepositTypeModal
        open={depositOpen}
        onOpenChange={setDepositOpen}
      />
      <WalletWithdrawTypeModal
        open={withdrawOpen}
        onOpenChange={setWithdrawOpen}
      />
    </WalletTransferTypeContext.Provider>
  );
}

function useWalletTransferType(): WalletTransferTypeContextValue {
  const context = useContext(WalletTransferTypeContext);
  if (!context) {
    throw new Error(
      "useWalletDepositTypeModal / useWalletWithdrawTypeModal must be used within WalletTransferTypeProvider"
    );
  }
  return context;
}

export function useWalletDepositTypeModal(): WalletTransferTypeModalControls {
  return useWalletTransferType().deposit;
}

export function useWalletWithdrawTypeModal(): WalletTransferTypeModalControls {
  return useWalletTransferType().withdraw;
}
