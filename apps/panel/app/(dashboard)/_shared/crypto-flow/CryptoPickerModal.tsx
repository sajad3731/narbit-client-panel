"use client";

import React, {
  useDeferredValue,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { cn, SearchBar } from "@narbit/uikit";
import { X } from "lucide-react";
import { DrawerOrModal } from "@/components/drawer-or-modal";
import { useDebounce } from "@/lib/hooks/useDebounce";

type PickerFilter = "ALL" | "POPULAR";

export interface CryptoPickerModalLabels {
  title: string;
  close: string;
  search: string;
  searchClear: string;
  filterAll: string;
  filterPopular: string;
}

interface CryptoPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  labels: CryptoPickerModalLabels;
  /**
   * Fires on every keystroke. Currency pickers use this to show loading
   * immediately while the debounce window is open.
   */
  onQueryChange?: (query: string) => void;
  /**
   * Fires with a debounced search string (300ms). Used by currency pickers for
   * API search. Network pickers can ignore it and keep filtering client-side.
   */
  onDebouncedQueryChange?: (query: string) => void;
  /**
   * Analytics id stem for this picker (e.g. "deposit-crypto-currency-picker").
   * Close, search and filter chips derive their ids from it — see
   * docs/ANALYTICS_IDS.md §4.
   */
  analyticsId: string;
  children: (deferredQuery: string) => ReactNode;
}

/**
 * Drawer/modal scaffold shared by the currency and network pickers of both
 * crypto flows: title row, search, ALL/POPULAR chips and the scroll area.
 *
 * The POPULAR chip is presentational only — no options endpoint exposes an
 * `is_popular` flag, so both filters show the same list.
 */
export function CryptoPickerModal({
  isOpen,
  onClose,
  labels,
  onQueryChange,
  onDebouncedQueryChange,
  analyticsId,
  children,
}: CryptoPickerModalProps) {
  const [activeFilter, setActiveFilter] = useState<PickerFilter>("ALL");
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const debouncedQuery = useDebounce(query, 300);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- clear the search when the modal closes
    if (!isOpen) setQuery("");
  }, [isOpen]);

  useEffect(() => {
    onQueryChange?.(query);
  }, [query, onQueryChange]);

  useEffect(() => {
    onDebouncedQueryChange?.(debouncedQuery);
  }, [debouncedQuery, onDebouncedQueryChange]);

  const filters: { value: PickerFilter; title: string }[] = [
    { value: "ALL", title: labels.filterAll },
    { value: "POPULAR", title: labels.filterPopular },
  ];

  return (
    <DrawerOrModal
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      dialogContentClassName="max-w-[370px]"
      title={
        <div className="flex w-full items-center justify-between">
          <div className="text-xl font-bold text-foreground">
            {labels.title}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-6! w-6! items-center justify-center border-none! text-foreground transition-colors outline-none"
            aria-label={labels.close}
            autoFocus={false}
            data-attr={`${analyticsId}-close-btn-close-picker`}
            id={`${analyticsId}-close-btn-close-picker`}
          >
            <X className="h-6! w-6!" />
          </button>
        </div>
      }
      showCloseButton={false}
    >
      <div className="w-full">
        <SearchBar
          className="w-full"
          placeholder={labels.search}
          clearAriaLabel={labels.searchClear}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onClear={() => setQuery("")}
          id={`${analyticsId}-search-input-search-options`}
          data-attr={`${analyticsId}-search-input-search-options`}
        />

        <div className="mt-6 flex w-full items-center gap-x-2">
          {filters.map((item) => (
            <div
              key={item.value}
              className={cn(
                "cursor-pointer rounded-md border border-border px-3 py-2 text-xs font-medium text-muted-foreground",
                activeFilter === item.value &&
                  "border-orange-600 text-orange-600"
              )}
              onClick={() => {
                setActiveFilter(item.value);
              }}
              data-attr={`${analyticsId}-filter-chip-filter-by-${item.value.toLowerCase()}`}
              id={`${analyticsId}-filter-chip-filter-by-${item.value.toLowerCase()}`}
            >
              {item.title}
            </div>
          ))}
        </div>

        <div className="custom-scroll w-full overflow-y-auto lg:max-h-[40vh]">
          {children(deferredQuery)}
        </div>
      </div>
    </DrawerOrModal>
  );
}
