"use client";

import {
  Button,
  SearchBar,
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  Skeleton,
} from "@narbit/uikit";
import { useEffect, useState } from "react";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import StatefulText from "@/components/stateful-text/StatefulText";
import { useFeatureDisabled } from "@/lib/features";
import {
  type ContentMarketStatsItemOutputDTOV1,
  useContentGetMarketsOverview,
  useContentListCategories,
} from "@narbit/data";
import { useSearchParams, useRouter } from "next/navigation";
import { decimalize } from "@narbit/utils";
import ApiError from "@/components/api-error/ApiError";
import { useDebounce } from "@/lib/hooks/useDebounce";
import { RemoteLogoImage } from "@/components/remote-logo-image";
import { ALERT_ANCHOR } from "@/lib/announcements/anchor-keys";

interface CoinsListProps {
  isMobile?: boolean;
}

const PAGE_SIZE = 10;

const getVisiblePages = (totalPages: number, currentPage: number) => {
  const pages: (number | "ellipsis")[] = [];
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  pages.push(1);
  if (currentPage > 3) pages.push("ellipsis");
  for (
    let i = Math.max(2, currentPage - 1);
    i <= Math.min(totalPages - 1, currentPage + 1);
    i++
  ) {
    pages.push(i);
  }
  if (currentPage < totalPages - 2) pages.push("ellipsis");
  pages.push(totalPages);
  return pages;
};

