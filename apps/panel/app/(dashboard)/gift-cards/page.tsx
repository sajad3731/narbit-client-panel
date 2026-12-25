"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Button, cn, SearchBar } from "@narbit/uikit";
import { Gift, History, SearchX } from "lucide-react";
import {
  GIFT_CARD_CATEGORIES,
  useGiftCardBrands,
  useGiftCardCategoryCounts,
  useGiftCardRegions,
  type GiftCardBrandDTO,
} from "@narbit/data/gift-card";
import { useProfileUser } from "@/components/profile";
import { useDebounce } from "@/lib/hooks/useDebounce";
import { BackLink } from "./_components/back-link";
import {
  BrandGrid,
  BrandTile,
  BrandTileSkeleton,
} from "./_components/brand-tile";
import { CategoryChips, type CategoryChip } from "./_components/category-chips";
import { detectGiftCardRegion } from "./_lib/region";

function matchesSearch(brand: GiftCardBrandDTO, needle: string): boolean {
  return (
    brand.name.toLowerCase().includes(needle) || brand.name_fa.includes(needle)
  );
}

/** How long typing has to pause before the search is applied. */
const SEARCH_DEBOUNCE_MS = 2000;

/**
 * Gift card catalogue. The country is chosen on the product page; here it is
 * the last one used (US at first). Category and query live in the URL so
 * back/forward and shared links restore the same view.
 */
