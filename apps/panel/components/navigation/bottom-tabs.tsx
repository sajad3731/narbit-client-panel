"use client";

/**
 * Bottom Tab Navigation
 * Mobile-first bottom navigation bar
 *
 * Features:
 * - Fixed bottom position on mobile
 * - Wallet-focused tab set matching panel routes
 * - Active state indicators
 * - Smooth transitions
 * - Hidden on desktop (md breakpoint and above)
 * - Safe area padding for notched devices
 */

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@narbit/uikit";
import { Home, Wallet, User } from "lucide-react";
import { SwapArrowsIcon } from "@/components/icons/swap-arrows-icon";

/**
 * Tab configuration
 */
interface TabConfig {
  id: string;
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

/**
 * Tab definitions
 */
const TABS: TabConfig[] = [
  {
    id: "wallet",
    label: "کیف پول",
    href: "/wallet",
    icon: Wallet,
  },
  {
    id: "trade",
    label: "ترید",
    href: "/trade",
    icon: SwapArrowsIcon,
  },
  {
    id: "profile",
    label: "حساب",
    href: "/profile",
    icon: User,
  },
  {
    id: "dashboard",
    label: "خانه",
    href: "/",
    icon: Home,
  },
];

function getBasePath(pathname: string): string {
  return pathname || "/";
}

/**
 * Check if tab is active
 */
function isTabActive(tabHref: string, currentPath: string): boolean {
  const basePath = getBasePath(currentPath);

  // Home tab is active when on root
  if (tabHref === "/") {
    return basePath === "" || basePath === "/";
  }

  // Other tabs match their href
  return basePath === tabHref || basePath.startsWith(`${tabHref}/`);
}

interface BottomTabsProps {
  className?: string;
}

export function BottomTabs({ className }: BottomTabsProps) {
  const pathname = usePathname();

  return (
    <>
      {/* Spacer to prevent content from being hidden behind tabs */}
      <div className="h-16 md:hidden" />

      {/* Bottom Tab Bar */}
      <nav
        className={cn(
          "fixed right-0 bottom-0 left-0 z-50",
          "border-t border-border bg-background/80 backdrop-blur-xl",
          "md:hidden", // Hide on desktop
          className
        )}
        role="navigation"
        aria-label="Main navigation"
      >
        {/* Safe area padding for notched devices */}
        <div className="pb-safe">
          <div className="flex h-16 items-center justify-around px-2">
            {TABS.map((tab) => {
              const isActive = isTabActive(tab.href, pathname);
              const href = tab.href;
              const Icon = tab.icon;

              return (
                <Link
                  key={tab.id}
                  href={href}
                  className={cn(
                    "flex flex-col items-center justify-center gap-1",
                    "h-full min-w-[64px] rounded-xl px-3",
                    "transition-all duration-200 ease-out",
                    "active:scale-95",
                    isActive
                      ? "text-primary"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                  aria-current={isActive ? "page" : undefined}
                >
                  {/* Icon with active indicator */}
                  <div className="relative">
                    <Icon
                      className={cn(
                        "h-6 w-6 transition-transform duration-200",
                        isActive && "scale-110"
                      )}
                    />
                    {/* Active dot indicator */}
                    {isActive && (
                      <span className="absolute -bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 animate-in rounded-full bg-primary fade-in-0 zoom-in-50" />
                    )}
                  </div>

                  {/* Label */}
                  <span
                    className={cn(
                      "text-[10px] font-medium tracking-wide",
                      "transition-opacity duration-200",
                      isActive ? "opacity-100" : "opacity-70"
                    )}
                  >
                    {tab.label}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </nav>
    </>
  );
}

/**
 * Desktop-only sidebar navigation (placeholder)
 * This can be expanded for desktop navigation
 */
export function DesktopNav({ className }: { className?: string }) {
  const pathname = usePathname();

  return (
    <aside
      className={cn(
        "hidden h-dvh w-64 flex-col md:flex",
        "border-e border-border bg-card",
        "fixed start-0 top-0",
        className
      )}
    >
      {/* Logo */}
      <div className="flex h-16 items-center border-b border-border px-6">
        <Link href="/" className="text-xl font-bold text-foreground">
          Narbit
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 px-3 py-4">
        {TABS.map((tab) => {
          const isActive = isTabActive(tab.href, pathname);
          const href = tab.href;
          const Icon = tab.icon;

          return (
            <Link
              key={tab.id}
              href={href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5",
                "transition-colors duration-150",
                isActive
                  ? "bg-primary/10 font-medium text-primary"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <Icon className="h-5 w-5" />
              <span>{tab.label}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
