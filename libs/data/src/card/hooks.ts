/**
 * React Query hooks for virtual cards.
 *
 * The single swap point between the mock service and the real API: when the
 * card endpoints exist in `api.yaml`, replace the `mock.*` calls with the
 * generated fetchers and keep these hook signatures.
 *
 * Query keys follow the Orval convention (`[<REST path>, params?]`) under
 * `/api/v1/users/<uuid>/cards`, so the panel's prefix invalidation helpers work.
 */
import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";
import * as mock from "./mock-card-service";
import { invalidateMockWalletDebit } from "../_mock/use-mock-wallet-debit";
import type {
  IssueCardInput,
  ListCardTransactionsParams,
  TopUpCardInput,
  VirtualCard,
} from "./types";

export const cardKeys = {
  root: (userUuid: string) => `/api/v1/users/${userUuid}/cards`,
  cards: (userUuid: string) => [cardKeys.root(userUuid)] as const,
  transactions: (userUuid: string, params?: ListCardTransactionsParams) =>
    params
      ? ([`${cardKeys.root(userUuid)}/transactions`, params] as const)
      : ([`${cardKeys.root(userUuid)}/transactions`] as const),
  products: () => ["/api/v1/card/products"] as const,
  topUpQuote: (productId: string, amountUsd: string) =>
    ["/api/v1/card/top-up-quote", { productId, amountUsd }] as const,
  issueQuote: (productId: string, initialTopUpUsd: string) =>
    ["/api/v1/card/issue-quote", { productId, initialTopUpUsd }] as const,
};

/** Marks every card query for the user stale (cards, transactions, debit). */
export function invalidateCardQueries(
  queryClient: QueryClient,
  userUuid: string
): Promise<void> {
  const prefix = cardKeys.root(userUuid);
  return queryClient.invalidateQueries({
    predicate: (q) =>
      typeof q.queryKey[0] === "string" && q.queryKey[0].startsWith(prefix),
  });
}

/** Writes one updated card into the cached list without a refetch. */
function patchCardInList(
  queryClient: QueryClient,
  userUuid: string,
  card: VirtualCard
) {
  queryClient.setQueryData<VirtualCard[]>(cardKeys.cards(userUuid), (prev) => {
    if (!prev) return [card];
    const exists = prev.some((c) => c.uuid === card.uuid);
    return exists
      ? prev.map((c) => (c.uuid === card.uuid ? card : c))
      : [card, ...prev];
  });
}

export function useCardProducts() {
  return useQuery({
    queryKey: cardKeys.products(),
    queryFn: mock.listCardProducts,
    staleTime: 10 * 60_000,
  });
}

/** All of the user's live cards (one per product at most), newest first. */
export function useCards(userUuid: string | null | undefined) {
  return useQuery({
    queryKey: cardKeys.cards(userUuid ?? ""),
    queryFn: () => mock.listCards(userUuid!),
    enabled: Boolean(userUuid),
  });
}

export function useCardTopUpQuote(
  productId: string | undefined,
  amountUsd: string,
  enabled = true
) {
  return useQuery({
    queryKey: cardKeys.topUpQuote(productId ?? "", amountUsd),
    queryFn: () => mock.quoteTopUp(productId!, amountUsd),
    enabled: enabled && Boolean(productId),
    retry: false,
    meta: { suppressErrorToast: true },
  });
}

export function useIssueCardQuote(
  productId: string | undefined,
  initialTopUpUsd: string,
  enabled = true
) {
  return useQuery({
    queryKey: cardKeys.issueQuote(productId ?? "", initialTopUpUsd),
    queryFn: () => mock.quoteIssueCard(productId!, initialTopUpUsd),
    enabled: enabled && Boolean(productId),
    retry: false,
    meta: { suppressErrorToast: true },
  });
}

export function useCardTransactions(
  userUuid: string | null | undefined,
  params: ListCardTransactionsParams = {}
) {
  return useQuery({
    queryKey: cardKeys.transactions(userUuid ?? "", params),
    queryFn: () => mock.listCardTransactions(userUuid!, params),
    enabled: Boolean(userUuid),
    placeholderData: (prev) => prev,
  });
}

export function useSendCardOtp() {
  return useMutation({ mutationFn: () => mock.sendCardOtp() });
}

/** OTP flows show errors inline, so these mutations opt out of the global toast. */
export function useIssueCard(userUuid: string, availableUsdt: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: IssueCardInput) =>
      mock.issueCard(userUuid, input, availableUsdt),
    meta: { suppressErrorToast: true },
    onSuccess: (card) => {
      patchCardInList(queryClient, userUuid, card);
      void invalidateCardQueries(queryClient, userUuid);
      void invalidateMockWalletDebit(queryClient, userUuid);
    },
  });
}

export function useTopUpCard(userUuid: string, availableUsdt: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: TopUpCardInput) =>
      mock.topUpCard(userUuid, input, availableUsdt),
    meta: { suppressErrorToast: true },
    onSuccess: ({ card }) => {
      patchCardInList(queryClient, userUuid, card);
      void invalidateCardQueries(queryClient, userUuid);
      void invalidateMockWalletDebit(queryClient, userUuid);
    },
  });
}

export function useToggleCardFreeze(userUuid: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ cardUuid, frozen }: { cardUuid: string; frozen: boolean }) =>
      mock.setCardFrozen(userUuid, cardUuid, frozen),
    onSuccess: (card) => patchCardInList(queryClient, userUuid, card),
  });
}

export function useRevealCard(userUuid: string) {
  return useMutation({
    mutationFn: ({ cardUuid, otp }: { cardUuid: string; otp: string }) =>
      mock.revealCard(userUuid, cardUuid, otp),
    meta: { suppressErrorToast: true },
  });
}
