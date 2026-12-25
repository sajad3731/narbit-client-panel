import { useQuery } from "@tanstack/react-query";
import type { QueryKey, UseQueryResult } from "@tanstack/react-query";

export type WithQueryKey<TData, TError> = UseQueryResult<TData, TError> & {
  queryKey: QueryKey;
};

export function runNormalized<TData, TError>(queryOptions: {
  queryKey: QueryKey;
}): WithQueryKey<TData, TError> {
  const query = useQuery(queryOptions as never) as WithQueryKey<TData, TError>;
  query.queryKey = queryOptions.queryKey;
  return query;
}
