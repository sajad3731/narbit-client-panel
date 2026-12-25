/**
 * React Query hooks for gift cards: the generated `card-service` client plus the
 * behaviour it cannot express (refunds refreshing orders, polling, optimistic
 * favourites, codes that must not stay in the cache).
 */
import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";
import {
  apiRouterTypeCARDSERVICEAddGiftCardFavorite,
  apiRouterTypeCARDSERVICECancelGiftCardOrder,
  apiRouterTypeCARDSERVICECreateGiftCardOrder,
  apiRouterTypeCARDSERVICEGetGiftCardBrand,
  apiRouterTypeCARDSERVICEGetGiftCardOrder,
  apiRouterTypeCARDSERVICEQuoteGiftCardOrder,
  apiRouterTypeCARDSERVICERemoveGiftCardFavorite,
  apiRouterTypeCARDSERVICERequestGiftCardOrderOtp,
  apiRouterTypeCARDSERVICERequestGiftCardRevealOtp,
  apiRouterTypeCARDSERVICERevealGiftCardCodes,
  apiRouterTypeCARDSERVICESearchGiftCardBrands,
  apiRouterTypeCARDSERVICESearchGiftCardCountries,
  apiRouterTypeCARDSERVICESearchGiftCardOrders,
  getApiRouterTypeCARDSERVICEGetGiftCardBrandQueryKey,
  getApiRouterTypeCARDSERVICEGetGiftCardOrderQueryKey,
  getApiRouterTypeCARDSERVICEQuoteGiftCardOrderUrl,
  getApiRouterTypeCARDSERVICESearchGiftCardBrandsQueryKey,
  getApiRouterTypeCARDSERVICESearchGiftCardCountriesQueryKey,
  getApiRouterTypeCARDSERVICESearchGiftCardOrdersQueryKey,
} from "../generated/hooks/card-service/card-service";
import type { SearchGiftCardBrandsOutputDTOV1 } from "../generated/model";
import { isOpenGiftCardOrder, toGiftCardRegion } from "./rules";
import type {
  CreateGiftCardOrderInput,
  GiftCardBrandDetailDTO,
  GiftCardOrderDTO,
  ListGiftCardBrandsParams,
  ListGiftCardOrdersParams,
  QuoteGiftCardOrderInput,
  RequestGiftCardOrderOtpInput,
  RevealGiftCardCodesInput,
} from "./types";

/** Admins edit the catalogue at any time; keep it short-lived. */
const CATALOGUE_STALE_MS = 60_000;
/** Ops work a queue with no live channel to the client, so open orders poll. */
const OPEN_ORDER_POLL_MS = 30_000;
/** Largest page the list endpoints accept. */
const CATALOGUE_PAGE_SIZE = 100;

const brandsPrefix = (userUuid: string) =>
  getApiRouterTypeCARDSERVICESearchGiftCardBrandsQueryKey(userUuid)[0];
const ordersPrefix = (userUuid: string) =>
  getApiRouterTypeCARDSERVICESearchGiftCardOrdersQueryKey(userUuid)[0];

function matchesPrefix(prefix: string) {
  return (query: { queryKey: readonly unknown[] }) =>
    typeof query.queryKey[0] === "string" &&
    query.queryKey[0].startsWith(prefix);
}

function invalidateByPrefix(
  queryClient: QueryClient,
  prefix: string
): Promise<void> {
  return queryClient.invalidateQueries({ predicate: matchesPrefix(prefix) });
}

export function useGiftCardRegions(userUuid: string | null | undefined) {
  return useQuery({
    queryKey: getApiRouterTypeCARDSERVICESearchGiftCardCountriesQueryKey(
      userUuid ?? ""
    ),
    queryFn: async ({ signal }) =>
      (
        await apiRouterTypeCARDSERVICESearchGiftCardCountries(userUuid!, {
          signal,
        })
      ).data,
    select: (page) => page.items.map(toGiftCardRegion),
    enabled: Boolean(userUuid),
    staleTime: CATALOGUE_STALE_MS,
  });
}

