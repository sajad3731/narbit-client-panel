"use client";

import { useIsMobile } from "@/lib/hooks/useIsMobile";
import { useSignedIn } from "@/lib/hooks/useSession";
import { panelTradeCta } from "@/lib/utils/panel-links";
import { type Dictionary } from "@narbit/i18n";
import {
  Button,
  cn,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
  Input,
  SearchBar,
  Skeleton,
  Tabs,
  TabsList,
  TabsTrigger,
} from "@narbit/uikit";
import { useCallback, useEffect, useMemo, useState } from "react";
import { normalizeAmountInput } from "@/lib/utils/normalizeAmountInput";
import { useDebounce } from "@/lib/hooks/useDebounce";

import { ChevronDown } from "lucide-react";
import { decimalize, formatNumberWithCommas } from "@narbit/utils";
import {
  type CurrencyMeta,
  type CurrencyType,
  getContentGetPublicOtcQuoteQueryKey,
  getContentListPublicOtcQuotesForBaseQueryKey,
  type OTCQuoteForBaseOutputDTOV1,
  useContentGetPublicOtcQuote,
  useContentListPublicOtcBases,
  useContentListPublicOtcQuotesForBase,
} from "@narbit/data";
import Link from "next/link";
import { RemoteLogoImage } from "../../_components/remote-logo-image";

interface SimpleTradeProps {
  dictionary: Dictionary;
  type: "mobile" | "desktop";
  fixedBaseCoinCode?: string;
}

