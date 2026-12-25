import {
  ledgerListUserAccounts,
  type ledgerListUserAccountsResponseSuccess,
} from "../generated/hooks/ledger/ledger";
import type { LedgerListUserAccountsParams } from "../generated/model";

/** Largest `page_size` GET /ledger/accounts accepts. */
export const LIST_USER_ACCOUNTS_PAGE_SIZE = 100;

export type LedgerListAllUserAccountsParams = Omit<
  LedgerListUserAccountsParams,
  "page" | "page_size"
>;

/**
 * Reads every page through `fetchPage` and merges them into one response
 * shaped like a single page (`total` stays the API's count).
 *
 * Page 1 comes first to learn `total`; the rest go out in parallel. Rows are
 * deduped by `account_uuid`, since a balance moving between requests can shift
 * an account across a page boundary of the server-side sort.
 */
export async function collectUserAccountPages(
  fetchPage: (
    page: number,
    pageSize: number
  ) => Promise<ledgerListUserAccountsResponseSuccess>
): Promise<ledgerListUserAccountsResponseSuccess> {
  const first = await fetchPage(1, LIST_USER_ACCOUNTS_PAGE_SIZE);
  const pageCount = Math.ceil(first.data.total / LIST_USER_ACCOUNTS_PAGE_SIZE);
  if (pageCount <= 1) return first;

  const rest = await Promise.all(
    Array.from({ length: pageCount - 1 }, (_, i) =>
      fetchPage(i + 2, LIST_USER_ACCOUNTS_PAGE_SIZE)
    )
  );
  const seen = new Set<string>();
  const accounts = [first, ...rest]
    .flatMap((page) => page.data.accounts)
    .filter((account) => {
      if (seen.has(account.account_uuid)) return false;
      seen.add(account.account_uuid);
      return true;
    });
  return { ...first, data: { ...first.data, accounts } };
}

/**
 * GET /ledger/accounts across all pages. Without `page_size` the API returns
 * only the first 20 accounts (100 at most per page), so a user holding more
 * would lose rows from the wallet list and from any total summed over it.
 */
export function ledgerListAllUserAccounts(
  userUuid: string,
  params?: LedgerListAllUserAccountsParams,
  options?: RequestInit
): Promise<ledgerListUserAccountsResponseSuccess> {
  return collectUserAccountPages((page, page_size) =>
    ledgerListUserAccounts(userUuid, { ...params, page, page_size }, options)
  );
}
