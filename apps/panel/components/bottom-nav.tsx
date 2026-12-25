"use client";

import React, { useEffect, useId, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@narbit/uikit";
import { useHideOnScroll } from "@/hooks/use-hide-on-scroll";
import { TradeTypeModalDrawer } from "@/components/trade/trade-type-modal-drawer";
import { FeatureBadge } from "@/components/features";
import {
  parseTradeOrderType,
  replaceTradeSearchParams,
  TRADE_ORDER_TYPE_PARAM,
  TRADE_SIDE_PARAM,
  type TradeOrderType,
} from "@/lib/trade-href";
import { useFeature, type FeatureKey, type FeatureState } from "@/lib/features";

/**
 * Mobile-only bottom navigation, shown solely on the four primary routes
 * (dashboard, markets, trade, wallet). Desktop uses the top nav in
 * AppHeaderAuthorized, so this is hidden on `lg`.
 *
 * Floating pill above the safe area. Slides out on scroll down and back in on
 * scroll up (LinkedIn-style).
 *
 * Active tab: icon fills from the bottom up in orange-500, pops, and rises
 * while its label fades up beneath it; inactive tabs show the icon only. Trade is stroke-only and nudges its arrows instead. Motion
 * lives in globals.css (`.nav-icon*`, `.nav-tab-active`).
 */

function isActive(path: string, href: string): boolean {
  if (href === "/") return path === "/";
  return path === href || path.startsWith(href + "/");
}

const HOME_SHAPE =
  "M3 14.4959C3 13.5481 3 13.0742 3.10477 12.6254C3.18799 12.2691 3.31971 11.9258 3.49627 11.6052C3.71857 11.2016 4.0356 10.8493 4.66965 10.1448L6.05364 8.60706C8.83025 5.52195 10.2186 3.97939 12 3.97939C13.7814 3.97939 15.1698 5.52195 17.9464 8.60706L19.3304 10.1448C19.9644 10.8493 20.2814 11.2016 20.5037 11.6052C20.6803 11.9258 20.812 12.2691 20.8952 12.6254C21 13.0742 21 13.5481 21 14.4959C21 16.8344 21 18.0037 20.5262 18.8884C20.1537 19.5839 19.5839 20.1537 18.8884 20.5262C18.0037 21 16.8344 21 14.4959 21H9.50413C7.1656 21 5.99633 21 5.11155 20.5262C4.41609 20.1537 3.8463 19.5839 3.47385 18.8884C3 18.0037 3 16.8344 3 14.4959Z";

const MARKETS_SHAPE =
  "M3 11C3 7.22876 3 5.34315 4.17157 4.17157C5.34315 3 7.22876 3 11 3H13C16.7712 3 18.6569 3 19.8284 4.17157C21 5.34315 21 7.22876 21 11V13C21 16.7712 21 18.6569 19.8284 19.8284C18.6569 21 16.7712 21 13 21H11C7.22876 21 5.34315 21 4.17157 19.8284C3 18.6569 3 16.7712 3 13V11Z";
const MARKETS_LINE =
  "M15.7998 8.73085C15.9485 8.34437 16.383 8.15151 16.7695 8.30018C17.156 8.44895 17.3488 8.88337 17.2002 9.26991L16.1064 12.1137C15.3242 14.1474 12.5155 14.3261 11.4824 12.4076C11.0795 11.6594 10.0011 11.6758 9.62107 12.4359L8.17088 15.3353C7.9857 15.7057 7.53543 15.8562 7.16502 15.6713C6.79466 15.4861 6.64414 15.0358 6.82908 14.6654L8.27928 11.765C9.20279 9.91799 11.8247 9.87845 12.8037 11.6967C13.229 12.4856 14.3842 12.4122 14.706 11.5756L15.7998 8.73085Z";
const MARKETS_FILL =
  "M13 3C16.7712 3 18.6566 3.0003 19.8281 4.17188C20.9997 5.34345 21 7.22876 21 11V13C21 16.7712 20.9997 18.6566 19.8281 19.8281C18.6566 20.9997 16.7712 21 13 21H11C7.22876 21 5.34345 20.9997 4.17188 19.8281C3.0003 18.6566 3 16.7712 3 13V11C3 7.22876 3.0003 5.34345 4.17188 4.17188C5.34345 3.0003 7.22876 3 11 3H13ZM16.6025 8.2998C16.2162 8.1514 15.7816 8.34427 15.6328 8.73047L14.5391 11.5752C14.2172 12.4119 13.062 12.4853 12.6367 11.6963C11.6576 9.87854 9.03585 9.91795 8.1123 11.7646L6.66211 14.665C6.47722 15.0353 6.62793 15.4856 6.99805 15.6709C7.36846 15.8558 7.81873 15.7053 8.00391 15.335L9.4541 12.4355C9.83418 11.6758 10.9124 11.6595 11.3154 12.4072C12.3485 14.3257 15.1573 14.147 15.9395 12.1133L17.0332 9.26953C17.1817 8.88306 16.9889 8.44854 16.6025 8.2998Z";

const WALLET_SHAPE =
  "M2 12C2 8.22876 2 6.34315 3.17157 5.17157C4.34315 4 6.22876 4 10 4H14C17.7712 4 19.6569 4 20.8284 5.17157C22 6.34315 22 8.22876 22 12V12C22 15.7712 22 17.6569 20.8284 18.8284C19.6569 20 17.7712 20 14 20H10C6.22876 20 4.34315 20 3.17157 18.8284C2 17.6569 2 15.7712 2 12V12Z";
const WALLET_FILL =
  "M14 4C17.7712 4 19.6566 4.0003 20.8281 5.17188C21.9997 6.34345 22 8.22876 22 12C22 15.7712 21.9997 17.6566 20.8281 18.8281C19.6566 19.9997 17.7712 20 14 20H10C6.22876 20 4.34345 19.9997 3.17188 18.8281C2.0003 17.6566 2 15.7712 2 12C2 8.22876 2.0003 6.34345 3.17188 5.17188C4.34345 4.0003 6.22876 4 10 4H14ZM14 8.25C11.9289 8.25 10.25 9.92893 10.25 12C10.25 14.0711 11.9289 15.75 14 15.75H20C20.4142 15.75 20.75 15.4142 20.75 15C20.75 14.5858 20.4142 14.25 20 14.25H14C12.7574 14.25 11.75 13.2426 11.75 12C11.75 10.7574 12.7574 9.75 14 9.75H20C20.4142 9.75 20.75 9.41421 20.75 9C20.75 8.58579 20.4142 8.25 20 8.25H14ZM15 11.25C14.5858 11.25 14.25 11.5858 14.25 12C14.25 12.4142 14.5858 12.75 15 12.75H16C16.4142 12.75 16.75 12.4142 16.75 12C16.75 11.5858 16.4142 11.25 16 11.25H15Z";

type IconProps = { className?: string };

/**
 * Two-state icon: a 1.5px inner outline (3px stroke masked by the shape) plus a
 * solid fill revealed by a clip rect that slides up when the tab is active.
 * `details` are inner lines that get clipped away as the fill covers them.
 */
function FillIcon({
  shape,
  fill,
  details,
  className,
}: IconProps & { shape: string; fill: string; details?: React.ReactNode }) {
  // useId output contains characters that break `url(#…)` references.
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={cn("nav-icon", className)}
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <defs>
        <mask id={`m-${uid}`} fill="white">
          <path d={shape} />
        </mask>
        <clipPath id={`f-${uid}`}>
          <rect className="nav-icon-fill-clip" width="24" height="24" />
        </clipPath>
        <clipPath id={`c-${uid}`}>
          <rect className="nav-icon-cover-clip" width="24" height="24" />
        </clipPath>
      </defs>
      <g clipPath={`url(#f-${uid})`}>
        <path className="nav-icon-fill" d={fill} />
      </g>
      <path
        className="nav-icon-outline"
        d={shape}
        strokeWidth="3"
        strokeMiterlimit="10"
        mask={`url(#m-${uid})`}
      />
      {details ? (
        <g className="nav-icon-details" clipPath={`url(#c-${uid})`}>
          {details}
        </g>
      ) : null}
    </svg>
  );
}

