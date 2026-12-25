"use client";

import React, { useCallback, useState, useEffect, useRef } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import { Loader2, Star } from "lucide-react";
import { cn, SearchBar, Skeleton } from "@narbit/uikit";
import { RemoteLogoImage } from "@/components/remote-logo-image";
import {
  type OTCBaseCurrencyOutputDTOV1,
  type OTCQuoteForBaseOutputDTOV1,
} from "@narbit/data/model";
import { DrawerOrModal } from "@/components/drawer-or-modal";
import { useDebounce } from "@/lib/hooks/useDebounce";
import { useOtcSearchBaseCurrenciesInfinite } from "./use-otc-search-base-currencies-infinite";

export type CurrencyPickerItem = {
  code: string;
  nameFa?: string;
  nameEn?: string;
  isFavorite?: boolean;
};
type TabKey = "all" | "fav";
type CurrencyOption = OTCBaseCurrencyOutputDTOV1 | OTCQuoteForBaseOutputDTOV1;

const ROW_ESTIMATE_PX = 56;
const OVERSCAN = 6;
const FETCH_MORE_THRESHOLD = 5;

const isBaseCurrencyOption = (
  item: CurrencyOption
): item is OTCBaseCurrencyOutputDTOV1 => "currency" in item;

const getCurrencyMeta = (item: CurrencyOption) =>
  isBaseCurrencyOption(item) ? item.currency : item.quote_currency;

const getCurrencyCode = (item: CurrencyOption) => getCurrencyMeta(item).code;

const getIsFavorite = (item: CurrencyOption) =>
  isBaseCurrencyOption(item) ? item.is_favorite : false;

function CurrencyPickerRow({
  item,
  selectedCode,
  onSelect,
  onOpenChange,
  onToggleFavorite,
  favoritePendingCode,
}: {
  item: CurrencyOption;
  selectedCode: string;
  onSelect: (code: string) => void;
  onOpenChange: (o: boolean) => void;
  onToggleFavorite?: (
    code: string,
    isFavorite: boolean
  ) => void | Promise<void>;
  favoritePendingCode?: string | null;
}) {
  const currencyMeta = getCurrencyMeta(item);
  const code = getCurrencyCode(item);
  const isFav = getIsFavorite(item);
  const isFavoriteBusy =
    favoritePendingCode?.toUpperCase() === code.toUpperCase();
  const isSelected = selectedCode.toUpperCase() === code.toUpperCase();

  const selectRow = () => {
    onSelect(code);
    onOpenChange(false);
  };

  const onStar = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!onToggleFavorite) return;
    void onToggleFavorite(code, isFav);
  };

  return (
    // Row is a div so the favorite star can stay a real <button>
    // without nesting interactive elements (invalid HTML / hydration).
    <div
      role="option"
      tabIndex={0}
      aria-selected={isSelected}
      className={cn(
        "flex w-full cursor-pointer items-center justify-between border-b border-muted py-3 text-right transition-colors last:border-b-0 hover:bg-white/5"
      )}
      onClick={selectRow}
      data-attr="trade-currency-picker-row-select-currency"
      id={`trade-currency-picker-row-select-currency-${code.toLowerCase()}`}
      data-ph-capture-attribute-asset={code}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          selectRow();
        }
      }}
    >
      <div className="flex min-w-0 flex-1 items-center gap-3" dir="rtl">
        {onToggleFavorite && (
          <button
            type="button"
            className="shrink-0 p-0.5 text-muted-foreground hover:text-foreground disabled:opacity-50"
            onClick={onStar}
            aria-pressed={isFav}
            aria-label="علاقه‌مندی"
            disabled={isFavoriteBusy}
            data-attr="trade-currency-picker-favorite-btn-toggle-favorite"
            id={`trade-currency-picker-favorite-btn-toggle-favorite-${code.toLowerCase()}`}
            data-ph-capture-attribute-asset={code}
          >
            <Star
              className="size-5"
              fill={isFav ? "currentColor" : "none"}
              stroke="currentColor"
            />
          </button>
        )}

        <RemoteLogoImage
          src={
            currencyMeta.logo_url?.startsWith("http")
              ? currencyMeta.logo_url
              : null
          }
          alt={currencyMeta.english_name}
          size={24}
          fallbackText={currencyMeta.code}
        />
        <span className="min-w-0 truncate text-sm font-medium text-foreground">
          {currencyMeta.persian_name}
        </span>
        <span
          className="shrink-0 text-end text-sm text-muted-foreground"
          dir="ltr"
        >
          {currencyMeta.code}
        </span>
      </div>
    </div>
  );
}