const SimpleTrade = ({
  dictionary,
  type,
  fixedBaseCoinCode,
}: SimpleTradeProps) => {
  const isMobile = useIsMobile();
  const signedIn = useSignedIn();
  const tg = dictionary.general as Record<string, string> | undefined;
  const t = dictionary.marketsSimpleTrade as {
    payment: string;
    receive: string;
    priceLabel: string;
    buyButton: string;
    sellButton: string;
    footerText: string;
    paymentCurrency: string;
    receivedCurrency: string;
  };
  const [mode, setMode] = useState<"buy" | "sell">("buy");
  const [quoteAmount, setQuoteAmount] = useState("");
  const [baseAmount, setBaseAmount] = useState("");

  const [isQuoteOptionsModalOpen, setIsQuoteOptionsModalOpen] = useState(false);
  const [isBaseOptionsModalOpen, setIsBaseOptionsModalOpen] = useState(false);

  const [activeInput, setActiveInput] = useState<"base" | "quote" | null>(null);

  const [activeBase, setActiveBase] = useState<CurrencyMeta | null>(null);
  const [activeQuote, setActiveQuote] =
    useState<OTCQuoteForBaseOutputDTOV1 | null>(null);

  const { data: otc } = useContentGetPublicOtcQuote(
    activeBase?.code as CurrencyType,
    activeQuote?.quote_currency.code as CurrencyType,
    { side: mode === "buy" ? "BUY" : "SELL" },
    {
      query: {
        enabled: !!activeBase && !!activeQuote,
        queryKey: getContentGetPublicOtcQuoteQueryKey(
          activeBase?.code as CurrencyType,
          activeQuote?.quote_currency.code as CurrencyType,
          { side: mode === "buy" ? "BUY" : "SELL" }
        ),
        refetchInterval: 60 * 1 * 1000,
        refetchIntervalInBackground: false,
      },
    }
  );

  const baseDp = otc?.data
    ? decimalize(otc?.data.base_currency.precision).dp()
    : 1;
  const quoteDp = otc?.data
    ? decimalize(otc?.data.quote_currency.precision).dp()
    : 1;

  const price =
    !!activeQuote && otc
      ? activeQuote?.quote_currency.code === "IRR"
        ? decimalize(otc.data.applied_price).dividedBy(10).abs().toFixed()
        : decimalize(otc.data.applied_price).abs().toFixed()
      : 0;

  const minOrderValue = otc?.data
    ? otc.data.quote_currency.code === "IRR"
      ? decimalize(otc.data.min_order_value)
          .dividedBy(10)
          .toDP(quoteDp)
          .toFixed()
      : decimalize(otc.data.min_order_value).toDP(quoteDp).toFixed()
    : 0;

  const maxOrderValue = otc?.data
    ? otc.data.quote_currency.code === "IRR"
      ? decimalize(otc.data.max_order_value)
          .dividedBy(10)
          .toDP(quoteDp)
          .toFixed()
      : decimalize(otc.data.max_order_value).toDP(quoteDp).toFixed()
    : 0;

  const handleQuoteAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const valueWithoutComma = e.target.value.replace(/,/g, "");
    const v = normalizeAmountInput(valueWithoutComma, quoteDp);
    if (!v.trim()) {
      setQuoteAmount("");
      setBaseAmount("");
      return;
    }
    if (activeInput === "quote") {
      if (price) {
        setQuoteAmount(formatNumberWithCommas(v));
        setBaseAmount(
          formatNumberWithCommas(
            decimalize(v).dividedBy(price).toDP(baseDp).toFixed()
          )
        );
      }
    }
  };

  const handleBaseAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const valueWithoutComma = e.target.value.replace(/,/g, "");
    const v = normalizeAmountInput(valueWithoutComma, baseDp);
    if (!v.trim()) {
      setQuoteAmount("");
      setBaseAmount("");
      return;
    }
    if (activeInput === "base") {
      if (price) {
        setBaseAmount(formatNumberWithCommas(v));
        setQuoteAmount(
          formatNumberWithCommas(
            decimalize(price).mul(v).toDP(quoteDp).toFixed()
          )
        );
      }
    }
  };

  const selectQuoteCoin = useCallback((coin: OTCQuoteForBaseOutputDTOV1) => {
    setIsQuoteOptionsModalOpen(false);
    setActiveQuote(coin);
  }, []);

  const selectBaseCoin = useCallback((coin: CurrencyMeta) => {
    setIsBaseOptionsModalOpen(false);
    setActiveBase(coin);
  }, []);

  return (
    <>
      {((type === "mobile" && isMobile) ||
        (type === "desktop" && !isMobile)) && (
        <div className="w-full rounded-3xl bg-background px-4 py-10 md:py-4">
          <Tabs
            value={mode}
            onValueChange={(v) => {
              setMode(v as "buy" | "sell");
              setBaseAmount("");
              setQuoteAmount("");
            }}
            className="flex w-full flex-col gap-4"
            dir="rtl"
          >
            <TabsList className="h-10 w-full rounded-lg bg-secondary p-1">
              <TabsTrigger
                value="buy"
                className={cn(
                  "h-full flex-1 rounded-md text-sm font-medium transition-all",
                  "data-[state=active]:bg-green-500/20 data-[state=active]:text-green-500 data-[state=active]:shadow-sm",
                  "data-[state=inactive]:text-muted-foreground"
                )}
                data-attr="landing-simple-trade-mode-tab-switch-to-buy"
                id="landing-simple-trade-mode-tab-switch-to-buy"
              >
                {tg?.buy}
              </TabsTrigger>
              <TabsTrigger
                value="sell"
                className={cn(
                  "h-full flex-1 rounded-md text-sm font-medium transition-all",
                  "data-[state=active]:bg-destructive/20 data-[state=active]:text-destructive data-[state=active]:shadow-sm",
                  "data-[state=inactive]:text-muted-foreground"
                )}
                data-attr="landing-simple-trade-mode-tab-switch-to-sell"
                id="landing-simple-trade-mode-tab-switch-to-sell"
              >
                {tg?.sell}
              </TabsTrigger>
            </TabsList>

            <div
              className={`flex gap-y-4 ${mode === "buy" ? "flex-col" : "flex-col-reverse"}`}
            >
              <div>
                <span className="w-full text-sm leading-6 font-semibold text-foreground">
                  {mode === "buy" ? t.payment : t?.receive}
                </span>
                <div className="mt-2 flex w-full items-center gap-x-2 rounded-2xl bg-primary-foreground p-4">
                  <QuoteCoinOptionsModalDrawer
                    title={
                      mode === "buy" ? t?.paymentCurrency : t?.receivedCurrency
                    }
                    isOpen={isQuoteOptionsModalOpen}
                    onOpen={() => {
                      setIsQuoteOptionsModalOpen(true);
                    }}
                    onClose={() => {
                      setIsQuoteOptionsModalOpen(false);
                    }}
                    selectBaseCoin={selectBaseCoin}
                    selectQuoteCoin={selectQuoteCoin}
                    activeBase={activeBase}
                    activeQuote={activeQuote}
                    dictionary={dictionary}
                  />

                  <Input
                    className="flex-1 border-none bg-transparent px-0 text-base font-semibold tracking-tight tabular-nums placeholder:font-normal placeholder:text-muted-foreground/70"
                    dir="ltr"
                    inputMode="decimal"
                    value={quoteAmount}
                    onChange={handleQuoteAmountChange}
                    placeholder={
                      otc?.data
                        ? `${formatNumberWithCommas(minOrderValue)} ~ ${formatNumberWithCommas(maxOrderValue)}`
                        : "0.0"
                    }
                    id="landing-simple-trade-quote-amount-input-enter-quote-amount"
                    data-attr="landing-simple-trade-quote-amount-input-enter-quote-amount"
                    onFocus={() => {
                      setActiveInput("quote");
                    }}
                    onBlur={() => {
                      setActiveInput(null);
                    }}
                  />
                </div>
              </div>

              <div>
                <span className="w-full text-sm leading-6 font-semibold text-foreground">
                  {mode === "buy" ? t?.receive : t?.payment}
                </span>
                <div className="mt-2 flex w-full items-center gap-x-2 rounded-2xl bg-primary-foreground p-4">
                  <BaseCoinOptionsModalDrawer
                    title={
                      mode === "buy" ? t.receivedCurrency : t.paymentCurrency
                    }
                    isOpen={isBaseOptionsModalOpen}
                    onOpen={() => {
                      setIsBaseOptionsModalOpen(true);
                    }}
                    onClose={() => {
                      setIsBaseOptionsModalOpen(false);
                    }}
                    selectBaseCoin={selectBaseCoin}
                    selectQuoteCoin={selectQuoteCoin}
                    activeBase={activeBase}
                    activeQuote={activeQuote}
                    fixedBaseCoinCode={fixedBaseCoinCode}
                    dictionary={dictionary}
                  />

                  <Input
                    className="flex-1 border-none bg-transparent px-0 text-base font-semibold tracking-tight tabular-nums placeholder:font-normal placeholder:text-muted-foreground/70"
                    dir="ltr"
                    inputMode="decimal"
                    value={baseAmount}
                    onChange={handleBaseAmountChange}
                    placeholder="0.0"
                    id="landing-simple-trade-base-amount-input-enter-base-amount"
                    data-attr="landing-simple-trade-base-amount-input-enter-base-amount"
                    onFocus={() => {
                      setActiveInput("base");
                    }}
                    onBlur={() => {
                      setActiveInput(null);
                    }}
                  />
                </div>
              </div>
            </div>

            <div className="flex w-full items-center justify-between gap-2">
              <div className="text-[13px] leading-5 font-medium text-muted-foreground">
                قیمت تقریبی
              </div>
              <div
                className="text-[13px] leading-5 font-semibold text-foreground tabular-nums"
                style={{ direction: "ltr" }}
              >
                1 {activeBase?.code} ≈ {formatNumberWithCommas(price)}{" "}
                {activeQuote?.quote_currency.code}
              </div>
            </div>

            <Link
              href={panelTradeCta({
                base: activeBase?.code,
                quote: activeQuote?.quote_currency.code,
                signedIn,
              })}
              className="w-full"
              data-attr="landing-simple-trade-cta-link-go-to-signin"
              id="landing-simple-trade-cta-link-go-to-signin"
            >
              <Button
                className={cn(
                  "w-full text-primary-foreground",
                  mode === "buy" ? "bg-green-500/80" : "bg-destructive/80"
                )}
              >
                {mode === "buy" ? t?.buyButton : t?.sellButton}
              </Button>
            </Link>
          </Tabs>
          {/* ------footer--------------- */}
          <p className="mt-4 w-full text-center text-xs leading-5 text-muted-foreground">
            {t?.footerText}
          </p>
        </div>
      )}
    </>
  );
};

