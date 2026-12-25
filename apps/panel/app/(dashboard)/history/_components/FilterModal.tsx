"use client";

import { DrawerOrModal } from "@/components/drawer-or-modal";
import NoData from "@/components/no-data/NoData";
import { useDebounce } from "@/lib/hooks/useDebounce";
import { useOtcSearchCurrencies } from "@narbit/data";
import { Button, Input, Skeleton } from "@narbit/uikit";
import { ChevronDown, Filter, FilterX, X } from "lucide-react";
import { useState } from "react";
import { CoinLogo } from "./cells";
import {
  currencyLabel,
  FILTER_DEFS,
  filterValueLabel,
  type FilterOption,
} from "../_lib/labels";
import {
  EMPTY_FILTERS,
  type FilterKey,
  type HistoryFilters,
} from "../_lib/search-params";

/** `closed`, the filter list (`main`), or the picker for one filter. */
export type FilterStage = "closed" | "main" | FilterKey;

interface Props {
  stage: FilterStage;
  onStageChange: (stage: FilterStage) => void;
  keys: readonly FilterKey[];
  draft: HistoryFilters;
  onDraftChange: (draft: HistoryFilters) => void;
  onApply: (filters: HistoryFilters) => void;
  hasApplied: boolean;
}

/**
 * Filters are edited as a draft and only reach the URL on "اعمال فیلتر", so
 * the list doesn't refetch on every pick. The draft is seeded from the URL
 * each time the sheet opens (see HistoryHeader), which is what keeps it in
 * sync after back/forward or "clear filters" from the empty state.
 */
export function FilterModal({
  stage,
  onStageChange,
  keys,
  draft,
  onDraftChange,
  onApply,
  hasApplied,
}: Props) {
  const activeCount = keys.filter((key) => draft[key]).length;
  const pickerKey = stage !== "closed" && stage !== "main" ? stage : null;

  const pick = (key: FilterKey, value: string | null) => {
    onDraftChange({ ...draft, [key]: value });
    onStageChange("main");
  };

  return (
    <>
      <DrawerOrModal
        open={stage === "main"}
        onOpenChange={(open) => onStageChange(open ? "main" : "closed")}
        dialogContentClassName="max-w-[400px]"
        title={
          <SheetTitle
            title="فیلترها"
            badge={activeCount || undefined}
            onClose={() => onStageChange("closed")}
          />
        }
        showCloseButton={false}
      >
        <div className="w-full pt-4">
          <div className="flex flex-col gap-y-4">
            {keys.map((key) => {
              const label = filterValueLabel(key, draft[key]);
              return (
                <div key={key} className="w-full">
                  <div className="mb-2 text-sm font-medium text-foreground">
                    {FILTER_DEFS[key].title}
                  </div>
                  <div className="flex h-10 w-full items-center rounded-md border border-input">
                    <button
                      type="button"
                      className="flex h-full flex-1 items-center justify-between px-3 text-sm font-normal text-foreground"
                      onClick={() => onStageChange(key)}
                    >
                      {label ?? "انتخاب"}
                      {!label && <ChevronDown className="h-4 w-4" />}
                    </button>
                    {label && (
                      <button
                        type="button"
                        aria-label={`حذف ${FILTER_DEFS[key].title}`}
                        className="h-full px-3 text-muted-foreground"
                        onClick={() => onDraftChange({ ...draft, [key]: null })}
                      >
                        <X className="h-6 w-6" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          <Button className="mt-6 w-full" onClick={() => onApply(draft)}>
            <Filter className="h-4 w-4" />
            اعمال فیلتر
          </Button>
          <Button
            variant="secondary"
            className="mt-2 w-full"
            onClick={() => onApply(EMPTY_FILTERS)}
            disabled={!activeCount && !hasApplied}
          >
            <FilterX className="h-4 w-4" />
            حذف فیلترها
          </Button>
        </div>
      </DrawerOrModal>

      <DrawerOrModal
        open={pickerKey !== null}
        onOpenChange={(open) => !open && onStageChange("main")}
        dialogContentClassName="max-w-[400px]"
        title={
          <SheetTitle
            title={pickerKey ? FILTER_DEFS[pickerKey].title : ""}
            onClose={() => onStageChange("main")}
          />
        }
        showCloseButton={false}
      >
        {pickerKey === "currency" ? (
          <CurrencyOptions onPick={(code) => pick("currency", code)} />
        ) : pickerKey ? (
          <OptionList
            options={FILTER_DEFS[pickerKey].options ?? []}
            selected={draft[pickerKey]}
            onPick={(value) => pick(pickerKey, value)}
          />
        ) : null}
      </DrawerOrModal>
    </>
  );
}

function SheetTitle({
  title,
  badge,
  onClose,
}: {
  title: string;
  badge?: number;
  onClose: () => void;
}) {
  return (
    <div className="flex w-full items-center justify-between">
      <div className="flex items-center gap-x-2">
        <div className="text-xl font-bold text-foreground">{title}</div>
        {badge !== undefined && (
          <div className="flex h-6 w-6 items-center justify-center rounded-full bg-orange-600 text-sm text-background">
            {badge}
          </div>
        )}
      </div>
      <button
        type="button"
        onClick={onClose}
        className="flex h-6! w-6! items-center justify-center border-none! text-foreground outline-none"
        aria-label="بستن"
      >
        <X className="h-6 w-6" />
      </button>
    </div>
  );
}

function OptionList({
  options,
  selected,
  onPick,
}: {
  options: FilterOption[];
  selected: string | null;
  onPick: (value: string) => void;
}) {
  return (
    <ul className="flex w-full flex-col">
      {options.map((option) => (
        <li
          key={option.value}
          className="border-b border-muted last:border-none"
        >
          <button
            type="button"
            aria-pressed={selected === option.value}
            className="w-full py-3 text-start text-sm font-medium text-foreground aria-pressed:text-orange-600"
            onClick={() => onPick(option.value)}
          >
            {option.label}
          </button>
        </li>
      ))}
    </ul>
  );
}

function CurrencyOptions({ onPick }: { onPick: (code: string) => void }) {
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query, 300);

  const { data: currencies, isLoading } = useOtcSearchCurrencies({
    page: 1,
    page_size: 20,
    search: debouncedQuery !== "" ? debouncedQuery : undefined,
  });
  const items = currencies?.data.items ?? [];

  return (
    <div className="w-full pt-2">
      <Input
        className="w-full"
        placeholder="جستجو..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      {isLoading ? (
        <div className="mt-4 flex w-full flex-col" aria-busy="true">
          {Array.from({ length: 5 }, (_, i) => (
            <div
              key={i}
              className="flex w-full items-center gap-x-2 border-b border-muted py-4 last:border-none"
            >
              <Skeleton className="h-6 w-6 rounded-full" />
              <Skeleton className="h-4 w-10 rounded-full" />
              <Skeleton className="h-4 w-10 rounded-full" />
            </div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="w-full py-10">
          <NoData />
        </div>
      ) : (
        <ul className="custom-scroll mt-4 flex max-h-[50dvh] w-full flex-col overflow-y-auto">
          {items.map((item) => (
            <li
              key={item.code}
              className="border-b border-muted last:border-none"
            >
              <button
                type="button"
                className="flex w-full items-center gap-x-2 py-4"
                onClick={() => onPick(item.code)}
              >
                <CoinLogo src={item.logo_url} size={24} />
                <span className="text-xs font-medium text-foreground">
                  {item.code === "IRR" ? "تومان" : item.persian_name}
                </span>
                <span className="text-xs font-medium text-foreground">
                  {currencyLabel(item.code)}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
