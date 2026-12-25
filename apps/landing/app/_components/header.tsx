"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import { useSignupUrl } from "@/lib/hooks/useReferralCode";
import { usePathname } from "next/navigation";
import {
  Button,
  Sheet,
  SheetClose,
  SheetContent,
  Switch,
  useTheme,
} from "@narbit/uikit";
import { type Dictionary } from "@narbit/i18n";
import { Menu, X, Sun, Moon } from "lucide-react";
import { ThemedImage } from "./themed-image";
import { useHeaderVariant } from "@/lib/contexts/header-variant-context";
import { useSignedIn } from "@/lib/hooks/useSession";
import { panelTradeCta, panelUrl } from "@/lib/utils/panel-links";
import Image from "next/image";

interface HeaderProps {
  dictionary: Dictionary;
}

export function Header({ dictionary }: HeaderProps) {
  const { setTheme, resolvedTheme } = useTheme();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const themeButtonRef = useRef<HTMLButtonElement>(null);
  const mobileThemeButtonRef = useRef<HTMLButtonElement>(null);
  const nav = dictionary.nav as Record<string, string> | undefined;
  const accessibility = dictionary.accessibility as
    | Record<string, string>
    | undefined;
  const themeText = dictionary.theme as Record<string, string> | undefined;
  const alt = dictionary.alt as Record<string, string> | undefined;

  const signedIn = useSignedIn();
  const signupUrl = useSignupUrl();

  const { variant } = useHeaderVariant();
  // ... rest of existing state

  const isHeroVariant = variant !== "default";

  const handleThemeToggle = (
    buttonRef: React.RefObject<HTMLButtonElement | null>
  ) => {
    const button = buttonRef.current;
    const newTheme = resolvedTheme === "dark" ? "light" : "dark";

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
      const doc = document as Document & {
        startViewTransition: (update: () => void) => void;
      };
      doc.startViewTransition(() => {
        setTheme(newTheme);
      });
    } else {
      // Fallback for browsers without View Transition API
      setTheme(newTheme);
    }
  };

  const navItems = [
    {
      key: "trade",
      href: panelTradeCta({ signedIn }),
    },
    {
      key: "markets",
      href: `/markets`,
    },
    // { key: "invite", href: `/${locale}/invite` },
    {
      key: "blog",
      href: `https://narbit-landing-demo.sajad-mahdian.workers.dev/blog/`,
    },
    {
      key: "application",
      href: `/application`,
    },
    {
      key: "contact",
      href: `/contact`,
    },
    { key: "about", href: `/about` },
  ];

  const isActive = (href: string) => {
    return pathname === href || pathname.startsWith(href + "/");
  };

  return (
    <>
      <header
        className="fixed top-0 right-0 left-0 z-50 backdrop-blur-sm"
        role="banner"
      >
        <div className="mx-auto w-full px-4 lg:max-w-[1072px]">
          <div className="flex h-16 items-center justify-between gap-4 lg:h-20 lg:gap-8">
            {/* Desktop: Logo */}
            <div className="hidden items-center lg:flex">
              <Link
                href={"/"}
                className="flex items-center no-underline transition-opacity hover:opacity-80"
                data-attr="landing-header-logo-link-go-to-home"
                id="landing-header-logo-link-go-to-home"
              >
                {isHeroVariant ? (
                  <Image
                    src="/assets/images/dark/logo.webp"
                    alt={alt?.narbitLogo || "Narbit"}
                    width={32}
                    height={32}
                    priority
                  />
                ) : (
                  <ThemedImage
                    src="/assets/images/logo.webp"
                    alt={alt?.narbitLogo || "Narbit"}
                    width={32}
                    height={32}
                    priority
                  />
                )}
              </Link>
            </div>

            {/* Mobile: Logo */}
            <div className={`flex items-center pr-2 lg:hidden`}>
              <Link
                href={"/"}
                className="flex items-center no-underline transition-opacity hover:opacity-80"
                data-attr="landing-header-mobile-logo-link-go-to-home"
                id="landing-header-mobile-logo-link-go-to-home"
              >
                {isHeroVariant ? (
                  <Image
                    src="/assets/images/dark/logo.webp"
                    alt={alt?.narbitLogo || "Narbit"}
                    width={24}
                    height={24}
                    priority
                  />
                ) : (
                  <ThemedImage
                    src="/assets/images/logo.webp"
                    alt={alt?.narbitLogo || "Narbit"}
                    width={24}
                    height={24}
                    priority
                  />
                )}
              </Link>
            </div>

            {/* Desktop: Navigation Links */}
            <nav
              className="hidden flex-1 lg:flex"
              aria-label="Main navigation"
              role="navigation"
            >
              <ul className="m-0 flex list-none items-center gap-6 p-0">
                {navItems.map((item) => (
                  <li key={item.key}>
                    <Link
                      href={item.href}
                      data-attr={`landing-header-nav-link-go-to-${item.key}`}
                      id={`landing-header-nav-link-go-to-${item.key}`}
                      className={`text-sm font-medium no-underline mix-blend-difference transition-all duration-200 ${
                        isActive(item.href)
                          ? isHeroVariant
                            ? "text-white"
                            : "text-foreground"
                          : isHeroVariant
                            ? "text-white/70 hover:text-white"
                            : "text-muted-foreground hover:text-foreground"
                      }`}
                      target={item.key === "blog" ? "_blank" : undefined}
                    >
                      {nav?.[item.key] || item.key}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            {/* Desktop: Actions */}
            <div className="hidden items-center gap-3 lg:flex">
              {/* Theme Toggle with sun/moon in circle */}
              <Button
                ref={themeButtonRef}
                variant="ghost"
                size="icon"
                onClick={() => handleThemeToggle(themeButtonRef)}
                className={`relative h-10 w-10 overflow-hidden rounded-full ${isHeroVariant ? "hover:bg-black" : ""}`}
                data-attr="landing-header-theme-btn-toggle-dark-mode"
                id="landing-header-theme-btn-toggle-dark-mode"
              >
                <Sun
                  className={`h-5 w-5 scale-100 rotate-0 transition-all dark:scale-0 dark:-rotate-90 ${isHeroVariant ? "text-white" : ""}`}
                />
                <Moon
                  className={`absolute h-5 w-5 scale-0 rotate-90 transition-all dark:scale-100 dark:rotate-0 ${isHeroVariant ? "text-white" : ""}`}
                />
                <span className="sr-only">
                  {accessibility?.toggleTheme || "Toggle theme"}
                </span>
              </Button>
              {signedIn ? (
                <Button size="sm" asChild>
                  <Link
                    href={panelUrl()}
                    prefetch={false}
                    data-attr="landing-header-panel-link-go-to-panel"
                    id="landing-header-panel-link-go-to-panel"
                  >
                    {nav?.userPanel}
                  </Link>
                </Button>
              ) : (
                <>
                  <Button
                    className="w-16"
                    variant="secondary"
                    size="sm"
                    asChild
                  >
                    <Link
                      href={`${process.env.NEXT_PUBLIC_PANEL_URL ?? ""}/signin`}
                      prefetch={false}
                      data-attr="landing-header-signin-link-go-to-signin"
                      id="landing-header-signin-link-go-to-signin"
                    >
                      {nav?.login}
                    </Link>
                  </Button>
                  <Button className="w-16" size="sm" asChild>
                    <Link
                      href={signupUrl}
                      prefetch={false}
                      data-attr="landing-header-signup-link-go-to-signup"
                      id="landing-header-signup-link-go-to-signup"
                    >
                      {nav?.signup}
                    </Link>
                  </Button>
                </>
              )}
            </div>

            {/* Mobile: Hamburger and Login */}
            <div className="flex items-center gap-2 lg:hidden">
              <Button className="min-w-16" variant="default" size="sm" asChild>
                {signedIn ? (
                  <Link
                    href={panelUrl()}
                    prefetch={false}
                    className={isHeroVariant ? "bg-white text-black!" : ""}
                    data-attr="landing-header-mobile-panel-link-go-to-panel"
                    id="landing-header-mobile-panel-link-go-to-panel"
                  >
                    {nav?.userPanel}
                  </Link>
                ) : (
                  <Link
                    href={`${process.env.NEXT_PUBLIC_PANEL_URL ?? ""}/signin`}
                    prefetch={false}
                    className={isHeroVariant ? "bg-white text-black!" : ""}
                    data-attr="landing-header-mobile-signin-link-go-to-signin"
                    id="landing-header-mobile-signin-link-go-to-signin"
                  >
                    {nav?.login}
                  </Link>
                )}
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setMobileMenuOpen(true)}
                aria-label={accessibility?.openMenu || "Open menu"}
                className={isHeroVariant ? "hover:bg-black" : ""}
                data-attr="landing-header-menu-btn-open-mobile-menu"
                id="landing-header-menu-btn-open-mobile-menu"
              >
                <Menu
                  className={`h-6 w-6 ${isHeroVariant ? "text-white" : ""}`}
                />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Menu — mount content only when open to avoid SSR portal errors */}
      <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
        {mobileMenuOpen ? (
          <SheetContent
            side={"right"}
            className="h-full w-full max-w-none border-0 bg-background/50 p-0 backdrop-blur-3xl dark:bg-background/5 [&>button]:hidden"
          >
            {/* Top Bar: Logo and Close */}
            <div className="flex items-center justify-between p-4">
              <Link
                href={"/"}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center pr-2`}
                data-attr="landing-mobile-menu-logo-link-go-to-home"
                id="landing-mobile-menu-logo-link-go-to-home"
              >
                <ThemedImage
                  src="/assets/images/logo.webp"
                  alt={alt?.narbitLogo || "Narbit"}
                  width={24}
                  height={24}
                />
              </Link>
              <SheetClose asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-foreground"
                  data-attr="landing-mobile-menu-close-btn-close-mobile-menu"
                  id="landing-mobile-menu-close-btn-close-mobile-menu"
                >
                  <X className="h-6 w-6" />
                  <span className="sr-only">
                    {accessibility?.close || "Close"}
                  </span>
                </Button>
              </SheetClose>
            </div>

            {/* Menu Items */}
            <div className="flex flex-col space-y-4 p-6">
              {navItems.map((item, index) => (
                <Link
                  key={item.key}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  data-attr={`landing-mobile-menu-nav-link-go-to-${item.key}`}
                  id={`landing-mobile-menu-nav-link-go-to-${item.key}`}
                  className={`py-2 text-lg font-medium text-foreground no-underline transition-opacity duration-300 ${mobileMenuOpen ? "opacity-100" : "opacity-0"}`}
                  style={{
                    transitionDelay: mobileMenuOpen
                      ? `${index * 50}ms`
                      : `${(navItems.length - index) * 30}ms`,
                  }}
                  target={item.key === "blog" ? "_blank" : undefined}
                >
                  {nav?.[item.key] || item.key}
                </Link>
              ))}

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
                  checked={resolvedTheme === "dark"}
                  onCheckedChange={() =>
                    handleThemeToggle(mobileThemeButtonRef)
                  }
                  data-attr="landing-mobile-menu-theme-switch-toggle-dark-mode"
                  id="landing-mobile-menu-theme-switch-toggle-dark-mode"
                />
                <span className="text-lg font-medium text-foreground">
                  {resolvedTheme === "dark"
                    ? themeText?.darkMode
                    : themeText?.lightMode}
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
              {signedIn ? (
                <Button size="lg" className="w-full" asChild>
                  <Link
                    href={panelUrl()}
                    prefetch={false}
                    onClick={() => setMobileMenuOpen(false)}
                    data-attr="landing-mobile-menu-panel-link-go-to-panel"
                    id="landing-mobile-menu-panel-link-go-to-panel"
                  >
                    {nav?.userPanel}
                  </Link>
                </Button>
              ) : (
                <>
                  <Button
                    size="lg"
                    variant="outline"
                    className="w-full"
                    asChild
                  >
                    <Link
                      href={signupUrl}
                      prefetch={false}
                      onClick={() => setMobileMenuOpen(false)}
                      data-attr="landing-mobile-menu-signup-link-go-to-signup"
                      id="landing-mobile-menu-signup-link-go-to-signup"
                    >
                      {nav?.signup}
                    </Link>
                  </Button>
                  <Button size="lg" className="w-full" asChild>
                    <Link
                      href={`${process.env.NEXT_PUBLIC_PANEL_URL ?? ""}/signin`}
                      prefetch={false}
                      onClick={() => setMobileMenuOpen(false)}
                      data-attr="landing-mobile-menu-signin-link-go-to-signin"
                      id="landing-mobile-menu-signin-link-go-to-signin"
                    >
                      {nav?.login}
                    </Link>
                  </Button>
                </>
              )}
            </div>
          </SheetContent>
        ) : null}
      </Sheet>
    </>
  );
}
