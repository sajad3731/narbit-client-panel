import React from "react";
import {
  Card,
  CardContent,
  Skeleton,
  Button,
  SearchBar,
  cn,
} from "@narbit/uikit";
import {
  ArrowDownLeft,
  ArrowUpLeft,
  ChevronDown,
  ChevronUp,
  EyeOff,
  History,
  LineChart,
  Settings2,
} from "lucide-react";

const PLACEHOLDER_ROWS = [
  { code: "TMN", name: "تومان" },
  { code: "USDT", name: "تتر" },
  { code: "BTC", name: "بیت‌کوین" },
  { code: "ETH", name: "اتریوم" },
];

const DAY_FILTER_LABELS = ["۷ روز", "۱۴ روز", "۳۰ روز", "۹۰ روز"];

/**
 * Wallet loading state — designed to mirror the Figma "empty" state so the
 * page silhouette stays stable while data is fetched. Real labels and small
 * placeholder values (`۰ TMN`, `۰ تومان`, `+۰.۲%`) sit where data will land,
 * with subtle skeletons only on numeric fields.
 */
export function WalletLoadingState() {
  return (
    <div className="mx-auto w-full max-w-[1040px] px-4 pt-20 pb-24 sm:px-5 lg:pt-24">
      {/* Top row: history chart card (desktop) + overview-with-donut card */}
      <div className="mb-4 grid grid-cols-1 gap-4 sm:mb-5 lg:grid-cols-2">
        {/* Left card: empty area chart with day filter pills */}
        <Card className="hidden rounded-2xl border-border/70 bg-card lg:block">
          <CardContent className="space-y-4 p-4 sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <div className="flex gap-1">
                {DAY_FILTER_LABELS.map((label, i) => (
                  <button
                    key={label}
                    type="button"
                    disabled
                    className={cn(
                      "rounded-md px-2.5 py-1 text-xs font-medium",
                      i === 0
                        ? "bg-orange-500 text-white opacity-80"
                        : "bg-muted text-muted-foreground"
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <h3 className="text-base font-semibold text-foreground">
                تاریخچه پرتفو
              </h3>
            </div>
            {/* Empty area chart silhouette: just a baseline */}
            <div className="relative h-[220px] w-full rounded-xl bg-muted/20">
              <div className="absolute inset-x-2 bottom-2 h-px bg-border" />
            </div>
          </CardContent>
        </Card>

        {/* Right card: empty donut + overview text */}
        <Card className="rounded-2xl border-border/70 bg-card">
          <CardContent className="p-4 sm:p-6">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-stretch sm:gap-6">
              {/* Overview half */}
              <div className="flex flex-1 flex-col gap-3 text-right">
                <div className="flex items-center gap-1.5">
                  <span className="text-sm text-muted-foreground">
                    ارزش دارایی‌ها
                  </span>
                  <EyeOff className="size-5 text-muted-foreground" />
                </div>
                <span className="flex w-fit items-center gap-1 text-sm text-muted-foreground">
                  <span>تومان</span>
                  <ChevronDown className="size-4" />
                </span>
                <Skeleton className="h-9 w-48 self-start rounded-md sm:h-10" />
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
                  <span className="text-muted-foreground">تغییرات امروز</span>
                  <Skeleton className="h-3 w-20 rounded" />
                  <span className="font-semibold text-emerald-500">+۰٫۰٪</span>
                </div>
                <div className="mt-auto flex w-full gap-2 pt-2">
                  <Button
                    variant="default"
                    className="flex-1 gap-1.5"
                    disabled
                    aria-disabled
                  >
                    <ArrowDownLeft className="size-4" />
                    واریز
                  </Button>
                  <Button
                    variant="outline"
                    className="flex-1 gap-1.5"
                    disabled
                    aria-disabled
                  >
                    <ArrowUpLeft className="size-4" />
                    برداشت
                  </Button>
                  <Button
                    variant="outline"
                    className="flex-1 gap-1.5"
                    disabled
                    aria-disabled
                  >
                    <History className="size-4" />
                    تاریخچه
                  </Button>
                </div>
              </div>

              {/* Donut half – hollow gray ring */}
              <div className="hidden shrink-0 items-center justify-center sm:flex sm:w-[180px]">
                <div className="flex flex-col items-center gap-3">
                  <div className="size-[140px] rounded-full border-14 border-muted" />
                  <div className="grid w-full grid-cols-2 gap-x-3 gap-y-1.5 text-xs">
                    {PLACEHOLDER_ROWS.map((row) => (
                      <div key={row.code} className="flex items-center gap-1.5">
                        <span className="size-2.5 shrink-0 rounded-full bg-muted" />
                        <div className="flex flex-col leading-tight">
                          <span className="text-foreground">{row.code}</span>
                          <span className="text-[11px] text-muted-foreground">
                            ۰٪
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Mobile shortcuts row (4 mini cards) */}
      <div className="mb-4 grid grid-cols-4 gap-3 lg:hidden">
        {[
          { label: "نمودار", Icon: LineChart },
          { label: "تاریخچه", Icon: History },
          { label: "برداشت", Icon: ArrowUpLeft },
          { label: "واریز", Icon: ArrowDownLeft },
        ].map(({ label, Icon }) => (
          <Card key={label} className="rounded-2xl border-border/70 bg-card">
            <CardContent className="flex flex-col items-center gap-3 p-4">
              <Icon className="size-5 text-orange-500" />
              <span className="text-sm font-medium text-foreground">
                {label}
              </span>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Assets card */}
      <Card className="rounded-2xl border-border/70 bg-card">
        <CardContent className="space-y-4 p-4 sm:p-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <Button variant="ghost" size="icon" disabled aria-disabled>
              <Settings2 className="size-5 text-muted-foreground" />
            </Button>
            <h2 className="text-base font-semibold text-foreground">
              دارایی‌ها
            </h2>
          </div>

          {/* Search */}
          <SearchBar
            value=""
            readOnly
            placeholder="جستجو رمزارز..."
            dir="rtl"
          />

          {/* Desktop table head */}
          <div className="hidden border-b border-border pb-2 text-sm text-muted-foreground sm:block">
            <div className="flex items-center gap-2">
              <span className="flex flex-1 items-center justify-end gap-1 text-right">
                <DoubleArrow />
                رمزارز
              </span>
              <span className="flex w-40 items-center justify-end gap-1 text-right">
                <DoubleArrow />
                موجودی
              </span>
              <span className="flex w-40 items-center justify-end gap-1 text-right">
                <DoubleArrow />
                ارزش دارایی
              </span>
              <span className="flex w-32 items-center justify-end gap-1 text-right">
                <DoubleArrow />
                تغییرات ۲۴ ساعت
              </span>
              <div className="w-56" />
            </div>
          </div>

          {/* Asset rows – realistic shape with subtle skeletons on values only */}
          <div className="divide-y divide-border/50">
            {PLACEHOLDER_ROWS.map((row) => (
              <React.Fragment key={row.code}>
                {/* Desktop variant */}
                <div className="hidden items-center gap-2 py-3 sm:flex">
                  <div className="flex flex-1 items-center justify-end gap-2">
                    <div className="text-right">
                      <p className="font-medium text-foreground">{row.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {row.code}
                      </p>
                    </div>
                    <div className="size-6 shrink-0 rounded-full bg-muted" />
                  </div>
                  <div className="w-40 text-right text-sm text-foreground">
                    <span dir="ltr" className="inline-block">
                      {row.code} ۰
                    </span>
                  </div>
                  <div className="w-40 text-right text-sm text-foreground">
                    ۰ تومان
                  </div>
                  <div className="w-32 text-right text-sm font-semibold text-emerald-500">
                    +۰٫۲٪
                  </div>
                  <div className="w-56" />
                </div>

                {/* Mobile variant */}
                <div className="flex items-center gap-3 py-3 sm:hidden">
                  <div className="flex items-center gap-2">
                    <div className="size-6 shrink-0 rounded-full bg-muted" />
                    <div className="text-right">
                      <p className="text-sm font-semibold text-foreground">
                        {row.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {row.code}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-1 flex-col items-end gap-0.5 text-right">
                    <p className="text-sm font-medium text-foreground">
                      ۰ تومان
                    </p>
                    <p className="text-xs text-muted-foreground">
                      <span dir="ltr">{row.code} ۰</span>
                    </p>
                    <span className="text-xs font-semibold text-emerald-500">
                      +۰٫۲٪
                    </span>
                  </div>
                  <div
                    className="size-4 shrink-0 rounded bg-muted"
                    aria-hidden
                  />
                </div>
              </React.Fragment>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function DoubleArrow() {
  return (
    <span className="flex flex-col items-center leading-none">
      <ChevronUp className="-mb-0.5 size-3 text-muted-foreground/50" />
      <ChevronDown className="size-3 text-muted-foreground/50" />
    </span>
  );
}
