import type { Preview } from "@storybook/react";
import React from "react";
import "./preview.css";
import { ThemeProvider as NextThemesProvider } from "next-themes";
import { Toaster } from "../src/components/ui/sonner";

const preview: Preview = {
  globalTypes: {
    theme: {
      name: "تم",
      description: "تغییر بین تم روشن، تاریک یا سیستم.",
      defaultValue: "light",
      toolbar: {
        icon: "mirror",
        items: [
          { value: "light", title: "روشن" },
          { value: "dark", title: "تاریک" },
          { value: "system", title: "سیستم" },
        ],
        dynamicTitle: true,
      },
    },
    dir: {
      name: "جهت",
      description: "پیش‌نمایش کامپوننت‌های UIKit در جهت‌های LTR / RTL.",
      defaultValue: "ltr",
      toolbar: {
        icon: "transfer",
        items: [
          { value: "ltr", title: "چپ به راست" },
          { value: "rtl", title: "راست به چپ" },
        ],
      },
    },
  },
  decorators: [
    (Story, context) => {
      const forcedTheme =
        context.globals.theme === "system"
          ? undefined
          : (context.globals.theme as "light" | "dark");
      const direction = context.globals.dir as "ltr" | "rtl";

      return (
        <NextThemesProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
          forcedTheme={forcedTheme}
        >
          <div
            dir={direction}
            className="p-6 bg-background text-foreground transition-colors"
          >
            <Story />
          </div>
          <Toaster />
        </NextThemesProvider>
      );
    },
  ],
  parameters: {
    layout: "padded",
    options: {
      showPanel: true,
      panelPosition: "right",
      defaultPanel: "storybook/controls",
    },
    controls: {
      expanded: true,
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    backgrounds: {
      default: "surface",
      values: [
        { name: "surface", value: "hsl(0 0% 100%)" },
        { name: "muted", value: "hsl(210 40% 96.1%)" },
        { name: "dark", value: "hsl(222.2 84% 4.9%)" },
      ],
    },
    docs: {
      toc: {
        headingSelector: "h2, h3",
        title: "در این صفحه",
      },
    },
    a11y: {
      test: "todo",
    },
  },
};

export default preview;