/** The whole catalogue for a set of filters, shared by its readers below. */
function giftCardBrandsQuery(
  userUuid: string | null | undefined,
  params: ListGiftCardBrandsParams
) {
  const apiParams = { ...params, page: 1, page_size: CATALOGUE_PAGE_SIZE };
  return {
    queryKey: getApiRouterTypeCARDSERVICESearchGiftCardBrandsQueryKey(
      userUuid ?? "",
      apiParams
    ),
    // The whole catalogue is one cache entry, so favourites patch a single list.
    queryFn: async ({ signal }: { signal: AbortSignal }) => {
      const fetchPage = async (page: number) =>
        (
          await apiRouterTypeCARDSERVICESearchGiftCardBrands(
            userUuid!,
            { ...apiParams, page },
            { signal }
          )
        ).data;
      const first = await fetchPage(1);
      const items = [...first.items];
      for (let page = 2; items.length < first.total_count; page++) {
        const next = await fetchPage(page);
        // The catalogue can shrink mid-walk; never spin on an empty page.
        if (!next.items.length) break;
        items.push(...next.items);
      }
      return { ...first, items };
    },
    enabled: Boolean(userUuid) && Boolean(params.country_code),
    staleTime: CATALOGUE_STALE_MS,
  };
}

export function useGiftCardBrands(
  userUuid: string | null | undefined,
  params: ListGiftCardBrandsParams,
  options: { enabled?: boolean } = {}
) {
  const query = giftCardBrandsQuery(userUuid, params);
  return useQuery({
    ...query,
    select: (page) => page.items,
    enabled: (options.enabled ?? true) && query.enabled,
    placeholderData: (prev) => prev,
  });
}

/**
 * Brands per category in a country, counted by the server whatever the
 * category or search. Reads the catalogue `useGiftCardBrands` already holds
 * for the same filters: no request of its own. Undefined until it has loaded,
 * and on a backend that does not send the counts.
 */
export function useGiftCardCategoryCounts(
  userUuid: string | null | undefined,
  params: ListGiftCardBrandsParams
) {
  return useQuery({
    ...giftCardBrandsQuery(userUuid, params),
    select: (page) => page.category_counts,
    placeholderData: (prev) => prev,
  });
}

export function useGiftCardBrand(
  userUuid: string | null | undefined,
  brandUuid: string | null | undefined,
  countryCode?: string
) {
  const params = countryCode ? { country_code: countryCode } : undefined;
  return useQuery({
    queryKey: getApiRouterTypeCARDSERVICEGetGiftCardBrandQueryKey(
      userUuid ?? "",
      brandUuid ?? "",
      params
    ),
    queryFn: async ({ signal }) =>
      (
        await apiRouterTypeCARDSERVICEGetGiftCardBrand(
          userUuid!,
          brandUuid!,
          params,
          { signal }
        )
      ).data,
    enabled: Boolean(userUuid) && Boolean(brandUuid),
    staleTime: CATALOGUE_STALE_MS,
    retry: false,
    meta: { suppressErrorToast: true },
  });
}

/**
 * The brand behind an order, as it is sold today. Orders carry their own copy
 * of the brand (name, redemption steps, region warning) from the moment they
 * were placed; this is only for the ones placed before that copy existed, and
 * asks for nothing otherwise. A brand no longer sold in the order's country
 * simply finds nothing.
 */
export function useGiftCardOrderBrand(
  userUuid: string | null | undefined,
  order:
    | Pick<
        GiftCardOrderDTO,
        "gift_card_brand_uuid" | "country_code" | "brand_slug"
      >
    | undefined
) {
  const needed = !!order && !order.brand_slug;
  return useGiftCardBrand(
    userUuid,
    needed ? order.gift_card_brand_uuid : null,
    needed ? order.country_code : undefined
  );
}

