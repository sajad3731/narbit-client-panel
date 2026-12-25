"use client";

import { useFeatureDisabled } from "@/lib/features";
import { buildTradeHrefFromAsset } from "@/lib/trade-href";
import { usePricesGetMarketStatsV2Normalized } from "@narbit/data";
import { useMemo, useState } from "react";
import { decimalize, formatIrt } from "@narbit/utils";
import {
  formatIrtAmount,
  formatSignedPercent,
  formatUsdtAmount,
  parseNumericString,
} from "./functions";
import Link from "next/link";
import {
  Button,
  cn,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@narbit/uikit";
import { ChevronLeft } from "lucide-react";
import { Swiper, SwiperSlide } from "swiper/react";
import { FreeMode } from "swiper/modules";
import "swiper/css";
import "swiper/css/free-mode";
import { RemoteLogoImage } from "../remote-logo-image";
import { ApiError } from "../api-error";

type MarketFilter = "default" | "most_profitable" | "most_traded";
type MarketDisplayCurrency = "usdt" | "toman";

const MARKET_FILTERS: Array<{ key: MarketFilter; label: string }> = [
  { key: "default", label: "پیش‌فرض" },
  { key: "most_profitable", label: "پرسودترین" },
  { key: "most_traded", label: "بیشترین حجم" },
];

function CryptoMarketSection() {
  const [activeFilter, setActiveFilter] = useState<MarketFilter>("default");
  const [selectedCurrency, setSelectedCurrency] =
    useState<MarketDisplayCurrency>("usdt");
  const isTomanSelected = selectedCurrency === "toman";
  const priceUnitLabel = isTomanSelected ? "تومان" : "تتر";
  // CURRENCY_PRICE gates the quoted price; WALLET_PNL gates the 24h change %.
  const { isGated: priceGated } = useFeatureDisabled("CURRENCY_PRICE");
  const { isGated: pnlGated } = useFeatureDisabled("WALLET_PNL");

  const marketStatsParams = useMemo(
    () => ({
      sort_field: activeFilter,
      page: 1,
      page_size: 5,
    }),
    [activeFilter]
  );

  const marketStatsQuery =
    usePricesGetMarketStatsV2Normalized(marketStatsParams);

  const marketRows = useMemo(() => {
    if (marketStatsQuery.data?.status !== 200) {
      return [];
    }

    // V2 splits each coin into its USDT and Toman (IRR) markets. Rows —
    // price and 24h change — come from the market picked in the select.
    // Volume is a USDT column, so it always comes from the USDT market,
    // except for USDT itself, which only trades against Toman.
    const { usdt_items, irt_items } = marketStatsQuery.data.data;

    return (isTomanSelected ? irt_items : usdt_items).map((item) => {
      const code = item.currency.code?.toUpperCase() ?? "--";
      const name =
        item.currency.persian_name || item.currency.english_name || code;
      const numericChange = parseNumericString(item.change_24h) ?? 0;
      const priceValue = isTomanSelected
        ? formatIrtAmount(item.price_in_irt)
        : formatUsdtAmount(item.price_in_usdt);

      return {
        symbol: code,
        name,
        logo: item.currency.logo_url ?? "",
        price: priceValue,
        volume: formatIrt(decimalize(item.volume_24h_usd).toDP(2).toFixed(), {
          maximumFractionDigits: 2,
        }),
        change: formatSignedPercent(item.change_24h),
        positive: numericChange >= 0,
      };
    });
  }, [isTomanSelected, marketStatsQuery.data]);

  return (
    <div className="rounded-2xl bg-background sm:p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-foreground sm:text-lg">
          بازار ارزهای دیجیتال
        </h2>
        <Link
          href="/markets"
          data-attr="home-market-header-link-go-to-markets"
          id="home-market-header-link-go-to-markets"
        >
          <Button
            variant="secondary"
            size="sm"
            className="hidden gap-1 sm:flex"
          >
            مشاهده همه
            <ChevronLeft className="h-4 w-4 stroke-1" />
          </Button>
        </Link>
        <div className="flex min-w-[80px] sm:hidden">
          <Select
            dir="rtl"
            value={selectedCurrency}
            onValueChange={(value) =>
              setSelectedCurrency(value as MarketDisplayCurrency)
            }
          >
            <SelectTrigger
              className="h-auto px-3 py-2 text-xs"
              data-attr="home-market-mobile-currency-select-change-display-currency"
              id="home-market-mobile-currency-select-change-display-currency"
            >
              <SelectValue placeholder="انتخاب ارز" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="usdt">تتر</SelectItem>
              <SelectItem value="toman">تومان</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Filters */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <Swiper
            modules={[FreeMode]}
            freeMode
            slidesPerView="auto"
            spaceBetween={8}
            dir="rtl"
            className="w-full"
          >
            {MARKET_FILTERS.map((filter) => (
              <SwiperSlide key={filter.key} className="w-auto!">
                <Button
                  variant="outline"
                  size="sm"
                  className={cn(
                    "shrink-0 text-xs",
                    activeFilter === filter.key
                      ? "border-orange-600 text-orange-600"
                      : "text-muted-foreground"
                  )}
                  onClick={() => setActiveFilter(filter.key)}
                  data-attr={`home-market-filter-chip-filter-by-${filter.key}`}
                  id={`home-market-filter-chip-filter-by-${filter.key}`}
                >
                  {filter.label}
                </Button>
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
        <div className="hidden min-w-20 sm:flex">
          <Select
            dir="rtl"
            value={selectedCurrency}
            onValueChange={(value) =>
              setSelectedCurrency(value as MarketDisplayCurrency)
            }
          >
            <SelectTrigger
              className="h-auto px-3 py-2 text-xs"
              data-attr="home-market-currency-select-change-display-currency"
              id="home-market-currency-select-change-display-currency"
            >
              <SelectValue placeholder="انتخاب ارز" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="usdt">تتر</SelectItem>
              <SelectItem value="toman">تومان</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Desktop Table */}
      <div className="mt-6 hidden sm:block">
        {/* Table header – RTL: first child = rightmost */}
        <div className="flex items-center border-b border-border pb-3 text-xs text-muted-foreground">
          <div className="flex flex-1 items-center gap-1">
            <span>رمزارز</span>
          </div>
          <div className="flex flex-1 items-center gap-1">
            <span>حجم ۲۴ ساعت اخیر</span>
          </div>
          <div className="flex flex-1 items-center gap-1">
            <span>قیمت</span>
          </div>
          <div className="flex flex-1 items-center gap-1">
            <span>تغییرات ۲۴ ساعت</span>
          </div>
          <div className="w-[106px]" />
        </div>

        {/* Table rows */}
        {marketStatsQuery.isError ? (
          <div className="w-full py-10">
            <ApiError />
          </div>
        ) : (
          <>
            {marketStatsQuery.isLoading ? (
              <div className="flex flex-col gap-6 py-6">
                {Array.from({ length: 5 }).map((_, idx) => (
                  <div key={idx} className="flex animate-pulse items-center">
                    <div className="flex flex-1 items-center gap-2">
                      <div className="h-6 w-6 rounded-full bg-muted" />
                      <div className="h-4 w-20 rounded bg-muted" />
                      <div className="h-3 w-10 rounded bg-muted" />
                    </div>
                    <div className="flex-1">
                      <div className="h-4 w-24 rounded bg-muted" />
                    </div>
                    <div className="flex-1">
                      <div className="h-4 w-20 rounded bg-muted" />
                    </div>
                    <div className="flex-1">
                      <div className="h-4 w-16 rounded bg-muted" />
                    </div>
                    <div className="w-[106px]">
                      <div className="h-7 w-24 rounded bg-muted" />
                    </div>
                  </div>
                ))}
              </div>
            ) : marketRows.length === 0 ? (
              <div className="py-6 text-sm text-muted-foreground">
                اطلاعاتی برای نمایش وجود ندارد.
              </div>
            ) : (
              marketRows.map((crypto, index) => (
                <div key={crypto.symbol}>
                  <div className="flex items-center py-4">
                    <div className="flex flex-1 items-center gap-2">
                      <RemoteLogoImage
                        src={crypto.logo}
                        alt={crypto.name}
                        size={24}
                        fallbackText={crypto.symbol}
                      />
                      <span className="text-sm font-medium text-foreground">
                        {crypto.name}
                      </span>
                      <span className="text-sm text-muted-foreground">
                        {crypto.symbol}
                      </span>
                    </div>
                    <div className="flex-1">
                      <span className="text-sm text-foreground">
                        {crypto.volume} تتر
                      </span>
                    </div>
                    <div className="flex-1">
                      <span className="text-sm text-foreground">
                        {priceGated ? "-" : `${crypto.price} ${priceUnitLabel}`}
                      </span>
                    </div>
                    <div className="flex-1">
                      <span
                        className={cn(
                          "text-sm",
                          crypto.positive ? "text-emerald-500" : "text-red-500"
                        )}
                        dir="ltr"
                      >
                        {pnlGated ? "-" : crypto.change}
                      </span>
                    </div>
                    <Link
                      href={buildTradeHrefFromAsset(
                        crypto.symbol,
                        selectedCurrency
                      )}
                      className="w-[106px]"
                      data-attr="home-market-row-link-trade-asset"
                      id={`home-market-row-link-trade-asset-${crypto.symbol.toLowerCase()}`}
                      data-ph-capture-attribute-asset={crypto.symbol}
                    >
                      <Button
                        variant="outline"
                        size="sm"
                        className="gap-1 text-xs"
                      >
                        خرید و فروش
                        <ChevronLeft className="h-3 w-3 stroke-1" />
                      </Button>
                    </Link>
                  </div>
                  {index < marketRows.length - 1 && (
                    <div className="border-b border-border" />
                  )}
                </div>
              ))
            )}
          </>
        )}
      </div>

      {/* Mobile List – RTL: first child = rightmost */}
      <div className="mt-4 sm:hidden">
        {marketStatsQuery.isError ? (
          <div className="w-full rounded-lg border border-muted px-4 py-10">
            <ApiError />
          </div>
        ) : (
          <>
            {marketStatsQuery.isLoading ? (
              <div className="py-4 text-xs text-muted-foreground">
                در حال دریافت اطلاعات بازار...
              </div>
            ) : marketRows.length === 0 ? (
              <div className="py-4 text-xs text-muted-foreground">
                اطلاعاتی برای نمایش وجود ندارد.
              </div>
            ) : (
              marketRows.map((crypto, index) => (
                <div key={crypto.symbol}>
                  <Link
                    href={buildTradeHrefFromAsset(
                      crypto.symbol,
                      selectedCurrency
                    )}
                    className="flex items-center justify-between py-6"
                    data-attr="home-market-mobile-row-link-trade-asset"
                    id={`home-market-mobile-row-link-trade-asset-${crypto.symbol.toLowerCase()}`}
                    data-ph-capture-attribute-asset={crypto.symbol}
                  >
                    <div className="flex items-center gap-2">
                      <RemoteLogoImage
                        src={crypto.logo}
                        alt={crypto.name}
                        size={24}
                        fallbackText={crypto.symbol}
                      />
                      <span className="text-xs font-medium text-foreground">
                        {crypto.name}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {crypto.symbol}
                      </span>
                    </div>
                    <div className="flex gap-2">
                      <span
                        className={cn(
                          "ms-2 text-xs",
                          crypto.positive ? "text-emerald-500" : "text-red-500"
                        )}
                      >
                        {pnlGated ? "-" : crypto.change}
                      </span>
                      <span className="text-xs text-foreground">
                        {priceGated ? "-" : `${crypto.price} ${priceUnitLabel}`}
                      </span>
                    </div>
                  </Link>
                  {index < marketRows.length - 1 && (
                    <div className="border-b border-border" />
                  )}
                </div>
              ))
            )}

            <Link
              href="/markets"
              className="w-full"
              data-attr="home-market-mobile-footer-link-go-to-markets"
              id="home-market-mobile-footer-link-go-to-markets"
            >
              <Button variant="secondary" className="mt-4 w-full gap-1">
                مشاهده همه
                <ChevronLeft className="h-4 w-4 stroke-1" />
              </Button>
            </Link>
          </>
        )}
      </div>
    </div>
  );
}

export default CryptoMarketSection;
