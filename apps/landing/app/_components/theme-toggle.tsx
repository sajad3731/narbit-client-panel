"use client";

import { Button, useTheme } from "@narbit/uikit";
import { Moon, Sun } from "lucide-react";
import type { Dictionary } from "@narbit/i18n";

interface ThemeToggleProps {
  dictionary?: Dictionary;
}

export function ThemeToggle({ dictionary }: ThemeToggleProps = {}) {
  const { theme, setTheme } = useTheme();
  const accessibility = dictionary?.accessibility as
    | Record<string, string>
    | undefined;

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      data-attr="landing-theme-toggle-btn-toggle-dark-mode"
      id="landing-theme-toggle-btn-toggle-dark-mode"
    >
      <Sun className="h-[1.2rem] w-[1.2rem] scale-100 rotate-0 transition-all dark:scale-0 dark:-rotate-90" />
      <Moon className="absolute h-[1.2rem] w-[1.2rem] scale-0 rotate-90 transition-all dark:scale-100 dark:rotate-0" />
      <span className="sr-only">
        {accessibility?.toggleTheme || "Toggle theme"}
      </span>
    </Button>
  );
}