type BrandCacheEntry =
  | SearchGiftCardBrandsOutputDTOV1
  | GiftCardBrandDetailDTO
  | undefined;

function withFavorite(
  entry: BrandCacheEntry,
  brandUuid: string,
  favorite: boolean
): BrandCacheEntry {
  if (!entry) return entry;
  if ("items" in entry) {
    return {
      ...entry,
      items: entry.items.map((b) =>
        b.gift_card_brand_uuid === brandUuid
          ? { ...b, is_favorite: favorite }
          : b
      ),
    };
  }
  return entry.gift_card_brand_uuid === brandUuid
    ? { ...entry, is_favorite: favorite }
    : entry;
}

export function useToggleGiftCardFavorite(userUuid: string) {
  const queryClient = useQueryClient();
  const prefix = brandsPrefix(userUuid);
  const filter = { predicate: matchesPrefix(prefix) };
  return useMutation({
    mutationFn: ({
      brandUuid,
      favorite,
    }: {
      brandUuid: string;
      favorite: boolean;
    }) =>
      favorite
        ? apiRouterTypeCARDSERVICEAddGiftCardFavorite(userUuid, brandUuid)
        : apiRouterTypeCARDSERVICERemoveGiftCardFavorite(userUuid, brandUuid),
    // Optimistic: the heart flips instantly, rolls back on failure.
    onMutate: async ({ brandUuid, favorite }) => {
      await queryClient.cancelQueries(filter);
      const snapshot = queryClient.getQueriesData<BrandCacheEntry>(filter);
      queryClient.setQueriesData<BrandCacheEntry>(filter, (entry) =>
        withFavorite(entry, brandUuid, favorite)
      );
      return { snapshot };
    },
    onError: (_err, _vars, ctx) => {
      for (const [key, value] of ctx?.snapshot ?? []) {
        queryClient.setQueryData(key, value);
      }
    },
    onSettled: () => invalidateByPrefix(queryClient, prefix),
  });
}

/** A price is only good for as long as admins leave the catalogue alone. */
const QUOTE_STALE_MS = 30_000;

/** One cache entry per selection and discount code, shared by read and apply. */
function giftCardOrderQuoteQuery(
  userUuid: string | null | undefined,
  input: QuoteGiftCardOrderInput | null | undefined
) {
  return {
    queryKey: [
      getApiRouterTypeCARDSERVICEQuoteGiftCardOrderUrl(userUuid ?? ""),
      input,
    ] as const,
    queryFn: async ({ signal }: { signal: AbortSignal }) =>
      (
        await apiRouterTypeCARDSERVICEQuoteGiftCardOrder(userUuid!, input!, {
          signal,
        })
      ).data,
    staleTime: QUOTE_STALE_MS,
    retry: false,
    meta: { suppressErrorToast: true },
  };
}

/**
 * The server's price for a selection: fee, tax and any discount. The endpoint
 * is a POST that creates nothing, so it is cached like a read. Callers fall
 * back to `quoteGiftCardOrder` while it loads or when it refuses.
 */
export function useGiftCardOrderQuote(
  userUuid: string | null | undefined,
  input: QuoteGiftCardOrderInput | null | undefined,
  options: { enabled?: boolean } = {}
) {
  return useQuery({
    ...giftCardOrderQuoteQuery(userUuid, input),
    enabled:
      (options.enabled ?? true) &&
      Boolean(userUuid) &&
      Boolean(input?.gift_card_denomination_uuid) &&
      (input?.quantity ?? 0) > 0,
    // The last answer stays readable while the next selection is priced, so a
    // caller can keep showing what does not depend on the selection (a discount
    // code's rate). It reports the selection it was priced for: check it.
    placeholderData: (prev) => prev,
  });
}

/**
 * Checks a discount code by pricing the selection with it. A code the server
 * refuses rejects (see `isGiftCardDiscountCodeError`); one it accepts lands in
 * the quote cache, so `useGiftCardOrderQuote` with the same input reads it
 * without a second request.
 */
