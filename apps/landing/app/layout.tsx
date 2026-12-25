import type { Metadata } from "next";
import localFont from "next/font/local";
import { cn, UIKitProvider } from "@narbit/uikit";
import { LanguageProvider, defaultLocale, getDirection } from "@narbit/i18n";
import { getDictionary } from "../i18n";
import {
  BASE_URL,
  alternatesFor,
  openGraphLocale,
  robotsFor,
} from "@/lib/utils/seo";
import { resolveApiBaseUrl } from "./_components/api-base-url";
import { Header } from "./_components/header";
import { QueryProvider } from "./_components/query-provider";
import "./globals.css";
import { HeaderVariantProvider } from "@/lib/contexts/header-variant-context";
import PriceBar from "./_components/PriceBar";
import { ReferralCapture } from "./_components/signup-link";

// Load IRANYekanXFaNum fonts from uikit package - only load essential weights
const iranYekanXFaNum = localFont({
  src: [
    {
      path: "../../../libs/uikit/src/styles/fonts/IRANYekanXFaNum-Regular.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../../libs/uikit/src/styles/fonts/IRANYekanXFaNum-Medium.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "../../../libs/uikit/src/styles/fonts/IRANYekanXFaNum-Bold.woff2",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-iran-yekan-x-fa-num",
  display: "swap",
});

/** The landing site is Persian-only, served from unprefixed URLs. */
const direction = getDirection(defaultLocale);

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary();
  const app = dict.app as Record<string, string> | undefined;

  return {
    // Without this, every relative OG/Twitter image resolves against an
    // inferred origin (localhost during build) instead of the real site.
    metadataBase: new URL(BASE_URL),
    title: {
      default: app?.seo_name || "Narbit",
      template: `%s`,
    },
    description: app?.description,
    // Pages that must stay out of the index (404, under-development
    // placeholders) opt out explicitly.
    robots: robotsFor(),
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
    alternates: alternatesFor("/"),
    openGraph: openGraphLocale(),
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const dictionary = await getDictionary();

  return (
    <html
      lang={defaultLocale}
      dir={direction}
      className={cn(iranYekanXFaNum.variable, "overflow-x-hidden")}
      suppressHydrationWarning
      /*
        Runtime API origin for `getBaseUrl()` in @narbit/data. An attribute,
        not the inline <script> this used to be: React cannot execute a script
        it renders on the client, so every client render pass of this layout
        warned "Encountered a script tag while rendering React component".
      */
      data-api-base-url={resolveApiBaseUrl()}
    >
      <body>
        {/*
          These used to sit in a hand-written <head>. The App Router owns the
          document head, so a second <head> element in the tree makes React warn
          that it is "mounting a new head component when a previous one has not
          first unmounted" — and the attributes and children of both heads then
          fight over the same slot.

          React 19 hoists <link> and <style> into the real head from wherever
          they are rendered, so they belong in the tree like any other element.
          The <style> carries `href` + `precedence` because that pair is what
          opts a style into hoisting and deduping; without it React would leave
          it inline in the body.
        */}
        {/* Critical CSS inline - above-the-fold styles to prevent render blocking */}
        <style
          href="landing-critical"
          precedence="high"
          dangerouslySetInnerHTML={{
            __html: `
            html{overflow-x:hidden}
            body{min-height:100vh;margin:0;padding:0;background:var(--background,transparent);color:var(--foreground,inherit)}
            [dir="rtl"]{direction:rtl}
            [dir="ltr"]{direction:ltr}
            *{box-sizing:border-box}
            header{position:fixed;top:0;left:0;right:0;z-index:50}
            main{min-height:100vh;padding-top:4rem}
            @media(min-width:768px){main{padding-top:5rem}}
          `,
          }}
        />
        <LanguageProvider
          initialLocale={defaultLocale}
          initialDictionary={dictionary}
          routingMode="url"
        >
          <QueryProvider>
            <UIKitProvider direction={direction}>
              <HeaderVariantProvider>
                <Header dictionary={dictionary} />
                <ReferralCapture />
                <main className="min-h-dvh pt-0!" role="main">
                  {children}
                  <PriceBar />
                </main>
              </HeaderVariantProvider>
            </UIKitProvider>
          </QueryProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