function VirtualCurrencyList({
  items,
  selectedCode,
  onSelect,
  onOpenChange,
  onToggleFavorite,
  favoritePendingCode,
  isLoading,
  isFetchingNextPage,
  hasNextPage,
  fetchNextPage,
  searchPending,
  title,
}: {
  items: CurrencyOption[];
  selectedCode: string;
  onSelect: (code: string) => void;
  onOpenChange: (o: boolean) => void;
  onToggleFavorite?: (
    code: string,
    isFavorite: boolean
  ) => void | Promise<void>;
  favoritePendingCode?: string | null;
  isLoading: boolean;
  isFetchingNextPage?: boolean;
  hasNextPage?: boolean;
  fetchNextPage?: () => void;
  searchPending?: boolean;
  title: string;
}) {
  const parentRef = useRef<HTMLDivElement>(null);
  const fetchingRef = useRef(false);

  // TanStack Virtual returns unstable function identities; React Compiler must skip this call.
  // eslint-disable-next-line react-hooks/incompatible-library -- useVirtualizer API is incompatible with React Compiler memoization
  const virtualizer = useVirtualizer({
    count: items.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => ROW_ESTIMATE_PX,
    overscan: OVERSCAN,
  });

  const virtualItems = virtualizer.getVirtualItems();

  useEffect(() => {
    if (!fetchNextPage || searchPending) return;
    if (!hasNextPage || isFetchingNextPage || fetchingRef.current) return;
    if (virtualItems.length === 0) return;

    const lastItem = virtualItems[virtualItems.length - 1];
    if (!lastItem) return;
    if (lastItem.index < items.length - FETCH_MORE_THRESHOLD) return;

    fetchingRef.current = true;
    void Promise.resolve(fetchNextPage()).finally(() => {
      fetchingRef.current = false;
    });
  }, [
    virtualItems,
    items.length,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
    searchPending,
  ]);

  const showEmpty = !isLoading && !searchPending && items.length === 0;

  return (
    <div
      ref={parentRef}
      className="custom-scroll max-h-[50dvh] overflow-y-auto sm:max-h-80"
      role="listbox"
      aria-label={title}
    >
      {(isLoading || searchPending) && items.length === 0 && (
        <div className="flex flex-col gap-2 py-2" aria-busy="true">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-12 w-full rounded-md" />
          ))}
        </div>
      )}

      {showEmpty && (
        <p className="py-6 text-center text-sm text-muted-foreground">
          موردی یافت نشد.
        </p>
      )}

      {items.length > 0 && (
        <div
          className="relative w-full"
          style={{ height: virtualizer.getTotalSize() }}
        >
          {virtualItems.map((virtualRow) => {
            const item = items[virtualRow.index];
            if (!item) return null;
            return (
              <div
                key={getCurrencyCode(item)}
                data-index={virtualRow.index}
                ref={virtualizer.measureElement}
                className="absolute top-0 left-0 w-full"
                style={{
                  transform: `translateY(${virtualRow.start}px)`,
                }}
              >
                <CurrencyPickerRow
                  item={item}
                  selectedCode={selectedCode}
                  onSelect={onSelect}
                  onOpenChange={onOpenChange}
                  onToggleFavorite={onToggleFavorite}
                  favoritePendingCode={favoritePendingCode}
                />
              </div>
            );
          })}
        </div>
      )}

      {isFetchingNextPage && (
        <div className="flex items-center justify-center py-3 text-muted-foreground">
          <Loader2
            className="size-5 animate-spin"
            aria-label="در حال بارگذاری"
          />
        </div>
      )}
    </div>
  );
}

type SharedPickerProps = {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  title?: string;
  selectedCode: string;
  onSelect: (code: string) => void;
  onToggleFavorite?: (
    code: string,
    isFavorite: boolean
  ) => void | Promise<void>;
  favoritePendingCode?: string | null;
};

type BasePickerProps = SharedPickerProps & {
  mode: "base";
  userUuid: string;
  options?: never;
};

type QuotePickerProps = SharedPickerProps & {
  mode: "quote";
  options: OTCQuoteForBaseOutputDTOV1[];
  userUuid?: string;
};