function HomeIcon({ className }: IconProps) {
  return (
    <FillIcon shape={HOME_SHAPE} fill={HOME_SHAPE} className={className} />
  );
}

function MarketsIcon({ className }: IconProps) {
  return (
    <FillIcon
      shape={MARKETS_SHAPE}
      fill={MARKETS_FILL}
      className={className}
      details={<path d={MARKETS_LINE} fill="currentColor" />}
    />
  );
}

function TradeIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={cn("nav-icon nav-icon-trade", className)}
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <g className="nav-arrow-top">
        <path d="M5 10L10 5" />
        <path d="M5 10L20 10" />
      </g>
      <g className="nav-arrow-bot">
        <path d="M20 14L15 19" />
        <path d="M20 14L5 14" />
      </g>
    </svg>
  );
}

function WalletIcon({ className }: IconProps) {
  return (
    <FillIcon
      shape={WALLET_SHAPE}
      fill={WALLET_FILL}
      className={className}
      details={
        <>
          <path
            d="M20 9H14C12.3431 9 11 10.3431 11 12C11 13.6569 12.3431 15 14 15H20"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M14 12H15"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </>
      }
    />
  );
}

type NavItem = {
  href: string;
  label: string;
  Icon: React.ComponentType<IconProps>;
  /** PostHog analytics id — see docs/ANALYTICS_IDS.md. */
  analyticsId: string;
  /** Feature toggle gating this tab; undefined = always shown. */
  feature?: FeatureKey;
};