export default function GiftCardsStorePage() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { userUuid } = useProfileUser();

  const regionsQ = useGiftCardRegions(userUuid);

  const region = searchParams.get("region");
  const rawCategory = searchParams.get("category");
  const category =
    GIFT_CARD_CATEGORIES.find((c) => c.id === rawCategory)?.id ?? null;
  const urlQ = searchParams.get("q") ?? "";

  const setParams = useCallback(
    (patch: Record<string, string | null>) => {
      const next = new URLSearchParams(searchParams.toString());
      for (const [k, v] of Object.entries(patch)) {
        if (v) next.set(k, v);
        else next.delete(k);
      }
      const query = next.toString();
      // The History API, not `router.replace`: the filters are applied in the
      // browser, and a router navigation would hold the new view back until
      // the server has answered for a page whose data did not change. Next
      // keeps `useSearchParams` in step with `replaceState`.
      window.history.replaceState(
        null,
        "",
        query ? `${pathname}?${query}` : pathname
      );
    },
    [pathname, searchParams]
  );

  // First visit without `?region=`: saved choice → browser locale → US.
  useEffect(() => {
    if (region || !regionsQ.data) return;
    const supported = new Set(regionsQ.data.map((r) => r.code));
    setParams({ region: detectGiftCardRegion(supported) });
  }, [region, regionsQ.data, setParams]);

  // Search input is local for instant typing; the URL follows debounced.
  const [qInput, setQInput] = useState(urlQ);
  const debouncedQ = useDebounce(qInput, SEARCH_DEBOUNCE_MS);
  // Back/forward changes `q` under us: adopt it (render-time adjust, no effect).
  const [seenUrlQ, setSeenUrlQ] = useState(urlQ);
  if (urlQ !== seenUrlQ) {
    setSeenUrlQ(urlQ);
    if (urlQ !== qInput.trim()) setQInput(urlQ);
  }
  useEffect(() => {
    // Only push once typing has settled, so a stale debounce never overwrites
    // a `q` that just arrived from history.
    if (debouncedQ === qInput && debouncedQ.trim() !== urlQ) {
      setParams({ q: debouncedQ.trim() || null });
    }
  }, [debouncedQ, qInput, urlQ, setParams]);

  // One list for the whole region: the filters narrow it here, so switching
  // category never waits on the network.
  const catalogueParams = useMemo(
    () => ({ country_code: region ?? undefined }),
    [region]
  );
  const brandsQ = useGiftCardBrands(userUuid, catalogueParams);
  const regionBrands = brandsQ.data;
  // The server's count per category; the list itself is counted until (or
  // unless) it sends one.
  const categoryCounts = useGiftCardCategoryCounts(
    userUuid,
    catalogueParams
  ).data;

  const chips = useMemo<CategoryChip[]>(() => {
    const all = regionBrands ?? [];
    return [
      { id: null, label: "همه", count: all.length },
      ...GIFT_CARD_CATEGORIES.map((c) => ({
        id: c.id,
        label: c.nameFa,
        count:
          categoryCounts?.[c.id] ??
          all.filter((b) => b.category_type === c.id).length,
      })).filter((chip) => chip.count > 0 || chip.id === category),
    ];
  }, [regionBrands, categoryCounts, category]);

  const brands = useMemo(() => {
    const needle = urlQ.trim().toLowerCase();
    return regionBrands?.filter(
      (b) =>
        (!category || b.category_type === category) &&
        (!needle || matchesSearch(b, needle))
    );
  }, [regionBrands, category, urlQ]);

  const loading = !region || (brandsQ.isLoading && !regionBrands);
  // Typed, but the list still shows the previous search: the debounce is
  // running. Said out loud rather than leaving stale results looking final.
  const searching = qInput.trim() !== urlQ;

  return (
    <div className="mx-auto w-full max-w-[1072px] px-4 pt-4 pb-6 lg:pt-8 lg:pb-10">
      <BackLink href="/" id="gift-card-store-back" />

      <header className="mt-4 flex flex-col gap-6 lg:mt-8 lg:gap-8">
        <div className="flex flex-col gap-6">
          <h1 className="text-[22px] font-bold text-primary lg:text-4xl lg:leading-10 lg:tracking-[-0.9px] lg:text-foreground">
            خرید گیفت کارت‌های معتبر
          </h1>
          <p className="text-[13px] text-muted-foreground lg:text-sm lg:leading-6 lg:text-foreground">
            ناربیت با ارائه انواع گیفت کارت اورجینال، شامل گیفت کارت‌های گیمینگ،
            اپلیکیشن و استریمینگ، تمامی محدودیت‌های پرداخت بین‌المللی را از میان
            برداشته است.
          </p>
        </div>
        <Button
          asChild
          variant="outline"
          className="h-10 w-full gap-1.5 border-transparent bg-secondary lg:h-14 lg:w-fit lg:border-border lg:bg-transparent lg:px-6"
        >
          <Link
            href="/gift-cards/orders"
            id="gift-card-orders-link"
            data-attr="gift-card-orders-link"
          >
            <History className="size-4" />
            تاریخچه گیفت کارت‌ها
          </Link>
        </Button>
      </header>

      {/* Mobile: search → chips → heading → grid. Desktop: heading and search
          share the panel's first row. */}
      <section className="mt-6 flex flex-col gap-6 lg:mt-8 lg:grid lg:grid-cols-[1fr_280px] lg:items-center lg:rounded-2xl lg:bg-background lg:p-6">
        <div className="order-3 flex items-center gap-4 lg:order-none">
          <span className="hidden rounded-lg border border-border p-2 lg:flex">
            <Gift className="size-6 text-primary" strokeWidth={1.5} />
          </span>
          <div className="flex flex-col gap-1">
            <h2 className="text-base font-bold text-primary lg:text-lg lg:leading-7 lg:text-foreground">
              گیفت کارت‌های <span className="text-[#ff5c00]">ناربیت</span>
            </h2>
            {regionBrands && (
              <p className="hidden text-xs leading-4 text-muted-foreground lg:block">
                {regionBrands.length.toLocaleString("fa-IR")} برند معتبر؛ کد را
                فوراً تحویل بگیرید.
              </p>
            )}
          </div>
        </div>

        <SearchBar
          containerClassName="order-1 lg:order-none"
          className="h-9 rounded-xl border-muted bg-primary-foreground text-[13px] lg:rounded-[10px]"
          value={qInput}
          onChange={(e) => setQInput(e.target.value)}
          onClear={() => setQInput("")}
          loading={searching}
          loadingAriaLabel="در حال جستجو…"
          placeholder="جستجوی گیفت کارت…"
          clearAriaLabel="پاک کردن جستجو"
          aria-label="جستجوی گیفت کارت"
          name="q"
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="search"
          id="gift-card-search"
        />

        <div className="order-2 lg:order-none lg:col-span-2">
          <CategoryChips
            chips={chips}
            value={category}
            onChange={(c) => setParams({ category: c })}
          />
        </div>

        <div
          className={cn(
            "order-5 transition-opacity duration-200 motion-reduce:transition-none lg:order-none lg:col-span-2",
            searching && "opacity-50"
          )}
          aria-live="polite"
          aria-busy={searching}
        >
          {loading ? (
            <BrandGrid>
              {Array.from({ length: 6 }, (_, i) => (
                <BrandTileSkeleton key={i} />
              ))}
            </BrandGrid>
          ) : region && brands && brands.length ? (
            <BrandGrid>
              {brands.map((b) => (
                <BrandTile
                  key={b.gift_card_brand_uuid}
                  brand={b}
                  region={region}
                />
              ))}
            </BrandGrid>
          ) : (
            <div className="flex flex-col items-center gap-3 rounded-xl bg-primary-foreground px-6 py-10 text-center">
              <SearchX
                className="size-8 text-muted-foreground"
                strokeWidth={1.25}
              />
              <p className="text-sm font-bold text-foreground">
                گیفت کارتی پیدا نشد
              </p>
              <p className="max-w-[300px] text-xs leading-6 text-muted-foreground">
                عبارت دیگری را امتحان کنید یا دسته‌بندی را عوض کنید.
              </p>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setQInput("");
                  setParams({ q: null, category: null });
                }}
                id="gift-card-clear-filters"
                data-attr="gift-card-clear-filters"
              >
                نمایش همه‌ی گیفت کارت‌ها
              </Button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