export default SimpleTrade;

interface BaseAndQuoteCoinOptionsModalDrawerProps {
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
  selectBaseCoin: (coin: CurrencyMeta) => void;
  selectQuoteCoin: (coin: OTCQuoteForBaseOutputDTOV1) => void;
  title: string;
  activeBase: CurrencyMeta | null;
  activeQuote: OTCQuoteForBaseOutputDTOV1 | null;
  fixedBaseCoinCode?: string;
  dictionary: Dictionary;
}

const BaseCoinOptionsModalDrawer = ({
  isOpen,
  onOpen,
  onClose,
  title,
  selectBaseCoin,
  selectQuoteCoin,
  activeBase,
  activeQuote,
  fixedBaseCoinCode,
  dictionary,
}: BaseAndQuoteCoinOptionsModalDrawerProps) => {
  const [searchQuery, setSearchQuery] = usePickerSearch(isOpen);
  const debouncedSearch = useDebounce(searchQuery.trim(), 500);
  // the picker never opens for a fixed coin, so its list only has to resolve that coin
  const search = fixedBaseCoinCode ?? (debouncedSearch || undefined);

  const { data, isLoading } = useContentListPublicOtcBases({
    page: 1,
    page_size: 100,
    search,
  });

  const baseList = useMemo(
    () =>
      data?.data.bases.map((item) => {
        return item.currency;
      }) ?? [],
    [data]
  );

  useEffect(() => {
    if (baseList.length === 0) return;

    if (fixedBaseCoinCode) {
      const fixedCoin = baseList.find(
        (item) => item.code === fixedBaseCoinCode
      );

      if (fixedCoin && fixedCoin.code !== activeBase?.code) {
        selectBaseCoin(fixedCoin);
      }
    } else if (!activeBase && !search) {
      const usdt = baseList.find((item) => item.code === "USDT");
      selectBaseCoin(usdt ?? baseList[0]);
    }
  }, [activeBase, baseList, fixedBaseCoinCode, search, selectBaseCoin]);

  return (
    <CoinOptionsModalDrawer
      isOpen={isOpen}
      onOpen={onOpen}
      onClose={onClose}
      title={title}
      baseList={baseList}
      quoteList={[]}
      type="base"
      selectBaseCoin={selectBaseCoin}
      selectQuoteCoin={selectQuoteCoin}
      activeBase={activeBase}
      activeQuote={activeQuote}
      fixedBaseCoinCode={fixedBaseCoinCode}
      dictionary={dictionary}
      isLoading={isLoading}
      searchQuery={searchQuery}
      onSearchQueryChange={setSearchQuery}
    />
  );
};

