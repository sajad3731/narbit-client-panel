"use client";

import { useMemo } from "react";
import { decimalize } from "@narbit/utils";
import { AccountType, CurrencyType } from "@narbit/data/model";
import { useLedgerGetUserBalanceNormalized } from "@narbit/data/hooks";
import { getLedgerGetUserBalanceQueryKey } from "@narbit/data/hooks/ledger";
import { useMockWalletDebit } from "@narbit/data/card";

/**
 * Optional demo balance so the mock card / gift card flows are testable on
 * accounts that hold no USDT. Remove together with the mock services.
 */
const DEMO_USDT = process.env.NEXT_PUBLIC_CARD_DEMO_USDT;

/**
 * Spendable USDT for card and gift card purchases: the real ledger balance (or
 * the demo override) minus what the mock services have already "debited".
 */
export function useUsdtFundingBalance(userUuid: string) {
  const balanceQ = useLedgerGetUserBalanceNormalized(
    userUuid,
    CurrencyType.USDT,
    AccountType.TRADE,
    {
      query: {
        queryKey: getLedgerGetUserBalanceQueryKey(
          userUuid,
          CurrencyType.USDT,
          AccountType.TRADE
        ),
        enabled: Boolean(userUuid) && !DEMO_USDT,
      },
    }
  );
  const debitQ = useMockWalletDebit(userUuid);

  const availableUsdt = useMemo(() => {
    let base = decimalize(DEMO_USDT ?? 0);
    if (!DEMO_USDT) {
      const d = balanceQ.data as
        | { status: number; data?: { available?: string } }
        | undefined;
      base = decimalize(d?.status === 200 ? (d.data?.available ?? 0) : 0);
    }
    const net = base.sub(decimalize(debitQ.data ?? 0));
    return (net.isNegative() ? decimalize(0) : net).toDP(2, 1).toFixed();
  }, [balanceQ.data, debitQ.data]);

  return {
    availableUsdt,
    isLoading: (!DEMO_USDT && balanceQ.isLoading) || debitQ.isLoading,
  };
}
