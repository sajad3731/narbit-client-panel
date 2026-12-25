"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@narbit/uikit";
import { type Dictionary } from "@narbit/i18n";
import {
  Home,
  FolderKanban,
  CheckSquare,
  Calendar,
  MessageSquare,
  BarChart3,
  Users,
  Settings,
  HelpCircle,
} from "lucide-react";

interface PanelSidebarProps {
  dictionary: Dictionary;
}

const sidebarItems = [
  { key: "home", icon: Home, href: "" },
  { key: "projects", icon: FolderKanban, href: "/projects" },
  { key: "tasks", icon: CheckSquare, href: "/tasks" },
  { key: "calendar", icon: Calendar, href: "/calendar" },
  { key: "messages", icon: MessageSquare, href: "/messages" },
  { key: "reports", icon: BarChart3, href: "/reports" },
  { key: "team", icon: Users, href: "/team" },
  { key: "settings", icon: Settings, href: "/settings" },
  { key: "help", icon: HelpCircle, href: "/help" },
];

export function PanelSidebar({ dictionary }: PanelSidebarProps) {
  const pathname = usePathname();
  const sidebar = dictionary.sidebar as Record<string, string> | undefined;
  const app = dictionary.app as Record<string, string> | undefined;

  return (
    <aside className="w-64 border-e bg-card">
      <div className="border-b p-4">
        <h2 className="text-xl font-bold">{app?.name || "Narbit"}</h2>
      </div>
      <nav className="p-2">
        <ul className="space-y-1">
          {sidebarItems.map((item) => {
            const Icon = item.icon;
            const href = `/${item.href || "/"}`;
            const isActive =
              pathname === href ||
              (item.href !== "" && pathname.startsWith(href));

            return (
              <li key={item.key}>
                <Link
                  href={href}
                  className={cn(
                    "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {sidebar?.[item.key]}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
}
