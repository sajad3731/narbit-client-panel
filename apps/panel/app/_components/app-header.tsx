"use client";

import { useState, useRef, type CSSProperties } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Button,
  Switch,
  Sheet,
  SheetContent,
  SheetClose,
  useTheme,
} from "@narbit/uikit";
import { Menu, X, Headphones, Sun, Moon } from "lucide-react";
import { ThemedImage } from "./themed-image";
import { FeatureGate, FeatureBadge } from "@/components/features";
import type { FeatureKey } from "@/lib/features";
import { openGoftino } from "./support-modal";

export function AppHeader() {
  const { theme, setTheme } = useTheme();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const themeButtonRef = useRef<HTMLButtonElement>(null);
  const mobileThemeButtonRef = useRef<HTMLButtonElement>(null);

  const handleThemeToggle = (
    buttonRef: React.RefObject<HTMLButtonElement | null>
  ) => {
    const button = buttonRef.current;
    const newTheme = theme === "dark" ? "light" : "dark";

    // Get button position for the animation
    let x = "50%";
    let y = "0%";

    if (button) {
      const rect = button.getBoundingClientRect();
      x = `${rect.left + rect.width / 2}px`;
      y = `${rect.top + rect.height / 2}px`;
    }

    // Set CSS custom property for the animation origin
    document.documentElement.style.setProperty("--theme-transition-x", x);
    document.documentElement.style.setProperty("--theme-transition-y", y);

    // Use View Transition API if available, otherwise fallback
    if (typeof document !== "undefined" && "startViewTransition" in document) {
      (
        document as Document & { startViewTransition: (cb: () => void) => void }
      ).startViewTransition(() => {
        setTheme(newTheme);
      });
    } else {
      // Fallback for browsers without View Transition API
      setTheme(newTheme);
    }
  };

  const navItems: ReadonlyArray<{
    key: string;
    title: string;
    href: string;
    feature?: FeatureKey;
    external?: boolean;
  }> = [
    {
      key: "prices",
      title: "قیمت ها",
      href: "https://narbit-landing-demo.sajad-mahdian.workers.dev/markets",
      external: true,
    },
    {
      key: "blog",
      title: "بلاگ",
      href: "https://narbit-landing-demo.sajad-mahdian.workers.dev/blog/",
      external: true,
    },
    {
      key: "about",
      title: "درباره ما",
      href: "https://narbit-landing-demo.sajad-mahdian.workers.dev/about",
      external: true,
    },
  ];

  const isActive = (href: string) => {
    return pathname === href || pathname.startsWith(href + "/");
  };

  const renderNavLink = (
    item: (typeof navItems)[number],
    className: string,
    // `scope` separates the desktop bar from the mobile sheet so the two
    // copies of the same destination stay distinguishable in PostHog and
    // the ids stay unique in the DOM. See docs/ANALYTICS_IDS.md.
    scope: "header" | "mobile-menu",
    onClick?: () => void,
    style?: CSSProperties
  ) => {
    const analyticsId = `nav-guest-${scope}-link-go-to-${item.key}`;
    if (item.external) {
      return (
        <a
          href={item.href}
          target="_blank"
          rel="noopener noreferrer"
          onClick={onClick}
          className={className}
          style={style}
          data-attr={analyticsId}
          id={analyticsId}
        >
          {item.title}
        </a>
      );
    }
    return (
      <Link
        href={item.href}
        onClick={onClick}
        className={className}
        style={style}
        data-attr={analyticsId}
        id={analyticsId}
      >
        {item.title}
      </Link>
    );
  };

  return (
    <>
      <header className="app-chrome fixed right-0 left-0 z-50 backdrop-blur-sm">
        <div className="container mx-auto px-4 max-lg:max-w-none max-lg:px-6">
          <div className="flex h-16 items-center justify-between gap-4 lg:h-20 lg:gap-8">
            {/* Desktop: Logo */}
            <div className="hidden items-center lg:flex">
              <Link
                href={`/`}
                className="flex items-center no-underline transition-opacity hover:opacity-80"
                data-attr="nav-guest-header-logo-link-go-to-home"
                id="nav-guest-header-logo-link-go-to-home"
              >
                <ThemedImage
                  src="/assets/images/logo.webp"
                  alt="Narbit"
                  width={32}
                  height={32}
                  priority
                />
              </Link>
            </div>

            {/* Mobile: Logo */}
            <div className={`flex items-center pr-2 lg:hidden`}>
              <Link
                href={`/`}
                className="flex items-center no-underline transition-opacity hover:opacity-80"
                data-attr="nav-guest-header-mobile-logo-link-go-to-home"
                id="nav-guest-header-mobile-logo-link-go-to-home"
              >
                <ThemedImage
                  src="/assets/images/logo.webp"
                  alt="Narbit"
                  width={24}
                  height={24}
                  priority
                />
              </Link>
            </div>

            {/* Desktop: Navigation Links */}
            <nav className="hidden flex-1 lg:flex" aria-label="Main navigation">
              <ul className="m-0 flex list-none items-center gap-6 p-0">
                {navItems.map((item) => {
                  const link = renderNavLink(
                    item,
                    `text-sm font-medium no-underline transition-all duration-200 ${
                      !item.external && isActive(item.href)
                        ? "text-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    }`,
                    "header"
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

            {/* Desktop: Actions */}
            <div className="hidden items-center gap-3 lg:flex">
              {/* Headphone Icon Button */}
              <FeatureGate feature="SUPPORT">
                {({ displayType, badge }) =>
                  displayType === "DISABLED" ? (
                    <span className="flex items-center">
                      <Button
                        variant="ghost"
                        size="icon"
                        disabled
                        aria-disabled
                        aria-label="پشتیبانی"
                      >
                        <Headphones className="h-5 w-5" />
                      </Button>
                      {badge ? <FeatureBadge badge={badge} /> : null}
                    </span>
                  ) : (
                    <Button
                      onClick={openGoftino}
                      variant="ghost"
                      size="icon"
                      aria-label="پشتیبانی"
                      data-attr="nav-guest-header-support-btn-open-live-chat"
                      id="nav-guest-header-support-btn-open-live-chat"
                    >
                      <Headphones className="h-5 w-5" />
                    </Button>
                  )
                }
              </FeatureGate>
              {/* Language Switcher */}
              {/* <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => switchLanguage(targetLocale)}
                                className="rounded-full w-10 h-10"
                                title={languages[targetLocale].nativeName}
                            >
                                <Globe className="h-5 w-5" />
                                <span className="sr-only">{accessibility?.switchLanguage || "Switch language"}</span>
                            </Button> */}
              {/* Theme Toggle with sun/moon in circle */}
              <Button
                ref={themeButtonRef}
                variant="ghost"
                size="icon"
                onClick={() => handleThemeToggle(themeButtonRef)}
                className="relative h-10 w-10 overflow-hidden rounded-full"
                data-attr="nav-guest-header-theme-btn-toggle-dark-mode"
                id="nav-guest-header-theme-btn-toggle-dark-mode"
              >
                <Sun className="h-5 w-5 scale-100 rotate-0 transition-all dark:scale-0 dark:-rotate-90" />
                <Moon className="absolute h-5 w-5 scale-0 rotate-90 transition-all dark:scale-100 dark:rotate-0" />
                <span className="sr-only">Toggle theme</span>
              </Button>
              <Button className="w-16" variant="secondary" size="sm" asChild>
                <Link
                  href={`/signin`}
                  prefetch={false}
                  data-attr="nav-guest-header-signin-link-go-to-signin"
                  id="nav-guest-header-signin-link-go-to-signin"
                >
                  ورود
                </Link>
              </Button>
              <Button className="w-16" size="sm" asChild>
                <Link
                  href={`/signup`}
                  prefetch={false}
                  data-attr="nav-guest-header-signup-link-go-to-signup"
                  id="nav-guest-header-signup-link-go-to-signup"
                >
                  ثبت نام
                </Link>
              </Button>
            </div>

            {/* Mobile: Hamburger and Login */}
            <div className="flex items-center gap-2 lg:hidden">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open menu"
                data-attr="nav-guest-header-menu-btn-open-mobile-menu"
                id="nav-guest-header-menu-btn-open-mobile-menu"
              >
                <Menu className="h-6 w-6" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Menu */}
      <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
        <SheetContent
          side="left"
          className="h-full w-full max-w-none border-0 bg-background/50 p-0 backdrop-blur-3xl dark:bg-background/5 [&>button]:hidden"
        >
          {/* Top Bar: Logo and Close */}
          <div className="flex items-center justify-between p-4">
            <Link
              href={`/`}
              onClick={() => setMobileMenuOpen(false)}
              className={`flex items-center pr-2`}
              data-attr="nav-guest-mobile-menu-logo-link-go-to-home"
              id="nav-guest-mobile-menu-logo-link-go-to-home"
            >
              <ThemedImage
                src="/assets/images/logo.webp"
                alt="Narbit"
                width={24}
                height={24}
              />
            </Link>
            <SheetClose asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-6! w-6! p-0! text-foreground"
                data-attr="nav-guest-mobile-menu-close-btn-close-mobile-menu"
                id="nav-guest-mobile-menu-close-btn-close-mobile-menu"
              >
                <X className="h-6! w-6!" />
                <span className="sr-only">Close</span>
              </Button>
            </SheetClose>
          </div>

          {/* Menu Items */}
          <div className="flex flex-col space-y-4 p-6">
            {navItems.map((item, index) => {
              const itemStyle = {
                transitionDelay: mobileMenuOpen
                  ? `${index * 50}ms`
                  : `${(navItems.length - index) * 30}ms`,
              };
              const link = renderNavLink(
                item,
                `text-lg font-medium no-underline py-2 transition-opacity duration-300 text-foreground ${mobileMenuOpen ? "opacity-100" : "opacity-0"}`,
                "mobile-menu",
                () => setMobileMenuOpen(false),
                itemStyle
              );
              return item.feature ? (
                <FeatureGate key={item.key} feature={item.feature}>
                  {({ displayType, badge }) =>
                    displayType === "DISABLED" ? (
                      <span
                        aria-disabled="true"
                        className={`cursor-not-allowed py-2 text-lg font-medium text-muted-foreground transition-opacity duration-300 ${mobileMenuOpen ? "opacity-50" : "opacity-0"}`}
                        style={itemStyle}
                      >
                        {item.title}
                        {badge ? <FeatureBadge badge={badge} /> : null}
                      </span>
                    ) : (
                      link
                    )
                  }
                </FeatureGate>
              ) : (
                link
              );
            })}

            {/* Theme Toggle with Text */}
            <div
              className={`flex items-center gap-4 pt-2 transition-opacity duration-300 ${
                mobileMenuOpen ? "opacity-100" : "opacity-0"
              }`}
              style={{
                transitionDelay: mobileMenuOpen
                  ? `${(navItems.length + 1) * 50}ms`
                  : `${(navItems.length + 2) * 30}ms`,
              }}
            >
              <Switch
                dir="ltr"
                checked={theme === "dark"}
                onCheckedChange={() => handleThemeToggle(mobileThemeButtonRef)}
                data-attr="nav-guest-mobile-menu-theme-switch-toggle-dark-mode"
                id="nav-guest-mobile-menu-theme-switch-toggle-dark-mode"
              />
              <span className="text-lg font-medium text-foreground">
                {theme === "dark" ? "تاریک" : "روشن"}
              </span>
            </div>
          </div>

          {/* Bottom Buttons */}
          <div
            className={`absolute right-0 bottom-0 left-0 flex gap-3 p-6 transition-opacity duration-300 ${
              mobileMenuOpen ? "opacity-100" : "opacity-0"
            }`}
            style={{
              transitionDelay: mobileMenuOpen
                ? `${(navItems.length + 2) * 50}ms`
                : `${(navItems.length + 3) * 30}ms`,
            }}
          >
            <Button size="lg" variant="outline" className="w-full" asChild>
              <Link
                href={`/signup`}
                prefetch={false}
                onClick={() => setMobileMenuOpen(false)}
                data-attr="nav-guest-mobile-menu-signup-link-go-to-signup"
                id="nav-guest-mobile-menu-signup-link-go-to-signup"
              >
                ثبت نام
              </Link>
            </Button>
            <Button size="lg" className="w-full" asChild>
              <Link
                href={`/signin`}
                prefetch={false}
                onClick={() => setMobileMenuOpen(false)}
                data-attr="nav-guest-mobile-menu-signin-link-go-to-signin"
                id="nav-guest-mobile-menu-signin-link-go-to-signin"
              >
                ورود
              </Link>
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