const QuoteCoinOptionsModalDrawer = ({
  isOpen,
  onOpen,
  onClose,
  title,
  selectBaseCoin,
  selectQuoteCoin,
  activeBase,
  activeQuote,
  dictionary,
}: BaseAndQuoteCoinOptionsModalDrawerProps) => {
  const { data, isLoading } = useContentListPublicOtcQuotesForBase(
    (activeBase?.code as CurrencyType) ?? "USDT",
    {
      query: {
        queryKey: getContentListPublicOtcQuotesForBaseQueryKey(
          (activeBase?.code as CurrencyType) ?? "USDT"
        ),
        enabled: !!activeBase,
      },
    }
  );

  const quoteList = useMemo(
    () =>
      data?.data.quotes.map((item) => {
        return item;
      }) ?? [],
    [data]
  );

  const [searchQuery, setSearchQuery] = usePickerSearch(isOpen);
  const normalizedQuery = searchQuery.trim().toLowerCase();

  // the quotes endpoint has no search param and returns every quote, so filter locally
  const filteredQuoteList = useMemo(
    () =>
      quoteList.filter((item) =>
        matchesCoinSearch(item.quote_currency, normalizedQuery)
      ),
    [quoteList, normalizedQuery]
  );

  useEffect(() => {
    if (!activeBase || quoteList.length === 0) return;

    if (!activeQuote) {
      const irr = quoteList.find((item) => item.quote_currency.code === "IRR");
      selectQuoteCoin(irr ?? quoteList[0]);
    } else {
      const currentQuote = quoteList.find(
        (item) => item.quote_currency.code === activeQuote.quote_currency.code
      );

      if (!currentQuote) {
        selectQuoteCoin(quoteList[0]);
      }
    }
  }, [activeBase, activeQuote, quoteList, selectQuoteCoin]);

  return (
    <CoinOptionsModalDrawer
      isOpen={isOpen}
      onOpen={onOpen}
      onClose={onClose}
      title={title}
      baseList={[]}
      quoteList={filteredQuoteList}
      type="quote"
      selectBaseCoin={selectBaseCoin}
      selectQuoteCoin={selectQuoteCoin}
      activeBase={activeBase}
      activeQuote={activeQuote}
      dictionary={dictionary}
      // the quotes query stays disabled until the bases resolve an active base
      isLoading={isLoading || !activeBase}
      searchQuery={searchQuery}
      onSearchQueryChange={setSearchQuery}
    />
  );
};

