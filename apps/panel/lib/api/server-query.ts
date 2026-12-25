import { QueryClient } from "@tanstack/react-query";

/** Fresh QueryClient per RSC request — never reuse across users. */
export function createServerQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60_000,
      },
    },
  });
}

/**
 * Auth-bound fetch options for server prefetch.
 * Always `no-store` so Next Data Cache never retains cross-user responses.
 * Shape matches `CustomFetchOptions` from `@narbit/data` (accessToken + cache).
 */
export function serverAuthFetchOptions(accessToken: string): {
  accessToken: string;
  cache: "no-store";
} {
  return {
    accessToken,
    cache: "no-store",
  };
}

/** Strip non-serializable `Headers` before dehydrate. */
export function toDehydratedQueryData<TData>(res: {
  data: TData;
  status: number;
}): { data: TData; status: number } {
  return { data: res.data, status: res.status };
}
