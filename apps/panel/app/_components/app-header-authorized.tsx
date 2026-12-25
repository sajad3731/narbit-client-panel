"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Button,
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  Switch,
  cn,
  useTheme,
} from "@narbit/uikit";
import {
  Menu,
  Bell,
  ArrowDownToLine,
  User,
  Landmark,
  LockKeyhole,
  LogOut,
  ChevronLeft,
  MessageCircleQuestion,
  Moon,
  type LucideIcon,
  Gift,
  CreditCard,
  ShoppingBag,
} from "lucide-react";
import { ThemedImage } from "./themed-image";
import { useAuthStore } from "@/lib/auth";
import { ProfileIdentityCard } from "@/components/profile";
import { DrawerOrModal } from "@/components/drawer-or-modal";
import NotifBox from "@/components/notification/notif-box";
import {
  getApiRouterTypeNOTIFICATIONListNotificationsQueryKey,
  useApiRouterTypeNOTIFICATIONListNotifications,
} from "@narbit/data";
import { getStoredUserUuid } from "@/lib/auth/mobile-bridge";
import { useWalletDepositTypeModal } from "@/components/wallet-transfer-type";
import {
  FeatureButton,
  FeatureGate,
  FeatureLink,
  FeatureBadge,
} from "@/components/features";
import type { FeatureKey } from "@/lib/features";
import HeaderWalletMenu from "./HeaderWalletMenu";
import TradeNavMenu from "./TradeNavMenu";
import ProfileReferralCard from "@/components/profile/profile-referral-card";
import { useHideOnScroll } from "@/hooks/use-hide-on-scroll";
import { toPersianDigits } from "@narbit/utils";

interface HeaderMenuLink {
  key: string;
  title: string;
  href: string;
  icon: LucideIcon;
  /** Feature toggle gating this entry; undefined = always shown. */
  feature?: FeatureKey;
}

const PROFILE_MENU_DESKTOP_LINKS: ReadonlyArray<HeaderMenuLink> = [
  {
    key: "me",
    title: "پروفایل",
    href: "/profile/info",
    icon: User,
    feature: "PROFILE",
  },
  {
    key: "banks",
    title: "حساب‌های بانکی",
    href: "/profile/banks",
    icon: Landmark,
  },
  {
    key: "gift",
    title: "دریافت هدیه",
    href: "/profile/gift",
    icon: Gift,
    feature: "PROFILE_GIFT",
  },
  {
    key: "security",
    title: "امنیت و رمز عبور",
    href: "/profile/security",
    icon: LockKeyhole,
  },
  {
    key: "support",
    title: "پشتیبانی",
    href: "?support=true",
    icon: MessageCircleQuestion,
    feature: "SUPPORT",
  },
  // { key: "verifications", title: "احراز هویت", href: "/profile/verifications", icon: ShieldCheck },
];

const PROFILE_MENU_MOBILE_LINKS: ReadonlyArray<HeaderMenuLink> = [
  {
    key: "card",
    title: "کارت مجازی",
    href: "/card",
    icon: CreditCard,
    feature: "VIRTUAL_CARD",
  },
  {
    key: "gift-cards",
    title: "گیفت کارت",
    href: "/gift-cards",
    icon: ShoppingBag,
    feature: "GIFT_CARD",
  },
  {
    key: "banks",
    title: "حساب‌های بانکی",
    href: "/profile/banks",
    icon: Landmark,
  },
  {
    key: "security",
    title: "امنیت و رمز عبور",
    href: "/profile/security",
    icon: LockKeyhole,
  },
  {
    key: "gift",
    title: "دریافت هدیه",
    href: "/profile/gift",
    icon: Gift,
    feature: "PROFILE_GIFT",
  },
  {
    key: "support",
    title: "پشتیبانی",
    href: "?support=true",
    icon: MessageCircleQuestion,
    feature: "SUPPORT",
  },
];

const LG_BREAKPOINT = 1024;

const BLOG_URL = "https://narbit-landing-demo.sajad-mahdian.workers.dev/blog/";