const TRADE_HREF = "/trade";

const NAV_ITEMS: ReadonlyArray<NavItem> = [
  {
    href: "/",
    label: "داشبورد",
    Icon: HomeIcon,
    analyticsId: "nav-bottom-nav-link-go-to-dashboard",
  },
  {
    href: "/markets",
    label: "بازارها",
    Icon: MarketsIcon,
    analyticsId: "nav-bottom-nav-link-go-to-markets",
  },
  {
    href: TRADE_HREF,
    label: "معامله",
    Icon: TradeIcon,
    analyticsId: "nav-bottom-nav-link-go-to-trade",
    // Parent of both order types; the type drawer gates each one.
    feature: "TRADE",
  },
  {
    href: "/wallet",
    label: "کیف پول",
    Icon: WalletIcon,
    analyticsId: "nav-bottom-nav-link-go-to-wallet",
  },
];

export function BottomNav() {
  const path = usePathname() ?? "/";
  const router = useRouter();
  const hidden = useHideOnScroll(path);
  const [tradeTypeDrawerOpen, setTradeTypeDrawerOpen] = useState(false);
  const trade = useFeature("TRADE");
  // Only TRADE gates a tab today. While features load the tab stays, so the
  // bar does not reflow; HIDDEN drops it once resolved.
  const featureState = (key?: FeatureKey): FeatureState | undefined =>
    key === "TRADE" && !trade.isLoading ? trade.state : undefined;
  const navItems = NAV_ITEMS.filter(
    (item) => featureState(item.feature)?.displayType !== "HIDDEN"
  );
  // Enables transitions after first paint so the initial tab doesn't animate in.
  const [ready, setReady] = useState(false);
  // Tapped tab animates immediately instead of waiting for the route to commit;
  // cleared on any pathname change so it can't resurface on a later visit.
  const [tapped, setTapped] = useState<string | null>(null);
  const [tappedPath, setTappedPath] = useState(path);
  if (tappedPath !== path) {
    setTappedPath(path);
    setTapped(null);
  }

  useEffect(() => {
    let inner = 0;
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => setReady(true));
    });
    return () => {
      cancelAnimationFrame(outer);
      cancelAnimationFrame(inner);
    };
  }, []);

  // Render only on the four primary routes.
  const visible = NAV_ITEMS.some((item) => isActive(path, item.href));
  if (!visible) {
    return null;
  }

  const handleTradeTypeSelect = (type: TradeOrderType) => {
    // Already on the trade form: keep its `?base=&quote=&side=`. Anywhere else,
    // including a /trade/[uuid] result page, is a real navigation.
    if (path === TRADE_HREF) {
      // History write, not router.replace: a router navigation re-renders the
      // page segment for the new query and remounts the whole trade island,
      // aborting its requests. Switching order type resets the market and
      // side to the defaults; a re-pick of the open type keeps them.
      replaceTradeSearchParams((params) => {
        if (parseTradeOrderType(params.get(TRADE_ORDER_TYPE_PARAM)) !== type) {
          params.delete("base");
          params.delete("quote");
          params.delete(TRADE_SIDE_PARAM);
        }
        params.set(TRADE_ORDER_TYPE_PARAM, type);
      });
      return;
    }
    if (!isActive(path, TRADE_HREF)) setTapped(TRADE_HREF);
    router.push(`${TRADE_HREF}?${TRADE_ORDER_TYPE_PARAM}=${type}`);
  };

  return (
    <>
      {/* Spacer keeps page content clear of the floating bar on mobile. */}
      <div
        className="h-[calc(5.75rem+env(safe-area-inset-bottom))] lg:hidden"
        aria-hidden
      />
      <nav
        dir="rtl"
        aria-label="ناوبری اصلی"
        data-ready={ready || undefined}
        data-hidden={hidden || undefined}
        className={cn(
          "bottom-nav fixed inset-x-4 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-50 mx-auto max-w-[calc(100vw-48px)] rounded-[20px] border border-border/60 bg-card/95 px-1 py-2 backdrop-blur-xl backdrop-saturate-150 supports-backdrop-filter:bg-card/60 lg:hidden",
          "transition-transform duration-300 ease-[cubic-bezier(0.3,0.7,0.2,1)] motion-reduce:transition-none",
          hidden &&
            "translate-y-[calc(100%+0.75rem+env(safe-area-inset-bottom))]"
        )}
      >
        <ul
          className={cn(
            "grid",
            navItems.length === 3 ? "grid-cols-3" : "grid-cols-4"
          )}
        >
          {navItems.map((item) => {
            const current = isActive(path, item.href);
            const active = tapped ? tapped === item.href : current;
            const Icon = item.Icon;
            const state = featureState(item.feature);
            if (state?.displayType === "DISABLED") {
              return (
                <li key={item.href}>
                  <span
                    aria-disabled="true"
                    aria-label={item.label}
                    className="relative flex h-12 cursor-not-allowed items-center justify-center text-muted-foreground opacity-50"
                  >
                    <Icon className="size-6 shrink-0" />
                    {state.badge ? (
                      <FeatureBadge
                        badge={state.badge}
                        className="absolute -top-1 h-4 px-1 text-[9px]"
                      />
                    ) : null}
                  </span>
                </li>
              );
            }
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={current ? "page" : undefined}
                  aria-haspopup={
                    item.href === TRADE_HREF ? "dialog" : undefined
                  }
                  tabIndex={hidden ? -1 : undefined}
                  onClick={(e) => {
                    if (item.href === TRADE_HREF) {
                      e.preventDefault();
                      setTradeTypeDrawerOpen(true);
                      return;
                    }
                    if (!current) setTapped(item.href);
                  }}
                  className={cn(
                    "relative flex h-12 items-center justify-center transition-colors duration-200 [-webkit-tap-highlight-color:transparent]",
                    active
                      ? "nav-tab-active text-orange-500"
                      : "text-muted-foreground"
                  )}
                  data-attr={item.analyticsId}
                  id={item.analyticsId}
                >
                  {/* Icon sits centered alone; when active it rises so icon +
                      label are centered together. Wrapper carries the shift so
                      the icon's own pop keyframes keep their transform. */}
                  <span
                    className={cn(
                      "transition-transform duration-300 ease-[cubic-bezier(0.3,0.7,0.2,1)] motion-reduce:transition-none",
                      active && "-translate-y-[7.5px]"
                    )}
                  >
                    <Icon className="size-6 shrink-0" />
                  </span>
                  <span
                    aria-hidden={!active}
                    className={cn(
                      "absolute inset-x-0 bottom-[4.5px] text-center text-[11px] leading-none font-medium",
                      "transition-[opacity,translate] duration-300 ease-[cubic-bezier(0.3,0.7,0.2,1)] motion-reduce:transition-none",
                      active
                        ? "translate-y-0 opacity-100 delay-75"
                        : "translate-y-1.5 opacity-0 duration-150"
                    )}
                  >
                    {item.label}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <TradeTypeModalDrawer
        open={tradeTypeDrawerOpen}
        onOpenChange={setTradeTypeDrawerOpen}
        onSelect={handleTradeTypeSelect}
      />
    </>
  );
}
