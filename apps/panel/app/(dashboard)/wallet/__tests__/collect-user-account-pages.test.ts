import { describe, expect, it, vi } from "vitest";
import {
  collectUserAccountPages,
  LIST_USER_ACCOUNTS_PAGE_SIZE,
} from "@narbit/data/ledger/list-all-user-accounts";
import type { ledgerListUserAccountsResponseSuccess } from "@narbit/data/generated/hooks/ledger/ledger";

const row = (uuid: string) => ({ account_uuid: uuid }) as never;

/** Serves `uuids` the way the API pages them. */
function pagedApi(uuids: string[]) {
  return vi.fn(
    async (
      page: number,
      pageSize: number
    ): Promise<ledgerListUserAccountsResponseSuccess> => ({
      status: 200,
      headers: new Headers(),
      data: {
        total: uuids.length,
        accounts: uuids
          .slice((page - 1) * pageSize, page * pageSize)
          .map((uuid) => row(uuid)),
      },
    })
  );
}

const uuids = (n: number) => Array.from({ length: n }, (_, i) => `a${i}`);

describe("collectUserAccountPages", () => {
  it("asks for the largest page and stops at one when it covers the total", async () => {
    const fetchPage = pagedApi(uuids(30));
    const result = await collectUserAccountPages(fetchPage);

    expect(fetchPage).toHaveBeenCalledTimes(1);
    expect(fetchPage).toHaveBeenCalledWith(1, LIST_USER_ACCOUNTS_PAGE_SIZE);
    expect(result.data.accounts).toHaveLength(30);
  });

  it("reads every page, so the zero-value accounts sorted last are kept", async () => {
    const all = uuids(LIST_USER_ACCOUNTS_PAGE_SIZE * 2 + 5);
    const fetchPage = pagedApi(all);
    const result = await collectUserAccountPages(fetchPage);

    expect(fetchPage).toHaveBeenCalledTimes(3);
    expect(result.data.accounts.map((a) => a.account_uuid)).toEqual(all);
    expect(result.data.total).toBe(all.length);
  });

  it("drops an account repeated across a page boundary", async () => {
    const all = uuids(LIST_USER_ACCOUNTS_PAGE_SIZE + 1);
    const fetchPage = pagedApi(all);
    const lastOfFirstPage = all[LIST_USER_ACCOUNTS_PAGE_SIZE - 1]!;
    fetchPage.mockImplementationOnce(async (page, pageSize) => ({
      status: 200,
      headers: new Headers(),
      data: {
        total: all.length,
        accounts: all.slice(0, pageSize).map((uuid) => row(uuid)),
      },
    }));
    fetchPage.mockImplementationOnce(async () => ({
      status: 200,
      headers: new Headers(),
      data: {
        total: all.length,
        accounts: [row(lastOfFirstPage), row(all.at(-1)!)],
      },
    }));

    const result = await collectUserAccountPages(fetchPage);
    expect(result.data.accounts).toHaveLength(all.length);
  });

  it("handles a user with no accounts", async () => {
    const result = await collectUserAccountPages(pagedApi([]));
    expect(result.data.accounts).toEqual([]);
  });
});
