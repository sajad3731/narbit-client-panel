import { type Dictionary } from "@narbit/i18n";
import { Suspense } from "react";
import Link from "next/link";
import { getMarketsOverview, MARKETS_PAGE_SIZE } from "@/lib/content/markets";
import CoinListSearchBox from "./CoinListSearchBox";
import CoinListCoins from "./CoinListCoins";
import CoinListPagination from "./CoinListPagination";

interface CoinsListProps {
  dictionary: Dictionary;
  activeCategory: string;
  /**
   * Both optional: rendered without them — the unfiltered first page — this is
   * the Suspense fallback the market pages prerender, so the coin table exists
   * in the static HTML rather than only after the searchParams read resolves.
   */
  q?: string;
  page?: string;
}
export interface DictionaryMarketCoinList {
  title: string;
  filters: {
    item1: string;
    item2: string;
  };
  categories: {
    item1: string;
    item2: string;
    item3: string;
    item4: string;
    item5: string;
  };
  tableHeader: {
    item1: string;
    item2: string;
    item3: string;
  };
  tableHeaderMobile: {
    item1: string;
    item2: string;
  };
  tradeButton: string;
}

const CoinsList = async ({
  dictionary,
  activeCategory,
  q,
  page,
}: CoinsListProps) => {
  const t = dictionary.marketCoinList as unknown as DictionaryMarketCoinList;
  const tg = dictionary.general as Record<string, string> | undefined;

  const currentPage = page ? Number(page) : 1;

  const marketsOverview = await getMarketsOverview({
    page: currentPage,
    pageSize: MARKETS_PAGE_SIZE,
    search: q,
    category: activeCategory,
  });

  const total = marketsOverview.stats.total ?? 0;
  const totalPages = Math.ceil(total / MARKETS_PAGE_SIZE);

  return (
    <section className="w-full bg-primary-foreground px-4 py-10 md:py-[50px]">
      <div className="mx-auto flex w-full max-w-[880px] flex-col items-center">
        <div className="mb-2.5 w-full rounded-2xl md:bg-background md:p-6">
          {/* ----title-&-search----------- */}
          <div className="flex w-full items-center justify-between">
            <h2 className="text-base font-bold text-foreground">{t?.title}</h2>
            {/*
              Both list controls read `useSearchParams()`. Under Cache
              Components that is URL data in a client component, which blocks
              the surrounding tree from prerendering unless it sits behind its
              own boundary — and this list is now rendered into the static shell
              (see the market pages' Suspense fallback). Isolating the controls
              keeps the coin table itself prerenderable, which is the part that
              matters for crawling.
            */}
            <Suspense fallback={null}>
              <CoinListSearchBox dictionary={dictionary} />
            </Suspense>
          </div>
          {/* ----category-------- */}
          <div className="mt-4 flex w-full flex-col justify-between gap-y-4 md:mt-6 md:flex-row md:items-center">
            <div className="scroll-hide flex items-center gap-x-2 overflow-x-auto">
              <Link
                href={`/markets`}
                scroll={false}
                data-attr="landing-markets-category-link-filter-by-all"
                id="landing-markets-category-link-filter-by-all"
                className={`shrink-0 cursor-pointer rounded-lg border px-3 py-2 text-xs font-medium ${activeCategory === "ALL" ? "border-orange-600 text-orange-600" : "border-border text-muted-foreground"}`}
              >
                همه
              </Link>
              {marketsOverview.categories?.map((item) => (
                <Link
                  key={item.coin_category_uuid}
                  href={
                    item.slug !== "ALL"
                      ? `/markets/category/${item.slug}`
                      : `/markets`
                  }
                  prefetch
                  scroll={false}
                  className={`shrink-0 cursor-pointer rounded-lg border px-3 py-2 text-xs font-medium ${activeCategory === item.slug ? "border-orange-600 text-orange-600" : "border-border text-muted-foreground"}`}
                  data-attr="landing-markets-category-link-filter-by-category"
                  id={`landing-markets-category-link-filter-by-${item.slug}`}
                  data-ph-capture-attribute-category={item.slug}
                >
                  {item.name_fa}
                </Link>
              ))}
            </div>
          </div>
          {/* ---------table--------------- */}
          <div className="hidden w-full lg:block">
            <CoinListCoins
              isMobile={false}
              list={marketsOverview.stats.items}
              t={t}
              tg={tg}
            />
          </div>
          <div className="w-full lg:hidden">
            <CoinListCoins
              isMobile={true}
              list={marketsOverview.stats.items}
              t={t}
              tg={tg}
            />
          </div>
        </div>
        {/* --------pagination------------- */}
        {totalPages > 1 && (
          <Suspense fallback={null}>
            <CoinListPagination
              currentPage={currentPage}
              totalPages={totalPages}
            />
          </Suspense>
        )}
      </div>
    </section>
  );
};

export default CoinsList;