const CoinsList = ({ isMobile = false }: CoinsListProps) => {
  // Value-gating: WALLET_PNL governs 24h change %, CURRENCY_PRICE governs the
  // quoted coin price. Computed once for the whole list (not per row).
  const { isGated: pnlGated } = useFeatureDisabled("WALLET_PNL");
  const { isGated: priceGated } = useFeatureDisabled("CURRENCY_PRICE");
  const router = useRouter();

  const isRtl = true;

  const [searchValue, setSearchValue] = useState("");
  const debouncedQuery = useDebounce(searchValue, 500);

  const searchParams = useSearchParams();
  const category = searchParams.get("category");
  const currentPage = Number(searchParams.get("page") ?? 1);

  const updateParams = (params: Record<string, string>) => {
    const current = new URLSearchParams(searchParams.toString());
    Object.entries(params).forEach(([key, value]) => current.set(key, value));
    router.push(`/markets?${current.toString()}`, { scroll: false });
  };

  const handlePageChange = (page: number) => {
    updateParams({ page: String(page) });
  };

  useEffect(() => {
    handlePageChange(1);
    // Reset pagination when the search query changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps -- intentionally keyed on debouncedQuery only
  }, [debouncedQuery]);

  const {
    data: categories,
    isLoading: isCategoryLoading,
    isError: isCategoryError,
    refetch: refetchCategories,
  } = useContentListCategories();

  const {
    data: marketOverview,
    isLoading: isMarketsOverviewLoading,
    isError: isMarketsOverviewError,
    refetch: refetchMarketsOverview,
  } = useContentGetMarketsOverview({
    category: category ?? undefined,
    page: currentPage,
    page_size: PAGE_SIZE,
    search: debouncedQuery !== "" ? debouncedQuery : undefined,
  });

  const total = marketOverview?.data.stats.total ?? 0;
  const totalPages = Math.ceil(total / PAGE_SIZE);

  return (
    <section
      data-alert-anchor={ALERT_ANCHOR.MARKETS_TABLE}
      className="w-full px-4 py-10 md:bg-primary-foreground md:py-[50px]"
    >
      <div className="mx-auto flex w-full max-w-[880px] flex-col items-center">
        <div className="mb-2.5 w-full rounded-2xl md:bg-background md:p-6">
          {/* ----title-&-search----------- */}
          <div className="flex w-full flex-col justify-between gap-y-4 md:flex-row md:items-center">
            <h2 className="text-base font-bold text-foreground">
              لیست همه ارزها
            </h2>
            <SearchBar
              containerClassName="w-full md:w-[380px]"
              value={searchValue}
              onChange={(event) => setSearchValue(event.target.value)}
              placeholder="جستجو"
              className="w-full bg-transparent"
              clearAriaLabel="Clear search"
              id="markets-coin-list-search-input-search-assets"
              data-attr="markets-coin-list-search-input-search-assets"
            />
          </div>
          {isCategoryError ? (
            <div className="flex h-[300px] w-full items-center justify-center">
              <ApiError
                retryFunction={() => {
                  void refetchCategories();
                }}
              />
            </div>
          ) : (
            <>
              {/* -----category-------- */}
              {isCategoryLoading ? (
                <div className="mt-4 flex w-full items-center gap-x-2 md:mt-6">
                  {[1, 2, 3].map((item) => (
                    <Skeleton key={item} className="h-8 w-20 rounded-lg" />
                  ))}
                </div>
              ) : (
                <div className="mt-4 w-full md:mt-6">
                  <div className="hide-scroll flex items-center gap-x-2 overflow-x-auto">
                    <Link
                      href={"/markets"}
                      scroll={false}
                      data-attr="markets-coin-list-category-link-filter-by-all"
                      id="markets-coin-list-category-link-filter-by-all"
                      className={`shrink-0 cursor-pointer rounded-lg border px-3 py-2 text-xs font-medium hover:border-orange-600 hover:text-orange-600 ${!category ? "border-orange-600 text-orange-600" : "border-border text-muted-foreground"}`}
                    >
                      همه
                    </Link>
                    {categories?.data.items.map((item) => (
                      <Link
                        key={item.slug}
                        href={`/markets?category=${item.slug}`}
                        scroll={false}
                        data-attr="markets-coin-list-category-link-filter-by-category"
                        id={`markets-coin-list-category-link-filter-by-${item.slug}`}
                        data-ph-capture-attribute-category={item.slug}
                        className={`shrink-0 cursor-pointer rounded-lg border px-3 py-2 text-xs font-medium hover:border-orange-600 hover:text-orange-600 ${category === item.slug ? "border-orange-600 text-orange-600" : "border-border text-muted-foreground"}`}
                      >
                        {item.name_fa}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
              {/* ---------table--------------- */}
              {isCategoryLoading || isMarketsOverviewLoading ? (
                <ListLoading isRtl={isRtl} isMobile={isMobile} />
              ) : (
                <>
                  {isMobile ? (
                    <MobileList
                      isRtl={isRtl}
                      list={marketOverview?.data.stats.items ?? []}
                      isError={isMarketsOverviewError}
                      pnlGated={pnlGated}
                      priceGated={priceGated}
                      refetch={() => {
                        void refetchMarketsOverview();
                      }}
                    />
                  ) : (
                    <DesktopList
                      isRtl={isRtl}
                      list={marketOverview?.data.stats.items ?? []}
                      isError={isMarketsOverviewError}
                      pnlGated={pnlGated}
                      priceGated={priceGated}
                      refetch={() => {
                        void refetchMarketsOverview();
                      }}
                    />
                  )}
                </>
              )}
            </>
          )}
        </div>
        {/* --------pagination------------- */}
        {totalPages > 1 && (
          <Pagination>
            <PaginationContent>
              {/* Prev */}
              <PaginationItem>
                <PaginationLink
                  onClick={() => {
                    handlePageChange(currentPage - 1);
                  }}
                  aria-disabled={currentPage === 1}
                  data-attr="markets-coin-list-pagination-link-go-to-previous-page"
                  id="markets-coin-list-pagination-link-go-to-previous-page"
                  className={
                    currentPage === 1
                      ? "pointer-events-none cursor-pointer opacity-50"
                      : "cursor-pointer"
                  }
                >
                  {isRtl ? (
                    <ChevronRight className="h-5 w-5" />
                  ) : (
                    <ChevronLeft className="h-5 w-5" />
                  )}
                </PaginationLink>
              </PaginationItem>

              {/* Page numbers */}
              {getVisiblePages(totalPages, currentPage).map((page, idx) =>
                page === "ellipsis" ? (
                  <PaginationItem key={`ellipsis-${idx}`}>
                    <PaginationEllipsis />
                  </PaginationItem>
                ) : (
                  <PaginationItem key={page}>
                    <PaginationLink
                      onClick={() => {
                        handlePageChange(page);
                      }}
                      isActive={page === currentPage}
                      className="cursor-pointer"
                      data-attr="markets-coin-list-pagination-link-go-to-page"
                      id={`markets-coin-list-pagination-link-go-to-page-${page}`}
                      data-ph-capture-attribute-page={String(page)}
                    >
                      {page}
                    </PaginationLink>
                  </PaginationItem>
                )
              )}

              {/* Next */}
              <PaginationItem>
                <PaginationLink
                  onClick={() => {
                    handlePageChange(currentPage + 1);
                  }}
                  aria-disabled={currentPage === totalPages}
                  data-attr="markets-coin-list-pagination-link-go-to-next-page"
                  id="markets-coin-list-pagination-link-go-to-next-page"
                  className={
                    currentPage === totalPages
                      ? "pointer-events-none cursor-pointer opacity-50"
                      : "cursor-pointer"
                  }
                >
                  {isRtl ? (
                    <ChevronLeft className="h-5 w-5" />
                  ) : (
                    <ChevronRight className="h-5 w-5" />
                  )}
                </PaginationLink>
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        )}
      </div>
    </section>
  );
};

export default CoinsList;

const DesktopList = ({
  isRtl,
  list,
  isError,
  pnlGated,
  priceGated,
  refetch,
}: {
  isRtl: boolean;
  list: ContentMarketStatsItemOutputDTOV1[];
  isError: boolean;
  pnlGated: boolean;
  priceGated: boolean;
  refetch: () => void;
}) => {
  const router = useRouter();
  return (
    <div className="mt-6 w-full">
      <div className="flex w-full items-center gap-x-2">
        <div className="flex-1 text-sm font-medium text-muted-foreground">
          رمزارز
        </div>
        <div className="flex-1 text-center text-sm font-medium text-muted-foreground">
          قیمت و تغییرات تتری
        </div>
        <div className="flex-1 text-center text-sm font-medium text-muted-foreground">
          قیمت و تغییرات تومانی
        </div>
        <div
          className={`${isRtl ? "w-[115.32px]" : "w-[82px]"} shrink-0`}
        ></div>
      </div>
      {isError ? (
        <div className="flex h-[300px] w-full items-center justify-center">
          <ApiError retryFunction={refetch} />
        </div>
      ) : (
        <>
          {list.length > 0 ? (
            <div className="w-full">
              {list?.map((item) => (
                <div
                  key={item.currency.code}
                  className="flex w-full cursor-pointer items-center gap-x-2 border-b border-border py-[18px] last:border-none"
                  onClick={() => {
                    router.push(
                      `/trade?base=${item.currency.code}&quote=${item.currency.code === "USDT" ? "IRR" : "USDT"}`
                    );
                  }}
                >
                  <div className="flex flex-1 items-center gap-x-2">
                    <RemoteLogoImage
                      src={item.currency.logo_url}
                      alt={item.currency.code}
                      fallbackText={item.currency.code}
                      size={24}
                      className="h-6 w-6"
                    />
                    <span className="text-xs font-bold text-foreground">
                      {item.currency.persian_name}
                    </span>
                    <span className="text-xs font-medium text-muted-foreground">
                      {item.currency.code}
                    </span>
                  </div>
                  <div className="flex flex-1 items-center justify-center gap-x-2">
                    <StatefulText
                      className="text-xs"
                      isPercentage
                      showPlusIcon
                      isColorful
                    >
                      {pnlGated
                        ? undefined
                        : decimalize(item.change_24h).toDP(2).toFixed()}
                    </StatefulText>
                    <StatefulText className="text-sm font-medium text-foreground">
                      {priceGated
                        ? undefined
                        : decimalize(item.price_in_usdt)
                            .toDP(decimalize(item.currency.precision).dp())
                            .toFixed()}
                    </StatefulText>
                    <span className="text-sm font-medium text-foreground">
                      تتر
                    </span>
                  </div>
                  <div className="flex flex-1 items-center justify-center gap-x-2">
                    <StatefulText
                      className="text-xs"
                      isPercentage
                      showPlusIcon
                      isColorful
                    >
                      {pnlGated
                        ? undefined
                        : decimalize(item.irr_change_24h).toDP(2).toFixed()}
                    </StatefulText>
                    <StatefulText className="text-sm font-medium text-foreground">
                      {priceGated
                        ? undefined
                        : decimalize(item.price_in_irr).greaterThan(10)
                          ? decimalize(item.price_in_irr)
                              .dividedBy(10)
                              .toDP(0)
                              .toFixed(0)
                          : decimalize(item.price_in_irr)
                              .dividedBy(10)
                              .toDP(decimalize(item.currency.precision).dp())
                              .toFixed()}
                    </StatefulText>
                    <span className="text-sm font-medium text-foreground">
                      تومان
                    </span>
                  </div>
                  <Link
                    href={`/trade?base=${item.currency.code}&quote=${item.currency.code === "USDT" ? "IRR" : "USDT"}`}
                    data-attr="markets-coin-list-row-link-trade-asset"
                    id={`markets-coin-list-row-link-trade-asset-${item.currency.code.toLowerCase()}`}
                    data-ph-capture-attribute-asset={item.currency.code}
                  >
                    <Button
                      variant={"outline"}
                      size={"sm"}
                      className="shrink-0"
                    >
                      خرید و فروش
                      {isRtl ? (
                        <ChevronLeft className="h-4 w-4" />
                      ) : (
                        <ChevronRight className="h-4 w-4" />
                      )}
                    </Button>
                  </Link>
                </div>
              ))}
            </div>
          ) : (
            <div className="w-full py-20 text-center text-lg font-medium text-foreground">
              دیتایی برای نمایش وجود ندارد
            </div>
          )}
        </>
      )}
    </div>
  );
};

const MobileList = ({
  isRtl,
  list,
  isError,
  pnlGated,
  priceGated,
  refetch,
}: {
  isRtl: boolean;
  list: ContentMarketStatsItemOutputDTOV1[];
  isError: boolean;
  pnlGated: boolean;
  priceGated: boolean;
  refetch: () => void;
}) => {
  return (
    <>
      {isError ? (
        <div className="mt-4 flex h-[300px] w-full items-center justify-center rounded-lg border border-border">
          <ApiError retryFunction={refetch} />
        </div>
      ) : (
        <div className="mt-4 w-full">
          <div className="flex w-full items-center gap-x-2">
            <span className="w-2/5 shrink-0 text-xs text-muted-foreground">
              رمزارز
            </span>
            <span
              className={`w-3/5 shrink-0 text-end text-xs text-muted-foreground ${isRtl ? "pl-4" : "pr-5"}`}
            >
              قیمت و تغییرات 24 ساعت
            </span>
          </div>
          {list.length > 0 ? (
            <div className="w-full">
              {list.map((item) => (
                <Link
                  key={item.currency.code}
                  href={`/trade?base=${item.currency.code}&quote=${item.currency.code === "USDT" ? "IRR" : "USDT"}`}
                  className="flex w-full items-center border-b border-border py-6 last:border-none"
                  data-attr="markets-coin-list-mobile-row-link-trade-asset"
                  id={`markets-coin-list-mobile-row-link-trade-asset-${item.currency.code.toLowerCase()}`}
                  data-ph-capture-attribute-asset={item.currency.code}
                >
                  <div className="flex w-2/5 shrink-0 items-center gap-x-2">
                    <RemoteLogoImage
                      src={item.currency.logo_url}
                      alt={item.currency.code}
                      fallbackText={item.currency.code}
                      size={24}
                      className="h-6 w-6"
                    />
                    <span className="text-xs font-bold text-foreground">
                      {item.currency.persian_name}
                    </span>
                    <span className="text-xs font-medium text-muted-foreground">
                      {item.currency.code}
                    </span>
                  </div>
                  <div className="flex w-3/5 shrink-0 items-center gap-x-1">
                    <div className="flex w-full flex-col items-end">
                      <div className="flex items-center gap-x-1">
                        <StatefulText
                          className="text-xs"
                          isPercentage
                          showPlusIcon
                          isColorful
                        >
                          {pnlGated
                            ? undefined
                            : decimalize(item.change_24h).toDP(2).toFixed()}
                        </StatefulText>
                        <StatefulText className="text-sm font-medium text-foreground">
                          {priceGated
                            ? undefined
                            : decimalize(item.price_in_usdt)
                                .toDP(decimalize(item.currency.precision).dp())
                                .toFixed()}
                        </StatefulText>
                        <span className="text-sm font-medium text-foreground">
                          تتر
                        </span>
                      </div>
                      <div className="mt-1 flex items-center gap-x-1">
                        <StatefulText
                          className="text-xs"
                          isPercentage
                          showPlusIcon
                          isColorful
                        >
                          {pnlGated
                            ? undefined
                            : decimalize(item.irr_change_24h).toDP(2).toFixed()}
                        </StatefulText>
                        <StatefulText className="text-xs font-medium text-muted-foreground">
                          {priceGated
                            ? undefined
                            : decimalize(item.price_in_irr).greaterThan(10)
                              ? decimalize(item.price_in_irr)
                                  .dividedBy(10)
                                  .toDP(0)
                                  .toFixed(0)
                              : decimalize(item.price_in_irr)
                                  .dividedBy(10)
                                  .toDP(
                                    decimalize(item.currency.precision).dp()
                                  )
                                  .toFixed()}
                        </StatefulText>
                        <span className="text-xs font-medium text-muted-foreground">
                          تومان
                        </span>
                      </div>
                    </div>
                    {isRtl ? (
                      <ChevronLeft className="h-5 w-5 text-muted-foreground" />
                    ) : (
                      <ChevronRight className="h-5 w-5 text-muted-foreground" />
                    )}
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="mt-4 w-full rounded-lg border border-border py-20 text-center text-lg font-medium text-foreground">
              دیتایی برای نمایش وجود ندارد
            </div>
          )}
        </div>
      )}
    </>
  );
};

const ListLoading = ({
  isMobile,
  isRtl,
}: {
  isMobile: boolean;
  isRtl: boolean;
}) => {
  return (
    <>
      {isMobile ? (
        <div className="mt-4 w-full">
          <div className="flex w-full items-center gap-x-2">
            <span className="w-2/5 shrink-0 text-xs text-muted-foreground">
              رمزارز
            </span>
            <span
              className={`w-3/5 shrink-0 text-end text-xs text-muted-foreground ${isRtl ? "pl-4" : "pr-5"}`}
            >
              قیمت و تغییرات 24 ساعت
            </span>
          </div>
          <div className="w-full">
            {[1, 2, 3, 4, 5].map((item) => (
              <div
                key={item}
                className="flex w-full items-center border-b border-border py-6 last:border-none"
              >
                <div className="flex w-2/5 shrink-0 items-center gap-x-2">
                  <Skeleton className="h-6 w-6 rounded-full" />
                  <Skeleton className="h-4 w-10 rounded-full" />
                  <Skeleton className="h-4 w-5 rounded-full" />
                </div>
                <div className="flex w-3/5 shrink-0 items-center gap-x-1">
                  <div className="flex w-full flex-col items-end">
                    <div className="flex items-center gap-x-1">
                      <Skeleton className="h-5 w-14 rounded-full" />
                    </div>
                    <div className="mt-1 flex items-center gap-x-1">
                      <Skeleton className="h-5 w-10 rounded-full" />
                    </div>
                  </div>
                  <Skeleton className="h-5 w-5 rounded-full" />
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="mt-6 w-full">
          <div className="flex w-full items-center gap-x-2">
            <div className="flex-1 text-sm font-medium text-muted-foreground">
              رمزارز
            </div>
            <div className="flex-1 text-center text-sm font-medium text-muted-foreground">
              قیمت و تغییرات تتری
            </div>
            <div className="flex-1 text-center text-sm font-medium text-muted-foreground">
              قیمت و تغییرات تومانی
            </div>
            <div
              className={`${isRtl ? "w-[115.32px]" : "w-[82px]"} shrink-0`}
            ></div>
          </div>
          <div className="w-full">
            {[1, 2, 3, 4, 5].map((item) => (
              <div
                key={item}
                className="flex w-full items-center gap-x-2 border-b border-border py-[18px] last:border-none"
              >
                <div className="flex flex-1 items-center gap-x-2">
                  <Skeleton className="h-6 w-6 rounded-full" />
                  <Skeleton className="h-4 w-10 rounded-full" />
                  <Skeleton className="h-4 w-5 rounded-full" />
                </div>
                <div className="flex flex-1 items-center justify-center gap-x-2">
                  <Skeleton className="h-5 w-20 rounded-full" />
                </div>
                <div className="flex flex-1 items-center justify-center gap-x-2">
                  <Skeleton className="h-5 w-20 rounded-full" />
                </div>
                <Skeleton
                  className={`h-9 rounded-lg ${isRtl ? "w-[115.32px]" : "w-[82px]"}`}
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
};
