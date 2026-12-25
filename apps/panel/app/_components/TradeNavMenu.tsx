import { FeatureBadge } from "@/components/features";
import { useTradeTypeOptions } from "@/components/trade/trade-type-modal-drawer";
import {
  buildTradeHref,
  parseTradeOrderType,
  replaceTradeSearchParams,
  TRADE_ORDER_TYPE_PARAM,
  TRADE_SIDE_PARAM,
  type TradeOrderType,
} from "@/lib/trade-href";
import { cn } from "@narbit/uikit";
import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React, { useEffect, useRef, useState } from "react";

const TRADE_MENU_HOVER_DELAY_MS = 150;

/**
 * Desktop "معامله" nav item: the link opens the first enabled order type
 * (market unless its toggle is off), hovering offers the order types their
 * toggles allow.
 */
function TradeNavMenu({
  itemKey,
  title,
  linkClassName,
}: {
  itemKey: string;
  title: string;
  linkClassName: string;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { options } = useTradeTypeOptions();
  const defaultType =
    options.find((option) => !option.disabled)?.type ?? "market";
  const delayRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const setOpenWithDelay = (next: boolean) => {
    clearTimeout(delayRef.current);
    delayRef.current = setTimeout(
      () => setOpen(next),
      TRADE_MENU_HOVER_DELAY_MS
    );
  };

  const close = () => {
    clearTimeout(delayRef.current);
    setOpen(false);
  };

  useEffect(() => () => clearTimeout(delayRef.current), []);

  const handleSelect = (
    event: React.MouseEvent<HTMLAnchorElement>,
    type: TradeOrderType
  ) => {
    close();
    // Already on the trade form: keep its `?base=&quote=&side=`. A modified
    // click still opens the link's own href in a new tab.
    if (
      pathname !== "/trade" ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey
    ) {
      return;
    }
    event.preventDefault();
    // History write, not router.replace: a router navigation re-renders the
    // page segment for the new query and remounts the whole trade island,
    // aborting its requests. Switching order type resets the market and side
    // to the defaults; a re-pick of the open type keeps them.
    replaceTradeSearchParams((params) => {
      if (parseTradeOrderType(params.get(TRADE_ORDER_TYPE_PARAM)) !== type) {
        params.delete("base");
        params.delete("quote");
        params.delete(TRADE_SIDE_PARAM);
      }
      params.set(TRADE_ORDER_TYPE_PARAM, type);
    });
  };

  return (
    <div
      className="group relative"
      onMouseEnter={() => setOpenWithDelay(true)}
      onMouseLeave={() => setOpenWithDelay(false)}
      onFocus={(event) => {
        if (event.target.matches(":focus-visible")) setOpenWithDelay(true);
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setOpenWithDelay(false);
        }
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") close();
      }}
    >
      <Link
        href={buildTradeHref(undefined, undefined, defaultType)}
        className={cn(linkClassName, "flex items-center gap-1")}
        aria-haspopup="true"
        aria-expanded={open}
        onClick={(event) => {
          // Already on the trade form: the item itself picks no type, so the
          // open form keeps its type, market and side. Only the options switch.
          if (
            pathname === "/trade" &&
            !event.metaKey &&
            !event.ctrlKey &&
            !event.shiftKey
          ) {
            event.preventDefault();
            close();
            return;
          }
          handleSelect(event, defaultType);
        }}
        data-attr={`nav-header-nav-link-go-to-${itemKey}`}
        id={`nav-header-nav-link-go-to-${itemKey}`}
      >
        {title}
        <ChevronDown
          className={cn(
            "ml-1 size-4 text-muted-foreground transition-transform duration-200 group-hover:rotate-180",
            open && "rotate-180"
          )}
        />
      </Link>
      {open && (
        <div
          dir="rtl"
          className="absolute top-full right-0 z-50 mt-2 flex w-[240px] flex-col gap-1 rounded-[20px] border border-border/60 bg-card/95 p-3 shadow-xl backdrop-blur-xl"
        >
          {options.map(({ type, title: optionTitle, Icon, disabled, badge }) =>
            disabled ? (
              <span
                key={type}
                aria-disabled="true"
                className="flex h-14 cursor-not-allowed items-center gap-2 rounded-xl p-4 text-xs font-medium text-foreground opacity-50"
              >
                <Icon className="size-5 text-orange-500" />
                {optionTitle}
                {badge ? <FeatureBadge badge={badge} /> : null}
              </span>
            ) : (
              <Link
                key={type}
                href={buildTradeHref(undefined, undefined, type)}
                className="flex h-14 items-center gap-2 rounded-xl p-4 text-xs font-medium text-foreground no-underline transition-colors hover:bg-secondary/70"
                onClick={(event) => handleSelect(event, type)}
                data-attr={`nav-header-trade-menu-link-go-to-${type}`}
                id={`nav-header-trade-menu-link-go-to-${type}`}
              >
                <Icon className="size-5 text-orange-500" />
                {optionTitle}
              </Link>
            )
          )}
        </div>
      )}
    </div>
  );
}

export default TradeNavMenu;