const usePickerSearch = (isOpen: boolean) => {
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- clear the search when the modal closes
    if (!isOpen) setSearchQuery("");
  }, [isOpen]);

  return [searchQuery, setSearchQuery] as const;
};

const matchesCoinSearch = (coin: CurrencyMeta, query: string) =>
  [
    coin.code,
    coin.persian_name,
    coin.english_name,
    ...(coin.code === "IRR" ? ["tmn", "تومان"] : []),
  ].some((value) => value?.toLowerCase().includes(query));

const COIN_LIST_SKELETON_ROWS = 8;

// mirrors a coin row (logo, persian name, code) so the list keeps its shape while loading
const CoinListSkeleton = () => (
  <div role="status" aria-busy>
    {Array.from({ length: COIN_LIST_SKELETON_ROWS }, (_, index) => (
      <div
        key={index}
        className="flex w-full items-center gap-x-2 border-b border-border px-1 py-4 last:border-none"
      >
        <Skeleton announce={false} className="h-6 w-6 rounded-full" />
        <Skeleton announce={false} className="h-3 w-20" />
        <Skeleton announce={false} className="h-3 w-10" />
      </div>
    ))}
  </div>
);

interface CoinOptionsModalDrawerProps {
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
  title: string;
  baseList: CurrencyMeta[];
  quoteList: OTCQuoteForBaseOutputDTOV1[];
  type: "base" | "quote";
  selectBaseCoin: (coin: CurrencyMeta) => void;
  selectQuoteCoin: (coin: OTCQuoteForBaseOutputDTOV1) => void;
  activeBase: CurrencyMeta | null;
  activeQuote: OTCQuoteForBaseOutputDTOV1 | null;
  fixedBaseCoinCode?: string;
  dictionary: Dictionary;
  isLoading: boolean;
  searchQuery: string;
  onSearchQueryChange: (value: string) => void;
}

