"use client";

import { decimalize } from "@narbit/utils";
import { AccountType, CurrencyType } from "@narbit/data/model";
import { useLedgerGetUserBalanceNormalized } from "@narbit/data/hooks";
import { getLedgerGetUserBalanceQueryKey } from "@narbit/data/hooks/ledger";

/** Spendable USDT on the TRADE account, as the ledger reports it. */
export function useUsdtAvailable(userUuid: string) {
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
        enabled: Boolean(userUuid),
      },
    }
  );
  const response = balanceQ.data as
    | { status: number; data?: { available?: string } }
    | undefined;
  const available = response?.status === 200 ? response.data?.available : 0;
  return {
    // Rounded down: never show more than can actually be spent.
    availableUsdt: decimalize(available ?? 0)
      .toDP(2, 1)
      .toFixed(),
    isLoading: balanceQ.isLoading,
  };
}