const AUTHORIZED_NAV_ITEMS: ReadonlyArray<{
  key: string;
  title: string;
  href: string;
  feature?: FeatureKey;
  external?: boolean;
  /** Renders the order-type popover; `href` stays the bare path for active matching. */
  tradeMenu?: boolean;
}> = [
  { key: "dashboard", title: "داشبورد", href: "/" },
  {
    key: "easy-trade",
    title: "معامله",
    href: "/trade",
    // Parent of both order types; each menu option follows its own toggle.
    feature: "TRADE",
    tradeMenu: true,
  },
  { key: "card", title: "کارت مجازی", href: "/card", feature: "VIRTUAL_CARD" },
  {
    key: "gift-cards",
    title: "گیفت کارت",
    href: "/gift-cards",
    feature: "GIFT_CARD",
  },
  { key: "markets", title: "بازارها", href: "/markets" },
  { key: "blog", title: "بلاگ", href: BLOG_URL, external: true },
];

function NarbitLogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      role="img"
      aria-label="ناربیت"
    >
      <path
        d="M18.7501 0.299005L18.2793 0.619521L17.8214 0.929282L12.4451 4.57542H12.4433L5.69684 0L0.456114 3.55364L0 3.8634V20.1387L5.24989 23.701L5.72065 23.3805L6.1786 23.0707L11.5549 19.4246H11.5567L18.3032 24L20.1331 22.7588L23.5439 20.4464L24 20.1366V3.86125L18.7501 0.299005ZM18.3032 22.7588L5.26271 13.9177V22.4663L0.915891 19.5171V5.1089L22.6262 19.8268L18.3032 22.7588ZM5.69684 1.24119L18.7373 10.0823V1.53375L23.0841 4.48293V18.8911L1.37384 4.17316L5.69684 1.24119Z"
        fill="currentColor"
      />
    </svg>
  );
}

function BellOutlineIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <path
        d="M12 3.75C16.1516 3.75 19.2438 7.58141 18.3682 11.6396L18.1396 12.7012C17.8565 14.0136 18.1756 15.3845 19.0098 16.4365C19.591 17.1698 19.0685 18.25 18.1328 18.25H5.73828C4.75174 18.25 4.16711 17.146 4.72168 16.3301C5.40742 15.3211 5.67432 14.085 5.4668 12.8828L5.26953 11.7412C4.54902 7.56675 7.76379 3.75 12 3.75Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M10 19C10 20.1046 10.8954 21 12 21C13.1046 21 14 20.1046 14 19"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Profile avatar that morphs into an X while the drawer is open (CSS in globals.css). */
function ProfileCloseMorphIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <circle
        className="morph-ring"
        cx="12"
        cy="12"
        r="9.25"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <g className="morph-figure">
        <path
          d="M7.36836 15.9288C10.3328 14.6943 13.6676 14.6943 16.632 15.9288C16.9011 16.0408 17.1081 16.2643 17.1994 16.5411L17.5393 17.5704C17.9032 18.6743 17.6658 19.794 17.0461 20.6319C15.5646 21.4998 13.8412 22.0001 12.0002 22.0001C10.1593 22.0001 8.43574 21.5007 6.9543 20.6329C6.37235 19.8466 6.12757 18.8116 6.40058 17.7745L6.46113 17.5704L6.80097 16.5411C6.89231 16.2644 7.09934 16.0408 7.36836 15.9288ZM15.8478 17.2335C13.3734 16.2637 10.6259 16.2635 8.15156 17.2335L7.88594 18.0401C7.48643 19.252 8.38914 20.5 9.66523 20.5001H14.3352C15.6113 20.5001 16.514 19.252 16.1145 18.0401L15.8478 17.2335Z"
          fill="currentColor"
        />
        <circle
          cx="12"
          cy="10"
          r="3.25"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeMiterlimit="10"
        />
      </g>
      <g
        className="morph-x"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeMiterlimit="10"
        strokeLinecap="round"
      >
        <path className="morph-x-line morph-x-line-a" d="M18 6L6 18" />
        <path className="morph-x-line morph-x-line-b" d="M6 6L18 18" />
      </g>
    </svg>
  );
}

