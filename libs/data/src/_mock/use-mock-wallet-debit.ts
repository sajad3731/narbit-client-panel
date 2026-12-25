import { useQuery, type QueryClient } from "@tanstack/react-query";
import { getMockWalletDebitUsdt, mockWalletDebitKey } from "./wallet-debit";

/**
 * USDT the mock card/gift card services have debited. Real API: delete — the
 * ledger balance itself reflects debits.
 */
export function useMockWalletDebit(userUuid: string | null | undefined) {
  return useQuery({
    queryKey: mockWalletDebitKey(userUuid ?? ""),
    queryFn: () => getMockWalletDebitUsdt(userUuid!),
    enabled: Boolean(userUuid),
    staleTime: 0,
  });
}

export function invalidateMockWalletDebit(
  queryClient: QueryClient,
  userUuid: string
): Promise<void> {
  return queryClient.invalidateQueries({
    queryKey: mockWalletDebitKey(userUuid),
  });
}
