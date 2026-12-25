"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  User as UserIcon,
  Landmark,
  Shield,
  Users,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@narbit/uikit";

const NAV_ITEMS: ReadonlyArray<{
  key: string;
  title: string;
  href: string;
  icon: LucideIcon;
}> = [
  { key: "me", title: "پروفایل", href: "/profile/info", icon: UserIcon },
  { key: "banks", title: "بانک‌ها", href: "/profile/banks", icon: Landmark },
  {
    key: "referrals",
    title: "دعوت دوستان",
    href: "/profile/referrals",
    icon: Users,
  },
  { key: "security", title: "امنیت", href: "/profile/security", icon: Shield },
  {
    key: "verifications",
    title: "احراز هویت",
    href: "/profile/verifications",
    icon: ShieldCheck,
  },
];

function getProfileBasePath(pathname: string | null | undefined): string {
  if (!pathname) return "";
  const parts = pathname.split("/");
  if (parts.length >= 2) return "/" + parts.slice(2).join("/");
  return pathname;
}

export const MobileTabBar = React.memo(function MobileTabBar({
  className,
}: {
  className?: string;
}) {
  const pathname = usePathname();
  const basePath = getProfileBasePath(pathname);

  return (
    <nav
      aria-label="پروفایل"
      className={cn(
        "scrollbar-hide flex gap-1 overflow-x-auto rounded-xl bg-muted/50 p-1",
        className
      )}
    >
      {NAV_ITEMS.map(({ key, title, href, icon: Icon }) => {
        const isActive = basePath === href || basePath.startsWith(href + "/");
        return (
          <Link
            key={key}
            href={href}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "flex min-w-max flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-normal transition-colors",
              isActive
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span className="whitespace-nowrap">{title}</span>
          </Link>
        );
      })}
    </nav>
  );
});