export function AppHeaderAuthorized() {
  const pathname = usePathname();
  const router = useRouter();
  const scrolledAway = useHideOnScroll(pathname ?? "/");
  const headerRef = useRef<HTMLElement>(null);
  const { open: openDepositTypeModal } = useWalletDepositTypeModal();
  const { theme, setTheme } = useTheme();
  const logout = useAuthStore((s) => s.logout);
  const [profileOpen, setProfileOpen] = useState(false);
  const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);
  const [prevPathname, setPrevPathname] = useState(pathname);
  const [prevIsDesktop, setPrevIsDesktop] = useState(isDesktop);
  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setProfileOpen(false);
  }
  if (isDesktop !== prevIsDesktop) {
    setPrevIsDesktop(isDesktop);
    setProfileOpen(false);
  }
  const profileMenuRef = useRef<HTMLDivElement>(null);
  const profileHoverTimeoutRef = useRef<
    ReturnType<typeof setTimeout> | undefined
  >(undefined);
  const userUuid = useAuthStore((s) => s.user?.id) ?? getStoredUserUuid() ?? "";
  const isInitialized = useAuthStore((s) => s.isInitialized);
  const [notifOpen, setNotifOpen] = useState(false);
  const notifHoverTimeoutRef = useRef<
    ReturnType<typeof setTimeout> | undefined
  >(undefined);
  const notifRef = useRef<HTMLDivElement>(null);

  const openProfileMenu = () => {
    if (profileHoverTimeoutRef.current) {
      clearTimeout(profileHoverTimeoutRef.current);
    }
    setProfileOpen(true);
  };

  const closeProfileMenuWithDelay = () => {
    if (profileHoverTimeoutRef.current) {
      clearTimeout(profileHoverTimeoutRef.current);
    }
    profileHoverTimeoutRef.current = setTimeout(() => {
      setProfileOpen(false);
    }, 150);
  };

  useEffect(() => {
    return () => {
      if (profileHoverTimeoutRef.current) {
        clearTimeout(profileHoverTimeoutRef.current);
      }
    };
  }, []);

  const openNotifMenu = () => {
    if (notifHoverTimeoutRef.current) {
      clearTimeout(notifHoverTimeoutRef.current);
    }
    setNotifOpen(true);
  };

  const closeNotifMenuWithDelay = () => {
    if (notifHoverTimeoutRef.current) {
      clearTimeout(notifHoverTimeoutRef.current);
    }
    notifHoverTimeoutRef.current = setTimeout(() => {
      setNotifOpen(false);
    }, 150);
  };

  useEffect(() => {
    return () => {
      if (notifHoverTimeoutRef.current) {
        clearTimeout(notifHoverTimeoutRef.current);
      }
    };
  }, []);

  const { data: notifiactions } = useApiRouterTypeNOTIFICATIONListNotifications(
    userUuid,
    {
      is_read: false,
      page: 1,
      page_size: 1,
    },
    {
      query: {
        queryKey: getApiRouterTypeNOTIFICATIONListNotificationsQueryKey(
          userUuid,
          { is_read: false, page: 1, page_size: 1 }
        ),
        refetchInterval: 60 * 2 * 1000,
        refetchIntervalInBackground: false,
        enabled: Boolean(userUuid) && isInitialized,
      },
    }
  );

  useEffect(() => {
    const check = () =>
      setIsDesktop(
        typeof window !== "undefined" && window.innerWidth >= LG_BREAKPOINT
      );
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  useEffect(() => {
    router.prefetch("/signin");
  }, [router]);

  const unreadCount = notifiactions?.data.not_read_total_count ?? 0;
  const mobileMenuOpen = profileOpen && !isDesktop;
  // Keep the bar in view while the drawer it controls is open.
  const hidden = scrolledAway && !mobileMenuOpen;

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/" || pathname === "";
    return pathname === href || pathname.startsWith(href + "/");
  };

  const handleLogout = () => {
    setIsLogoutConfirmOpen(false);
    setProfileOpen(false);
    logout();
    router.replace("/signin");
  };

  useEffect(() => {
    if (!profileOpen || !isDesktop) return;

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (profileMenuRef.current && !profileMenuRef.current.contains(target)) {
        setProfileOpen(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [profileOpen, isDesktop]);

  useEffect(() => {
    if (!notifOpen || !isDesktop) return;

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (notifRef.current && !notifRef.current.contains(target)) {
        setNotifOpen(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [notifOpen, isDesktop]);

  const profileMobileContent = (
    <>
      <ProfileIdentityCard />
      <div className="mt-4 w-full">
        <ProfileReferralCard />
      </div>
      <div className="mt-4 flex flex-col gap-2">
        {PROFILE_MENU_MOBILE_LINKS.map(
          ({ key, title, href, icon: Icon, feature }) =>
            feature ? (
              <FeatureLink
                key={key}
                feature={feature}
                href={href}
                variant="ghost"
                className="h-14 w-full justify-start gap-2 rounded-xl px-4 py-6 text-xs font-medium text-foreground"
                data-attr={`nav-profile-drawer-link-go-to-${key}`}
                id={`nav-profile-drawer-link-go-to-${key}`}
              >
                <Icon className="h-6! w-6! shrink-0 text-muted-foreground" />
                {title}
                <ChevronLeft className="mr-auto h-4 w-4 stroke-1 text-muted-foreground" />
              </FeatureLink>
            ) : (
              <Button
                key={key}
                variant="ghost"
                className="h-14 w-full justify-start gap-2 rounded-xl px-4 py-6 text-xs font-medium text-foreground"
                asChild
              >
                <Link
                  href={href}
                  data-attr={`nav-profile-drawer-link-go-to-${key}`}
                  id={`nav-profile-drawer-link-go-to-${key}`}
                >
                  <Icon className="h-6! w-6! shrink-0 text-muted-foreground" />
                  {title}
                  <ChevronLeft className="mr-auto h-4 w-4 stroke-1 text-muted-foreground" />
                </Link>
              </Button>
            )
        )}
        <div className="flex h-12 items-center gap-2 rounded-xl px-4 py-4">
          <Moon className="h-6! w-6! shrink-0 text-muted-foreground" />
          <span className="text-xs font-medium text-foreground">حالت شب</span>
          <Switch
            dir="ltr"
            className="mr-auto"
            checked={theme === "dark"}
            onCheckedChange={(checked) => setTheme(checked ? "dark" : "light")}
            aria-label="تغییر حالت شب"
            data-attr="nav-profile-drawer-theme-switch-toggle-dark-mode"
            id="nav-profile-drawer-theme-switch-toggle-dark-mode"
          />
        </div>

        <Button
          variant="ghost"
          className="h-12 w-full justify-start gap-2 rounded-xl font-normal text-destructive hover:bg-destructive/10 hover:text-destructive"
          onClick={() => {
            setProfileOpen(false);
            setIsLogoutConfirmOpen(true);
          }}
          data-attr="nav-profile-drawer-logout-btn-open-logout-confirm"
          id="nav-profile-drawer-logout-btn-open-logout-confirm"
        >
          <LogOut className="h-6! w-6! shrink-0" />
          خروج
        </Button>
      </div>
    </>
  );

  const profileContent = (
    <>
      <ProfileIdentityCard />
      <div className="mt-4 w-full">
        <ProfileReferralCard />
      </div>
      <nav className="flex flex-col gap-0.5 py-2" aria-label="منوی پروفایل">
        {PROFILE_MENU_DESKTOP_LINKS.map(
          ({ key, title, href, icon: Icon, feature }) =>
            feature ? (
              <FeatureLink
                key={key}
                feature={feature}
                href={href}
                variant="ghost"
                className="h-12 w-full justify-start gap-2 rounded-xl text-xs font-medium text-foreground"
                onClick={() => setProfileOpen(false)}
                data-attr={`nav-profile-menu-link-go-to-${key}`}
                id={`nav-profile-menu-link-go-to-${key}`}
              >
                <Icon className="h-4 w-4 shrink-0 text-muted-foreground" />
                {title}
                <ChevronLeft className="mr-auto h-4 w-4 stroke-1 text-muted-foreground" />
              </FeatureLink>
            ) : (
              <Button
                key={key}
                variant="ghost"
                className="h-12 w-full justify-start gap-2 rounded-xl text-xs font-medium text-foreground"
                asChild
                onClick={() => setProfileOpen(false)}
              >
                <Link
                  href={href}
                  data-attr={`nav-profile-menu-link-go-to-${key}`}
                  id={`nav-profile-menu-link-go-to-${key}`}
                >
                  <Icon className="h-4 w-4 shrink-0 text-muted-foreground" />
                  {title}
                  <ChevronLeft className="mr-auto h-4 w-4 stroke-1 text-muted-foreground" />
                </Link>
              </Button>
            )
        )}

        <div className="flex items-center gap-2 rounded-xl px-4 py-2">
          <Moon className="h-4 w-4 shrink-0 text-muted-foreground" />
          <span className="text-xs font-medium text-foreground">حالت شب</span>
          <Switch
            dir="ltr"
            className="mr-auto"
            checked={theme === "dark"}
            onCheckedChange={(checked) => setTheme(checked ? "dark" : "light")}
            aria-label="تغییر حالت شب"
            data-attr="nav-profile-menu-theme-switch-toggle-dark-mode"
            id="nav-profile-menu-theme-switch-toggle-dark-mode"
          />
        </div>

        <Button
          variant="ghost"
          className="h-11 w-full justify-start gap-2 rounded-xl font-normal text-destructive hover:bg-destructive/10 hover:text-destructive"
          onClick={() => {
            setProfileOpen(false);
            setIsLogoutConfirmOpen(true);
          }}
          data-attr="nav-profile-menu-logout-btn-open-logout-confirm"
          id="nav-profile-menu-logout-btn-open-logout-confirm"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          خروج
        </Button>
      </nav>
    </>
  );

  return (
    <>
      {/* Mobile: borderless frosted bar; slides up out of view on scroll
          down and back on scroll up, and sits above the profile drawer while
          it's open. */}
      <header
        ref={headerRef}
        data-hidden={hidden || undefined}
        data-menu-open={mobileMenuOpen || undefined}
        className={cn(
          "app-chrome app-bar fixed right-0 left-0 z-50 border-b border-border/40 bg-background/80 backdrop-blur-sm",
          "max-lg:border-b-0 max-lg:bg-background/95 max-lg:pt-[env(safe-area-inset-top)] max-lg:backdrop-blur-xl max-lg:backdrop-saturate-150 max-lg:supports-[backdrop-filter]:bg-background/60",
          hidden &&
            "max-lg:-translate-y-[calc(100%+var(--offline-banner-height,0px))]"
        )}
      >
        <div className="container mx-auto px-4 max-lg:max-w-none">
          <div className="flex h-16 items-center justify-between gap-4 max-lg:h-[72px] lg:h-20 lg:gap-8">
            {/* Logo */}
            <div className="app-bar-fade app-bar-logo flex shrink-0 items-center">
              <Link
                href="/"
                className="flex items-center no-underline transition-opacity hover:opacity-80"
                data-attr="nav-header-logo-link-go-to-dashboard"
                id="nav-header-logo-link-go-to-dashboard"
              >
                <NarbitLogoMark className="size-6 text-muted-foreground lg:hidden" />
                {/* 
                  //TODO: replace with svg logo
                */}
                <ThemedImage
                  src="/assets/images/logo.webp"
                  alt="Narbit"
                  width={24}
                  height={24}
                  priority
                  className="max-lg:hidden"
                />
              </Link>
            </div>

            {/* Desktop: Navigation Links */}
            <nav className="hidden flex-1 lg:flex" aria-label="Main navigation">
              <ul className="m-0 flex list-none items-center gap-6 p-0">
                {AUTHORIZED_NAV_ITEMS.map((item) => {
                  const navClass = `text-sm font-medium no-underline transition-all duration-200 ${
                    !item.external && isActive(item.href)
                      ? "text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`;
                  const link = item.tradeMenu ? (
                    <TradeNavMenu
                      itemKey={item.key}
                      title={item.title}
                      linkClassName={navClass}
                    />
                  ) : item.external ? (
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={navClass}
                      data-attr={`nav-header-nav-link-go-to-${item.key}`}
                      id={`nav-header-nav-link-go-to-${item.key}`}
                    >
                      {item.title}
                    </a>
                  ) : (
                    <Link
                      href={item.href}
                      className={navClass}
                      data-attr={`nav-header-nav-link-go-to-${item.key}`}
                      id={`nav-header-nav-link-go-to-${item.key}`}
                    >
                      {item.title}
                    </Link>
                  );
                  return item.feature ? (
                    <FeatureGate key={item.key} feature={item.feature}>
                      {({ displayType, badge }) => (
                        <li>
                          {displayType === "DISABLED" ? (
                            <span
                              aria-disabled="true"
                              className="cursor-not-allowed text-sm font-medium text-muted-foreground opacity-50"
                            >
                              {item.title}
                              {badge ? <FeatureBadge badge={badge} /> : null}
                            </span>
                          ) : (
                            link
                          )}
                        </li>
                      )}
                    </FeatureGate>
                  ) : (
                    <li key={item.key}>{link}</li>
                  );
                })}
              </ul>
            </nav>

            {/* Desktop: Actions – Menu (profile hover), Bell, واریز, کیف پول */}
            <div className="hidden items-center gap-2 lg:flex">
              {/* کیف پول – primary-style button with wallet icon */}
              {/* <FeatureLink
                feature="WALLET"
                href="/wallet"
                size="sm"
                className="gap-2 text-muted-foreground"
                variant="ghost"
              >
                <Wallet className="h-4 w-4" />
                کیف پول
              </FeatureLink> */}
              <HeaderWalletMenu isDesktop={isDesktop} />

              {/* واریز – secondary button with arrow down */}
              <FeatureButton
                feature="DEPOSIT"
                variant="secondary"
                size="sm"
                className="gap-2 text-muted-foreground hover:text-foreground"
                onClick={openDepositTypeModal}
                data-attr="nav-header-deposit-btn-open-deposit-methods"
                id="nav-header-deposit-btn-open-deposit-methods"
              >
                <ArrowDownToLine className="h-4 w-4" />
                واریز
              </FeatureButton>

              {/* Notifications – dropdown on desktop (opens on hover or click) */}
              {/* //TODO: Change Icon */}
              <div
                className="relative"
                ref={notifRef}
                onMouseEnter={() => {
                  if (isDesktop) {
                    openNotifMenu();
                  }
                }}
                onMouseLeave={() => {
                  if (isDesktop) {
                    closeNotifMenuWithDelay();
                  }
                }}
              >
                <Button
                  variant="ghost"
                  size="icon"
                  className="relative size-9 rounded-lg text-muted-foreground hover:text-foreground"
                  aria-label="اعلان‌ها"
                  aria-expanded={notifOpen}
                  onClick={() => setNotifOpen((prev) => !prev)}
                  data-attr="nav-header-notifications-btn-open-notifications"
                  id="nav-header-notifications-btn-open-notifications"
                >
                  <Bell className="stroke-1.5 size-5!" />
                  {unreadCount > 0 && (
                    <span
                      className="absolute top-2 right-2.5 h-2 w-2 rounded-full bg-destructive"
                      aria-hidden
                    />
                  )}
                </Button>
                {notifOpen && (
                  <div className="absolute top-full left-1/2 z-50 mt-2 w-[320px] -translate-x-5 overflow-hidden rounded-3xl border bg-background p-0! shadow-lg">
                    <NotifBox />
                  </div>
                )}
              </div>

              {/* Profile menu – dropdown on desktop (opens on hover or click) */}
              <div
                className="relative"
                ref={profileMenuRef}
                onMouseEnter={() => {
                  if (isDesktop) {
                    openProfileMenu();
                  }
                }}
                onMouseLeave={() => {
                  if (isDesktop) {
                    closeProfileMenuWithDelay();
                  }
                }}
              >
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
                  aria-label="منوی پروفایل"
                  aria-expanded={profileOpen}
                  onClick={() => setProfileOpen((prev) => !prev)}
                  data-attr="nav-header-profile-menu-btn-open-profile-menu"
                  id="nav-header-profile-menu-btn-open-profile-menu"
                >
                  <Menu className="h-5 w-5" />
                </Button>
                {profileOpen && (
                  <div className="absolute top-full left-1/2 z-50 mt-2 w-[320px] max-w-[calc(100vw-2rem)] -translate-x-[20px] overflow-hidden rounded-3xl border bg-background p-4 shadow-lg">
                    {profileContent}
                  </div>
                )}
              </div>
            </div>

            {/* Mobile: notifications + profile drawer toggle. In RTL the
                toggle (last) sits at the far left, bell beside it. */}
            <div className="flex items-center gap-2 lg:hidden">
              <FeatureGate feature="PROFILE_NOTIFICATION">
                {({ displayType, badge }) =>
                  displayType === "DISABLED" ? (
                    <span className="app-bar-fade app-bar-bell flex items-center">
                      <span
                        className="flex rounded-full bg-primary-foreground p-2 text-muted-foreground opacity-50"
                        aria-label="اعلان‌ها"
                        aria-disabled
                      >
                        <BellOutlineIcon className="size-6" />
                      </span>
                      {badge ? <FeatureBadge badge={badge} /> : null}
                    </span>
                  ) : (
                    <Link
                      href="/profile/notifications"
                      aria-label={
                        unreadCount > 0
                          ? `اعلان‌ها، ${toPersianDigits(unreadCount)} مورد جدید`
                          : "اعلان‌ها"
                      }
                      className="app-bar-icon-btn app-bar-fade app-bar-bell relative flex rounded-full bg-primary-foreground p-2 text-muted-foreground [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-muted-foreground"
                      data-attr="nav-header-notifications-link-go-to-notifications"
                      id="nav-header-notifications-link-go-to-notifications"
                    >
                      <BellOutlineIcon className="size-6" />
                      {unreadCount > 0 && (
                        <span
                          // 12px circle inside a 2px ring (content-box), so
                          // "+۹" at 8px fits without clipping or wrapping.
                          className="absolute -top-px left-[28px] box-content grid size-4 place-items-center rounded-full border-2 border-background bg-orange-500 text-[10px] leading-none font-bold whitespace-nowrap text-background"
                          aria-hidden
                        >
                          {unreadCount > 9
                            ? "+۹"
                            : toPersianDigits(unreadCount)}
                        </span>
                      )}
                    </Link>
                  )
                }
              </FeatureGate>
              <button
                type="button"
                className="app-bar-icon-btn flex rounded-full bg-primary-foreground p-2 text-muted-foreground [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-muted-foreground"
                aria-label={mobileMenuOpen ? "بستن منو" : "منوی پروفایل"}
                aria-expanded={mobileMenuOpen}
                onClick={() => setProfileOpen((prev) => !prev)}
                data-attr="nav-header-profile-drawer-btn-open-profile-drawer"
                id="nav-header-profile-drawer-btn-open-profile-drawer"
              >
                <ProfileCloseMorphIcon className="size-6 overflow-visible" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile profile drawer – slides in from left */}
      <Sheet open={profileOpen && !isDesktop} onOpenChange={setProfileOpen}>
        <SheetContent
          side="left"
          className="flex h-full w-full max-w-none flex-col gap-0 border-0 bg-background p-0 sm:max-w-[360px] [&>button]:hidden"
          // The raised app bar's toggle closes the drawer itself; treating
          // its pointerdown as "outside" would close then instantly reopen.
          onInteractOutside={(event) => {
            if (headerRef.current?.contains(event.target as Node)) {
              event.preventDefault();
            }
          }}
        >
          <SheetHeader className="sr-only">
            <SheetTitle>منوی پروفایل</SheetTitle>
            <SheetDescription>
              منوی پروفایل و تنظیمات حساب کاربری
            </SheetDescription>
          </SheetHeader>
          {/* Visible close is the app bar's morphing toggle; this keeps a
              focusable close inside the drawer's focus trap. */}
          <SheetClose
            className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4"
            data-attr="nav-profile-drawer-close-btn-close-profile-drawer"
            id="nav-profile-drawer-close-btn-close-profile-drawer"
          >
            بستن منو
          </SheetClose>
          <div className="flex-1 overflow-y-auto px-4 pt-[calc(88px+env(safe-area-inset-top))] pb-6">
            {profileMobileContent}
          </div>
        </SheetContent>
      </Sheet>

      <div className="h-[calc(72px+env(safe-area-inset-top))] lg:h-20" />
      <DrawerOrModal
        open={isLogoutConfirmOpen}
        onOpenChange={setIsLogoutConfirmOpen}
        title="خروج از ناربیت"
        dialogContentClassName="max-w-[360px]"
      >
        <div className="mt-2 space-y-6">
          <p className="text-xs text-foreground">
            آیا از خروج از حساب کاربری مطمئن هستید؟
          </p>
          <div className="flex flex-col gap-2">
            <Button
              type="button"
              className="w-full"
              variant="destructive"
              onClick={handleLogout}
              data-attr="nav-logout-confirm-btn-confirm-logout"
              id="nav-logout-confirm-btn-confirm-logout"
            >
              خروج از حساب
            </Button>
            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={() => setIsLogoutConfirmOpen(false)}
              data-attr="nav-logout-confirm-btn-cancel-logout"
              id="nav-logout-confirm-btn-cancel-logout"
            >
              بازگشت
            </Button>
          </div>
        </div>
      </DrawerOrModal>
    </>
  );
}
