/**
 * USDT the mock services have "debited" from the user's wallet. Cards and gift
 * cards share one figure; the panel subtracts it from the real ledger balance
 * (`apps/panel/lib/mock-funding/use-usdt-funding-balance.ts`).
 */
import { decimalize } from "@narbit/utils";
import { createMockStore } from "./mock-utils";

const store = createMockStore<{ debitedUsdt: string }>(
  "narbit:mock-wallet-debit:v1:",
  () => ({ debitedUsdt: "0" })
);

export function getMockWalletDebitUsdt(userUuid: string): string {
  return store.read(userUuid).debitedUsdt;
}

export function addMockWalletDebit(userUuid: string, usdt: string): void {
  const current = store.read(userUuid).debitedUsdt;
  store.write(userUuid, {
    debitedUsdt: decimalize(current).add(usdt).toFixed(),
  });
}

export const mockWalletDebitKey = (userUuid: string) =>
  [`/api/v1/users/${userUuid}/mock-wallet-debit`] as const;
