"use client";

import { Badge, cn } from "@narbit/uikit";
import { ChevronLeft, LocateFixed, Zap, type LucideIcon } from "lucide-react";
import { DrawerOrModal } from "@/components/drawer-or-modal";
import { useFeature, type FeatureKey, type FeatureState } from "@/lib/features";
import type { TradeOrderType } from "@/lib/trade-href";

/** Feature toggle that owns each order type of the /trade form. */
export const TRADE_TYPE_FEATURE: Record<TradeOrderType, FeatureKey> = {
  market: "TRADE_SIMPLE",
  limit: "TRADE_LIMIT",
};

export const TRADE_TYPE_OPTIONS: ReadonlyArray<{
  type: TradeOrderType;
  title: string;
  subtitle: string;
  Icon: LucideIcon;
}> = [
  {
    type: "market",
    title: "معامله آنی",
    subtitle: "معامله آنی و سریع با قیمت بازار",
    Icon: Zap,
  },
  {
    type: "limit",
    title: "قیمت ثابت",
    subtitle: "معامله با قیمت دلخواه شما",
    Icon: LocateFixed,
  },
];

export type TradeTypeOption = (typeof TRADE_TYPE_OPTIONS)[number] & {
  disabled: boolean;
  badge?: FeatureState["badge"];
};

/**
 * Order-type options as their feature toggles allow: HIDDEN types are left
 * out, DISABLED ones stay listed but inert (with the API badge), and a VISIBLE
 * type is always selectable — no per-market availability check here.
 */
export function useTradeTypeOptions(): {
  options: TradeTypeOption[];
  isLoading: boolean;
} {
  const market = useFeature(TRADE_TYPE_FEATURE.market);
  const limit = useFeature(TRADE_TYPE_FEATURE.limit);
  const states: Record<TradeOrderType, FeatureState> = {
    market: market.state,
    limit: limit.state,
  };
  return {
    isLoading: market.isLoading || limit.isLoading,
    options: TRADE_TYPE_OPTIONS.filter(
      ({ type }) => states[type].displayType !== "HIDDEN"
    ).map((option) => ({
      ...option,
      disabled: states[option.type].displayType === "DISABLED",
      badge: states[option.type].badge,
    })),
  };
}

interface TradeTypeModalDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentType?: TradeOrderType;
  onSelect: (type: TradeOrderType) => void;
}

export function TradeTypeModalDrawer({
  open,
  onOpenChange,
  currentType,
  onSelect,
}: TradeTypeModalDrawerProps) {
  const { options: gatedOptions } = useTradeTypeOptions();
  // Disabled options sink below the available ones.
  const options = [...gatedOptions].sort(
    (a, b) => Number(a.disabled) - Number(b.disabled)
  );

  return (
    <DrawerOrModal
      open={open}
      onOpenChange={onOpenChange}
      title={
        <span className="text-xl font-bold text-foreground">نوع معامله</span>
      }
    >
      <div className="flex flex-col gap-2 pb-2" dir="rtl">
        {options.map(({ type, title, subtitle, Icon, disabled, badge }) => {
          return (
            <button
              key={type}
              type="button"
              disabled={disabled}
              aria-current={currentType === type ? "true" : undefined}
              onClick={() => {
                onSelect(type);
                onOpenChange(false);
              }}
              className={cn(
                "flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl bg-primary-foreground p-4 text-right transition-colors hover:bg-secondary/70",
                disabled && "pointer-events-none cursor-not-allowed opacity-30"
              )}
              data-attr={`trade-type-sheet-btn-select-${type}`}
              id={`trade-type-sheet-btn-select-${type}`}
            >
              <span className="flex min-w-0 items-center gap-3">
                <Icon className="size-6 shrink-0 text-orange-500" />
                <span className="flex min-w-0 flex-col gap-1">
                  <span className="flex items-center gap-2">
                    <span className="text-sm font-bold text-foreground">
                      {title}
                    </span>
                    {disabled && (
                      <Badge className="rounded-full bg-muted-foreground px-2 py-0.5 text-[10px] text-background">
                        {badge?.text ?? "غیرفعال"}
                      </Badge>
                    )}
                  </span>
                  <span className="text-xs font-medium text-muted-foreground">
                    {subtitle}
                  </span>
                </span>
              </span>
              {!disabled && (
                <ChevronLeft className="size-5 shrink-0 text-muted-foreground" />
              )}
            </button>
          );
        })}
      </div>
    </DrawerOrModal>
  );
}
