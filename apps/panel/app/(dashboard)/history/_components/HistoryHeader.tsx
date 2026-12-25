"use client";

import {
  Button,
  buttonVariants,
  cn,
  Tabs,
  TabsList,
  TabsTrigger,
} from "@narbit/uikit";
import { ChevronRight, Filter } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useBackStack } from "@/lib/back-stack";
import { CATEGORY_LABEL, TYPE_LABEL } from "../_lib/labels";
import {
  HISTORY_CATEGORIES,
  HISTORY_TYPES,
  isHistoryType,
  type HistoryCategory,
  type HistoryFilters,
} from "../_lib/search-params";
import {
  hrefForPatch,
  type useHistoryParams,
} from "../_lib/use-history-params";
import { FilterModal, type FilterStage } from "./FilterModal";

type HistoryParams = ReturnType<typeof useHistoryParams>;

export function HistoryBackButton({ className }: { className?: string }) {
  const { goBack } = useBackStack();
  return (
    <Button
      variant="ghost"
      size="sm"
      className={className}
      onClick={() => void goBack()}
    >
      <ChevronRight className="h-4 w-4" />
      بازگشت
    </Button>
  );
}

/** Title, type tabs, category chips and the filter sheet. */
export function HistoryHeader({ params }: { params: HistoryParams }) {
  const { state, source, setParams, hasActiveFilters } = params;
  const [stage, setStage] = useState<FilterStage>("closed");
  const [draft, setDraft] = useState<HistoryFilters>(state.filters);

  const openFilters = () => {
    setDraft(state.filters);
    setStage("main");
  };

  const applyFilters = (filters: HistoryFilters) => {
    setParams({ filters });
    setStage("closed");
  };

  const categories = HISTORY_CATEGORIES[
    state.type
  ] as readonly HistoryCategory[];
  const categoryLabels = CATEGORY_LABEL[state.type] as Record<
    HistoryCategory,
    string
  >;

  return (
    <>
      <h1 className="text-xl font-bold text-foreground max-lg:mt-4">
        تاریخچه تراکنش‌ها
      </h1>

      <div className="w-full lg:mt-6 lg:flex lg:items-center lg:justify-between">
        <Tabs
          dir="rtl"
          value={state.type}
          className="mt-4 w-full lg:mt-0 lg:w-fit"
          onValueChange={(value) => {
            if (isHistoryType(value)) setParams({ type: value });
          }}
        >
          <TabsList className="w-full lg:w-fit">
            {HISTORY_TYPES.map((type) => (
              <TabsTrigger
                key={type}
                className="flex-1 lg:flex-none"
                value={type}
              >
                {TYPE_LABEL[type]}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <nav
          aria-label="دسته‌بندی"
          className="hide-scroll mt-4 flex w-full items-center gap-x-2 overflow-x-auto pl-1 lg:mt-0 lg:w-fit lg:pl-0"
        >
          {categories.map((category) => {
            const active = category === state.category;
            return (
              <Link
                key={category}
                href={hrefForPatch(state, { category })}
                replace
                scroll={false}
                prefetch={false}
                aria-current={active ? "page" : undefined}
                className={cn(
                  buttonVariants({ variant: "outline" }),
                  "shrink-0 text-muted-foreground transition-colors duration-500",
                  active &&
                    "border-orange-600 text-orange-600 hover:text-orange-600"
                )}
              >
                {categoryLabels[category]}
              </Link>
            );
          })}
          <Button
            variant="outline"
            className="shrink-0 text-muted-foreground"
            onClick={openFilters}
            aria-haspopup="dialog"
          >
            <span className="relative">
              <Filter className="h-4 w-4" />
              {hasActiveFilters && (
                <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-orange-600" />
              )}
            </span>
            فیلترها
          </Button>
        </nav>
      </div>

      <FilterModal
        stage={stage}
        onStageChange={setStage}
        keys={source.filters}
        draft={draft}
        onDraftChange={setDraft}
        onApply={applyFilters}
        hasApplied={hasActiveFilters}
      />
    </>
  );
}