export function useApplyGiftCardDiscountCode(userUuid: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: QuoteGiftCardOrderInput & { discount_code: string }) =>
      queryClient.fetchQuery(giftCardOrderQuoteQuery(userUuid, input)),
    meta: { suppressErrorToast: true },
  });
}

/** Validates, prices and sends the SMS. Errors are shown inline by the caller. */
export function useRequestGiftCardOrderOtp(userUuid: string) {
  return useMutation({
    mutationFn: async (input: RequestGiftCardOrderOtpInput) =>
      (await apiRouterTypeCARDSERVICERequestGiftCardOrderOtp(userUuid, input))
        .data,
    meta: { suppressErrorToast: true },
  });
}

export function useCreateGiftCardOrder(userUuid: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: CreateGiftCardOrderInput) =>
      (await apiRouterTypeCARDSERVICECreateGiftCardOrder(userUuid, input)).data,
    meta: { suppressErrorToast: true },
    onSuccess: () => invalidateByPrefix(queryClient, ordersPrefix(userUuid)),
  });
}

export function useGiftCardOrders(
  userUuid: string | null | undefined,
  params: ListGiftCardOrdersParams = {}
) {
  return useQuery({
    queryKey: getApiRouterTypeCARDSERVICESearchGiftCardOrdersQueryKey(
      userUuid ?? "",
      params
    ),
    queryFn: async ({ signal }) =>
      (
        await apiRouterTypeCARDSERVICESearchGiftCardOrders(userUuid!, params, {
          signal,
        })
      ).data,
    enabled: Boolean(userUuid),
    placeholderData: (prev) => prev,
    refetchInterval: (query) =>
      query.state.data?.items.some((o) => isOpenGiftCardOrder(o.status_type))
        ? OPEN_ORDER_POLL_MS
        : false,
  });
}

export function useGiftCardOrder(
  userUuid: string | null | undefined,
  orderUuid: string | null | undefined
) {
  return useQuery({
    queryKey: getApiRouterTypeCARDSERVICEGetGiftCardOrderQueryKey(
      userUuid ?? "",
      orderUuid ?? ""
    ),
    queryFn: async ({ signal }) =>
      (
        await apiRouterTypeCARDSERVICEGetGiftCardOrder(userUuid!, orderUuid!, {
          signal,
        })
      ).data,
    enabled: Boolean(userUuid) && Boolean(orderUuid),
    retry: false,
    refetchInterval: (query) => {
      const status = query.state.data?.status_type;
      return status && isOpenGiftCardOrder(status) ? OPEN_ORDER_POLL_MS : false;
    },
  });
}

/** Settled either way: a refused cancel means the order moved on, so refresh. */
export function useCancelGiftCardOrder(userUuid: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (orderUuid: string) =>
      apiRouterTypeCARDSERVICECancelGiftCardOrder(userUuid, orderUuid),
    meta: { suppressErrorToast: true },
    onSettled: () => invalidateByPrefix(queryClient, ordersPrefix(userUuid)),
  });
}

export function useRequestGiftCardRevealOtp(userUuid: string) {
  return useMutation({
    mutationFn: async (orderUuid: string) =>
      (
        await apiRouterTypeCARDSERVICERequestGiftCardRevealOtp(
          userUuid,
          orderUuid
        )
      ).data,
    meta: { suppressErrorToast: true },
  });
}

/**
 * The result holds plain codes, so nothing here may outlive the call: `gcTime: 0`
 * drops the mutation from the cache and the caller must `reset()` the observer
 * as soon as it has read the response.
 */
export function useRevealGiftCardCodes(userUuid: string) {
  return useMutation({
    mutationFn: async ({ orderUuid, ...body }: RevealGiftCardCodesInput) =>
      (
        await apiRouterTypeCARDSERVICERevealGiftCardCodes(
          userUuid,
          orderUuid,
          body
        )
      ).data,
    gcTime: 0,
    meta: { suppressErrorToast: true },
  });
}
