import { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import "./globals.css";
import { resolveApiBaseUrl } from "./_components/api-base-url";
import { resolveAdminPanelOrigin } from "@/lib/announcements/admin-origin";
import { ConditionalLayout } from "./_components/conditional-layout";
import { VpnAlert } from "./_components/vpn-alert";
import { AppHeaderSkeleton } from "./_components/app-header-skeleton";
import { Providers } from "./_components/providers";

// Prevents iOS Safari auto-zoom on input focus (font-size < 16px).
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  // Tints the Android status bar / desktop title bar when installed. Tracks the
  // uikit `--background` token in each scheme, so the chrome matches the app
  // instead of flashing white above a dark header. The manifest can only carry
  // a single `theme_color`, which is why this pair lives here.
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#242424" },
  ],
};

// Generate metadata
export async function generateMetadata(): Promise<Metadata> {
  const baseUrl =
    process.env.NEXT_PUBLIC_BASE_URL || "https://narbit-landing-demo.sajad-mahdian.workers.dev/";

  return {
    title: {
      default: "پنل صرافی رمزارز ناربیت",
      template: `%s | پنل صرافی رمزارز ناربیت`,
    },
    description: "صرافی رمزارز ناربیت",
    robots: {
      index: false,
      follow: false,
    },
    // iOS has no manifest support for these; they must be meta tags.
    appleWebApp: {
      capable: true,
      title: "ناربیت",
      statusBarStyle: "default",
    },
    icons: {
      icon: "/favicon.ico",
      shortcut: "/android-chrome-192x192.png",
      apple: "/apple-touch-icon.png",
      other: [
        {
          url: "/android-chrome-512x512.png",
          sizes: "512x512",
          type: "image/png",
        },
      ],
    },
    alternates: {
      canonical: `${baseUrl}`,
    },
    openGraph: {
      locale: "fa_IR",
    },
  };
}

interface RootLayoutProps {
  children: React.ReactNode;
}

export default async function RootLayout({ children }: RootLayoutProps) {
  return (
    <html
      lang="fa"
      dir="rtl"
      // className={`${inter.variable} ${vazir.variable}`}
      suppressHydrationWarning
      /*
        Runtime API origin for `getBaseUrl()` in @narbit/data — see the landing
        layout for why this is an attribute rather than an inline <script>.
      */
      data-api-base-url={resolveApiBaseUrl()}
      /*
        Runtime admin panel origin for the announcement preview (postMessage
        target and sender check). Absent when NARBIT_ADMIN_PANEL_ORIGIN is unset.
      */
      data-admin-panel-origin={resolveAdminPanelOrigin() ?? undefined}
    >
      <body>
        <Providers direction="rtl">
          {/*
            ConditionalLayout reads usePathname() to decide which header to
            show. That is URL data, so under Cache Components it has to sit
            below a boundary — otherwise the root layout can never produce a
            static shell and every route in the app blocks on the server.
          */}
          <Suspense fallback={<AppHeaderSkeleton />}>
            <ConditionalLayout>{children}</ConditionalLayout>
          </Suspense>
          <VpnAlert />
        </Providers>
      </body>
    </html>
  );
}
