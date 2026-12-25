"use client";

import {
  ThemeProvider as NextThemesProvider,
  type ThemeProviderProps,
} from "next-themes";
import { Toaster } from "./ui/sonner";
import { useEffect } from "react";
import "@narbit/uikit/styles/globals.css";

export interface UIKitProviderProps {
  children: React.ReactNode;
  themeProps?: Omit<ThemeProviderProps, "children">;
  /**
   * Text direction for RTL/LTR support
   * - "auto": Detect from HTML lang attribute
   * - "rtl": Force right-to-left
   * - "ltr": Force left-to-right
   *
   * When using with @narbit/i18n, pass the direction from the i18n system:
   * ```tsx
   * const direction = getDirection(locale);
   * <UIKitProvider direction={direction}>
   * ```
   */
  direction?: "ltr" | "rtl" | "auto";
  /**
   * Locale code for i18n integration
   * Used for locale-specific styling and Toaster positioning
   */
  locale?: string;
}

/**
 * UIKitProvider - Initializes all required providers for the UI kit
 *
 * This provider wraps:
 * - ThemeProvider (from next-themes) for dark mode support
 * - Toaster (from sonner) for toast notifications
 * - RTL direction support
 *
 * @example Basic usage
 * ```tsx
 * import { UIKitProvider } from "@narbit/uikit"
 *
 * export default function RootLayout({ children }) {
 *   return (
 *     <html lang="fa" dir="rtl">
 *       <body>
 *         <UIKitProvider direction="rtl">
 *           {children}
 *         </UIKitProvider>
 *       </body>
 *     </html>
 *   )
 * }
 * ```
 *
 * @example With i18n integration
 * ```tsx
 * import { UIKitProvider } from "@narbit/uikit"
 * import { LanguageProvider, getDirection } from "@narbit/i18n"
 *
 * export default function RootLayout({ children, params }) {
 *   const direction = getDirection(params.lang);
 *
 *   return (
 *     <html lang={params.lang} dir={direction}>
 *       <body>
 *         <LanguageProvider initialLocale={params.lang}>
 *           <UIKitProvider direction={direction} locale={params.lang}>
 *             {children}
 *           </UIKitProvider>
 *         </LanguageProvider>
 *       </body>
 *     </html>
 *   )
 * }
 * ```
 */
export function UIKitProvider({
  children,
  themeProps,
  direction = "auto",
  locale,
}: UIKitProviderProps) {
  useEffect(() => {
    if (typeof document !== "undefined") {
      const html = document.documentElement;

      if (direction === "auto") {
        // Auto-detect based on language or system preference
        const lang = locale || html.getAttribute("lang") || navigator.language;
        const isRTL = /^(ar|he|fa|ur|yi|ku|ps|sd|ug|dv)/i.test(lang);
        html.setAttribute("dir", isRTL ? "rtl" : "ltr");
      } else {
        html.setAttribute("dir", direction);
      }

      // Add locale class for CSS targeting if locale provided
      if (locale) {
        // Remove any existing locale classes
        html.classList.forEach((cls) => {
          if (cls.startsWith("locale-")) {
            html.classList.remove(cls);
          }
        });
        html.classList.add(`locale-${locale}`);
      }
    }
  }, [direction, locale]);

  // Determine toast position based on direction
  const toastPosition = "top-center";

  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
      {...themeProps}
    >
      {children}
      <Toaster
        position={toastPosition}
        dir={direction === "auto" ? undefined : direction}
      />
    </NextThemesProvider>
  );
}