export type OtcCurrencyPickerModalProps = BasePickerProps | QuotePickerProps;

/**
 * “ارز پرداختی”-style dark picker: search, All / Favorites, rows with star + code.
 * Base mode uses server pagination + infinite scroll; quote mode uses in-memory options.
 */
export function OtcCurrencyPickerModal(props: OtcCurrencyPickerModalProps) {
  const {
    open,
    onOpenChange,
    title = "ارز پرداختی",
    selectedCode,
    onSelect,
    onToggleFavorite,
    favoritePendingCode,
    mode,
  } = props;

  const [q, setQ] = useState("");
  const [tab, setTab] = useState<TabKey>("all");
  const debouncedQ = useDebounce(q, 300);
  const searchPending = mode === "base" && q !== debouncedQ;

  const handleOpenChange = useCallback(
    (next: boolean) => {
      if (!next) {
        setQ("");
        setTab("all");
      }
      onOpenChange(next);
    },
    [onOpenChange]
  );

  const infinite = useOtcSearchBaseCurrenciesInfinite(
    mode === "base" ? props.userUuid : "",
    {
      search: debouncedQ.trim() || undefined,
      is_favorite: tab === "fav" ? true : undefined,
    },
    {
      enabled: open && mode === "base" && Boolean(props.userUuid),
    }
  );

  const quoteItems: CurrencyOption[] = mode === "quote" ? props.options : [];

  const items: CurrencyOption[] = mode === "base" ? infinite.items : quoteItems;

  const isLoading =
    mode === "base"
      ? infinite.isLoading || (infinite.isFetching && items.length === 0)
      : false;

  return (
    <DrawerOrModal
      open={open}
      onOpenChange={handleOpenChange}
      title={
        <div className="flex w-full items-center justify-between">
          <div className="text-xl font-bold text-primary">{title}</div>
        </div>
      }
      dialogContentClassName="max-w-[400px]"
    >
      <div className="flex max-h-[85dvh] w-full flex-col gap-3">
        {mode === "base" && (
          <>
            <SearchBar
              className="w-full"
              dir="rtl"
              placeholder="جستجو…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              aria-label="جستجو"
              clearAriaLabel="Clear search"
              id="trade-currency-picker-search-input-search-currencies"
              data-attr="trade-currency-picker-search-input-search-currencies"
            />
            <div className="flex gap-2" dir="rtl">
              <button
                type="button"
                onClick={() => setTab("all")}
                data-attr="trade-currency-picker-tab-show-all-currencies"
                id="trade-currency-picker-tab-show-all-currencies"
                className={cn(
                  "h-9 max-w-min flex-1 rounded-lg border px-4 text-xs font-medium transition-colors",
                  tab === "all"
                    ? "border-orange-600 text-orange-600"
                    : "border-border text-muted-foreground hover:text-foreground"
                )}
              >
                همه
              </button>
              <button
                type="button"
                onClick={() => setTab("fav")}
                data-attr="trade-currency-picker-tab-show-favorite-currencies"
                id="trade-currency-picker-tab-show-favorite-currencies"
                className={cn(
                  "h-9 max-w-min flex-1 rounded-lg border px-4 text-xs font-medium transition-colors",
                  tab === "fav"
                    ? "border-orange-600 text-orange-600"
                    : "border-border text-muted-foreground hover:text-foreground"
                )}
              >
                محبوب‌ها
              </button>
            </div>
          </>
        )}
        <VirtualCurrencyList
          key={
            mode === "base"
              ? `base-${open ? "open" : "closed"}-${tab}-${debouncedQ}`
              : `quote-${open ? "open" : "closed"}`
          }
          items={items}
          selectedCode={selectedCode}
          onSelect={onSelect}
          onOpenChange={onOpenChange}
          onToggleFavorite={mode === "base" ? onToggleFavorite : undefined}
          favoritePendingCode={favoritePendingCode}
          isLoading={isLoading}
          isFetchingNextPage={
            mode === "base" ? infinite.isFetchingNextPage : false
          }
          hasNextPage={mode === "base" ? infinite.hasNextPage : false}
          fetchNextPage={
            mode === "base"
              ? () => {
                  void infinite.fetchNextPage();
                }
              : undefined
          }
          searchPending={searchPending}
          title={title}
        />
      </div>
    </DrawerOrModal>
  );
}