const CoinOptionsModalDrawer = ({
  isOpen,
  onOpen,
  onClose,
  title,
  baseList,
  quoteList,
  type,
  selectBaseCoin,
  selectQuoteCoin,
  activeBase,
  activeQuote,
  fixedBaseCoinCode,
  dictionary,
  isLoading,
  searchQuery,
  onSearchQueryChange,
}: CoinOptionsModalDrawerProps) => {
  const isMobile = useIsMobile();
  const tc = dictionary.common as Record<string, string> | undefined;

  const isListEmpty =
    type === "base" ? baseList.length === 0 : quoteList.length === 0;

  const searchBar = (
    <SearchBar
      value={searchQuery}
      onChange={(e) => onSearchQueryChange(e.target.value)}
      placeholder={tc?.search ?? "جستجو"}
      data-attr={`landing-simple-trade-${type}-picker-search-input`}
      id={`landing-simple-trade-${type}-picker-search-input`}
      containerClassName="w-full my-3"
    />
  );

  const listStatus = isLoading ? (
    <CoinListSkeleton />
  ) : (
    isListEmpty && (
      <div className="flex flex-1 items-center justify-center py-8 text-center text-sm text-muted-foreground">
        {tc?.noResults ?? "نتیجه‌ای یافت نشد"}
      </div>
    )
  );

  return (
    <>
      {isMobile ? (
        <Drawer
          open={isOpen}
          onOpenChange={(value) => {
            if (!value) {
              onClose();
            }
          }}
        >
          <DrawerTrigger
            asChild
            onClick={() => {
              if (!(type === "base" && !!fixedBaseCoinCode)) {
                onOpen();
              }
            }}
          >
            <div
              className={`w-[200px] rounded-lg ${type === "base" && !!fixedBaseCoinCode ? "border-none" : "border"} flex cursor-pointer items-center justify-between border-border p-2`}
              data-attr={`landing-simple-trade-${type}-picker-drawer-trigger-open-currency-picker`}
              id={`landing-simple-trade-${type}-picker-drawer-trigger-open-currency-picker`}
            >
              <div className="flex items-center gap-x-2">
                <RemoteLogoImage
                  src={
                    type === "base"
                      ? activeBase?.logo_url
                      : activeQuote?.quote_currency.logo_url
                  }
                  alt={
                    (type === "base"
                      ? activeBase?.code
                      : activeQuote?.quote_currency.code) ?? ""
                  }
                  fallbackText={
                    (type === "base"
                      ? activeBase?.code
                      : activeQuote?.quote_currency.code) ?? ""
                  }
                  size={24}
                  className="h-6 w-6"
                  pending={
                    !(type === "base"
                      ? activeBase?.code
                      : activeQuote?.quote_currency.code)
                  }
                />
                <span className="text-sm font-medium text-muted-foreground">
                  {type === "base"
                    ? activeBase?.code
                    : activeQuote?.quote_currency.code}
                </span>
              </div>
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            </div>
          </DrawerTrigger>
          <DrawerContent
            dir="rtl"
            className="z-100 max-h-[90dvh] max-w-[100vw] rounded-3xl border bg-background p-4 sm:max-w-[372px] [&>button]:hidden"
          >
            <DrawerHeader className="text-md flex-1 text-right font-bold text-foreground">
              <div className="flex items-center justify-between gap-3">
                <DrawerTitle className="text-md flex-1 text-right font-bold text-foreground">
                  {title}
                </DrawerTitle>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-md px-2.5 py-1 text-[#A3A3A3] transition-colors hover:text-white"
                  aria-label="بستن"
                  data-attr={`landing-simple-trade-${type}-picker-drawer-close-btn-close-picker`}
                  id={`landing-simple-trade-${type}-picker-drawer-close-btn-close-picker`}
                >
                  <span className="text-lg leading-none">×</span>
                </button>
              </div>
            </DrawerHeader>
            {searchBar}
            {/* only the base list searches through the API, so only it reserves a fixed height;
                the quote list keeps a floor tall enough for the empty state so searching never grows it */}
            <div
              className={cn(
                "flex w-full flex-col overflow-y-auto",
                type === "base" ? "h-[60dvh]" : "max-h-[60dvh] min-h-24"
              )}
            >
              {listStatus}
              {type === "base"
                ? baseList.map((item) => (
                    <div
                      key={item.code}
                      className="flex w-full cursor-pointer items-center gap-x-2 border-b border-border px-1 py-4 last:border-none hover:bg-muted"
                      onClick={() => {
                        selectBaseCoin(item);
                      }}
                      data-attr="landing-simple-trade-base-picker-row-select-currency"
                      id={`landing-simple-trade-base-picker-row-select-currency-${item.code.toLowerCase()}`}
                      data-ph-capture-attribute-asset={item.code}
                    >
                      <RemoteLogoImage
                        src={item.logo_url}
                        alt={item.code}
                        fallbackText={item.code}
                        size={24}
                        className="h-6 w-6"
                      />
                      <span className="text-xs font-medium text-foreground">
                        {item.persian_name}
                      </span>
                      <span className="text-xs font-medium text-muted-foreground">
                        {item.code}
                      </span>
                    </div>
                  ))
                : quoteList.map((item) => (
                    <div
                      key={item.quote_currency.code}
                      className="flex w-full cursor-pointer items-center gap-x-2 border-b border-border px-1 py-4 last:border-none hover:bg-muted"
                      onClick={() => {
                        selectQuoteCoin(item);
                      }}
                      data-attr="landing-simple-trade-quote-picker-row-select-currency"
                      id={`landing-simple-trade-quote-picker-row-select-currency-${item.quote_currency.code.toLowerCase()}`}
                      data-ph-capture-attribute-asset={item.quote_currency.code}
                    >
                      <RemoteLogoImage
                        src={item.quote_currency.logo_url}
                        alt={item.quote_currency.code}
                        fallbackText={item.quote_currency.code}
                        size={24}
                        className="h-6 w-6"
                      />
                      <span className="text-xs font-medium text-foreground">
                        {item.quote_currency.persian_name}
                      </span>
                      <span className="text-xs font-medium text-muted-foreground">
                        {item.quote_currency.code}
                      </span>
                    </div>
                  ))}
            </div>
          </DrawerContent>
        </Drawer>
      ) : (
        <Dialog
          open={isOpen}
          onOpenChange={(value) => {
            if (!value) {
              onClose();
            }
          }}
        >
          <DialogTrigger
            asChild
            onClick={() => {
              if (!(type === "base" && !!fixedBaseCoinCode)) {
                onOpen();
              }
            }}
          >
            <div
              className={`w-[200px] rounded-lg ${type === "base" && !!fixedBaseCoinCode ? "border-none" : "cursor-pointer border"} flex items-center justify-between border-border p-2`}
              data-attr={`landing-simple-trade-${type}-picker-dialog-trigger-open-currency-picker`}
              id={`landing-simple-trade-${type}-picker-dialog-trigger-open-currency-picker`}
            >
              <div className="flex items-center gap-x-2">
                <RemoteLogoImage
                  src={
                    type === "base"
                      ? activeBase?.logo_url
                      : activeQuote?.quote_currency.logo_url
                  }
                  alt={
                    (type === "base"
                      ? activeBase?.code
                      : activeQuote?.quote_currency.code) ?? ""
                  }
                  fallbackText={
                    (type === "base"
                      ? activeBase?.code
                      : activeQuote?.quote_currency.code) ?? ""
                  }
                  size={24}
                  className="h-6 w-6"
                  pending={
                    !(type === "base"
                      ? activeBase?.code
                      : activeQuote?.quote_currency.code)
                  }
                />
                <span className="text-sm font-medium text-muted-foreground">
                  {type === "base"
                    ? activeBase?.code
                    : activeQuote?.quote_currency.code === "IRR"
                      ? "TMN"
                      : activeQuote?.quote_currency.code}
                </span>
              </div>
              {!(type === "base" && !!fixedBaseCoinCode) && (
                <ChevronDown className="h-4 w-4 text-muted-foreground" />
              )}
            </div>
          </DialogTrigger>
          <DialogContent
            dir="rtl"
            className="z-100 max-w-[100vw] rounded-3xl border bg-background p-4 sm:max-w-[372px] [&>button]:hidden"
          >
            <DialogHeader className="space-y-0 px-1 sm:text-right">
              <div className="flex items-center justify-between gap-3">
                <DialogTitle className="text-md flex-1 text-right font-bold text-foreground">
                  {title}
                </DialogTitle>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                  }}
                  className="rounded-md px-2.5 py-1 text-[#A3A3A3] transition-colors hover:text-white"
                  aria-label="بستن"
                  data-attr={`landing-simple-trade-${type}-picker-dialog-close-btn-close-picker`}
                  id={`landing-simple-trade-${type}-picker-dialog-close-btn-close-picker`}
                >
                  <span className="text-lg leading-none">×</span>
                </button>
              </div>
            </DialogHeader>
            {searchBar}
            <div className="h-[min(480px,65dvh)] w-full overflow-y-auto">
              {listStatus}
              {type === "base"
                ? baseList.map((item) => (
                    <div
                      key={item.code}
                      className="flex w-full cursor-pointer items-center gap-x-2 border-b border-border px-1 py-4 last:border-none hover:bg-muted"
                      onClick={() => {
                        selectBaseCoin(item);
                      }}
                      data-attr="landing-simple-trade-base-picker-row-select-currency"
                      id={`landing-simple-trade-base-picker-row-select-currency-${item.code.toLowerCase()}`}
                      data-ph-capture-attribute-asset={item.code}
                    >
                      <RemoteLogoImage
                        src={item.logo_url}
                        alt={item.code}
                        fallbackText={item.code}
                        size={24}
                        className="h-6 w-6"
                      />
                      <span className="text-xs font-medium text-foreground">
                        {item.persian_name}
                      </span>
                      <span className="text-xs font-medium text-muted-foreground">
                        {item.code}
                      </span>
                    </div>
                  ))
                : quoteList.map((item) => (
                    <div
                      key={item.quote_currency.code}
                      className="flex w-full cursor-pointer items-center gap-x-2 border-b border-border px-1 py-4 last:border-none hover:bg-muted"
                      onClick={() => {
                        selectQuoteCoin(item);
                      }}
                      data-attr="landing-simple-trade-quote-picker-row-select-currency"
                      id={`landing-simple-trade-quote-picker-row-select-currency-${item.quote_currency.code.toLowerCase()}`}
                      data-ph-capture-attribute-asset={item.quote_currency.code}
                    >
                      <RemoteLogoImage
                        src={item.quote_currency.logo_url}
                        alt={item.quote_currency.code}
                        fallbackText={item.quote_currency.code}
                        size={24}
                        className="h-6 w-6"
                      />
                      <span className="text-xs font-medium text-foreground">
                        {item.quote_currency.code === "IRR"
                          ? "تومان"
                          : item.quote_currency.persian_name}
                      </span>
                      <span className="text-xs font-medium text-muted-foreground">
                        {item.quote_currency.code === "IRR"
                          ? "TMN"
                          : item.quote_currency.code}
                      </span>
                    </div>
                  ))}
            </div>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
};
