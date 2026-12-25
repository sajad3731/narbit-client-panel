import { getDictionary, interpolate } from "@/i18n";
import HeroSection from "./_components/HeroSection";
import MarketDetail from "./_components/MarketDetail";
import ChartSection from "./_components/ChartSection";
import BuyGudieSection from "./_components/BuyGudieSection";
// import BlogsSection from "../_components/BlogsSection";
import { StartTradeSection } from "../../_components/start-trade-section";
import { Footer } from "../../_components/footer";
import SimpleTrade from "../_components/SimpleTrade";
import AboutSection from "./_components/AboutSection";
import CoinFaq from "./_components/CoinFaq";
import SimilarCoins from "./_components/SimilarCoins";
import { type Metadata } from "next";
import { safeJsonLd } from "@/lib/utils/safeJsonLd";
import {
  alternatesFor,
  canonicalUrl,
  openGraphLocale,
  robotsFor,
  twitterCard,
} from "@/lib/utils/seo";
import { getCoinPage, getCoinPageResult } from "@/lib/content/coin";
import {
  BUILD_VALIDATION_SLUG,
  fetchSitemapData,
  slugsOrBuildPlaceholder,
} from "@/lib/content/sitemap-data";
import { getLinkedMarketSlugs } from "@/lib/content/markets";
import { notFound } from "next/navigation";
import BlogsSection from "../_components/BlogsSection";

interface CoinPageProps {
  params: Promise<{ code: string }>;
}

/**
 * Prerender every coin page listed in the sitemap feed.
 *
 * These are the highest-value SEO surface on the site and were previously
 * rendered per request. Codes are lowercased to match the canonical form the
 * proxy 308-redirects uppercase requests to.
 */
export async function generateStaticParams() {
  // Union of both feeds, because neither is complete on its own: the sitemap
  // lists coins with a published article, the overview lists every coin the
  // market table links. A code missing here still renders, but only after a
  // render-on-demand pass behind the PPR shell — so the union is what keeps
  // real coins like HYPE on the fast prerendered path.
  const [{ coins: sitemapCoins }, { coins: linkedCoins }] = await Promise.all([
    fetchSitemapData(),
    getLinkedMarketSlugs(),
  ]);

  const codes = slugsOrBuildPlaceholder([
    ...new Set(
      [...sitemapCoins, ...linkedCoins].map((code) => code.toLowerCase())
    ),
  ]);

  return codes.map((code) => ({ code }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ code: string }>;
}): Promise<Metadata> {
  const { code } = await params;
  if (code === BUILD_VALIDATION_SLUG) notFound();

  const result = await getCoinPageResult(code);
  // A ticker the backend does not know is a 404, so metadata must not describe
  // a page that will never render. A failed read still falls through to empty
  // metadata — the page itself degrades rather than 404s.
  if (result.status === "missing") notFound();
  const coin = result.status === "ok" ? result.coin : null;
  if (!coin) return {};

  const meta = coin.description?.currency_type_meta;
  const upperCode = code.toUpperCase();
  const coinName = meta?.persian_name ?? upperCode;
  const logo = meta?.logo_url;

  // The ticker belongs in the title uppercased — the URL is lowercase, but
  // `BTC` is how the coin is written everywhere else on the page.
  const title = `خرید ${coinName} (${upperCode}) | فروش و قیمت لحظه ای ${coinName} - صرافی ناربیت`;

  const description = `بررسی قیمت، خرید و فروش ${coinName} (${upperCode}) در صرافی ارز دیجیتال ناربیت. برای معامله امن و سریع ${coinName} با کمترین کارمزد در بازار های تومنی و تتری همین حالا ثبت‌ نام کنید.`;

  return {
    title,
    description,
    robots: robotsFor(),
    alternates: alternatesFor(`/markets/${code.toLowerCase()}`),
    openGraph: {
      type: "website",
      url: canonicalUrl(`/markets/${code.toLowerCase()}`),
      title,
      description,
      ...openGraphLocale(),
      ...(logo && { images: [{ url: logo, alt: `${coinName} logo` }] }),
    },
    twitter: twitterCard(title, description),
  };
}

async function buildJsonLd(code: string) {
  const dict = await getDictionary();

  const t = dict.coinHeroSection as {
    breadcrumb: {
      item1: string;
      item2: string;
    };
    title: string;
    description: string;
    lastPrice: string;
    refreshTime: string;
  };

  const guideDict = dict.marketsCoinBuyGudieSection as {
    steps: {
      item1: string;
      item2: string;
      item3: string;
    };
    title: string;
    subttitle: string;
    title2: string;
    description: string;
    button: string;
  };

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://narbit-landing-demo.sajad-mahdian.workers.dev";

  const normalizedCode = code.toLowerCase();
  const upperCode = code.toUpperCase();

  const pageUrl = `${baseUrl}/markets/${normalizedCode}`;

  const homeUrl = baseUrl;

  const marketsUrl = `${baseUrl}/markets`;

  const organizationId = `${baseUrl}/#organization`;
  const websiteId = `${baseUrl}/#website`;
  const logoId = `${baseUrl}/#logo`;

  const webpageId = `${pageUrl}/#webpage`;
  const breadcrumbId = `${pageUrl}/#breadcrumb`;
  const faqId = `${pageUrl}/#faq`;
  const howToId = `${pageUrl}/#howto`;

  const coin = await getCoinPage(upperCode);
  if (!coin) return {};

  const meta = coin.description?.currency_type_meta;

  const coinName = meta?.persian_name ?? upperCode;

  const logoUrl = meta?.logo_url;

  const title = `خرید ${coinName} (${upperCode}) | فروش و قیمت لحظه ای ${coinName} - صرافی ناربیت`;

  const description = `بررسی قیمت، خرید و فروش ${coinName} (${upperCode}) در صرافی ارز دیجیتال ناربیت. برای معامله امن و سریع ${coinName} با کمترین کارمزد در بازار های تومنی و تتری همین حالا ثبت‌ نام کنید.`;

  /**
   * FAQ
   */
  const faqSchema =
    Array.isArray(coin.faqs) && coin.faqs.length > 0
      ? {
          "@type": "FAQPage",
          "@id": faqId,
          url: pageUrl,
          name: `${coinName} FAQ`,
          inLanguage: "fa-IR",
          mainEntity: coin.faqs
            .filter((item) => item.question && item.answer)
            .map((item) => ({
              "@type": "Question",
              name: item.question,
              acceptedAnswer: {
                "@type": "Answer",
                text: item.answer,
              },
            })),
        }
      : null;

  /**
   * HowTo
   */
  const howToSchema = {
    "@type": "HowTo",
    "@id": howToId,
    name: interpolate(guideDict.title, {
      coinName: `${coinName} ${upperCode}`,
    }),
    description: guideDict.description,
    inLanguage: "fa-IR",
    step: [
      {
        "@type": "HowToStep",
        position: 1,
        name: guideDict.steps.item1,
        text: guideDict.steps.item1,
      },
      {
        "@type": "HowToStep",
        position: 2,
        name: guideDict.steps.item2,
        text: guideDict.steps.item2,
      },
      {
        "@type": "HowToStep",
        position: 3,
        name: guideDict.steps.item3,
        text: interpolate(guideDict.steps.item3, {
          coinCode: upperCode,
        }),
      },
    ],
  };

  return {
    "@context": "https://schema.org",

    "@graph": [
      /**
       * Organization
       */
      {
        "@type": "Organization",
        "@id": organizationId,
        name: "Narbit",
        alternateName: "ناربیت",
        url: baseUrl,

        logo: {
          "@type": "ImageObject",
          "@id": logoId,
          url: `${baseUrl}/assets/images/dark/logo.webp`,
          contentUrl: `${baseUrl}/assets/images/dark/logo.webp`,
          caption: "ناربیت",
        },

        contactPoint: {
          "@type": "ContactPoint",
          telephone: "0214568795",
          contactType: "customer service",
          areaServed: "IR",
          availableLanguage: ["Persian", "English"],
        },

        sameAs: [
          "https://www.instagram.com/",
          "https://x.com/narbit",
          "https://linkedin.com/company/narbit",
        ],
      },

      /**
       * WebSite
       */
      {
        "@type": "WebSite",
        "@id": websiteId,
        url: baseUrl,
        name: "Narbit",
        alternateName: "ناربیت",
        publisher: {
          "@id": organizationId,
        },
        inLanguage: ["fa-IR", "en-US"],
      },

      /**
       * WebPage
       */
      {
        "@type": "WebPage",
        "@id": webpageId,

        url: pageUrl,
        name: title,
        description,

        isPartOf: {
          "@id": websiteId,
        },

        publisher: {
          "@id": organizationId,
        },

        breadcrumb: {
          "@id": breadcrumbId,
        },

        // `mainEntity` used to point at this same WebPage node, which asserts
        // nothing. The coin logo is a real primary image and is what the
        // metadata already advertises as the OG image for this page.
        ...(logoUrl && {
          primaryImageOfPage: {
            "@type": "ImageObject",
            url: logoUrl,
            caption: `${coinName} (${upperCode})`,
          },
        }),

        inLanguage: "fa-IR",
      },

      /**
       * Breadcrumb
       */
      {
        "@type": "BreadcrumbList",
        "@id": breadcrumbId,

        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: t.breadcrumb.item1,
            item: homeUrl,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: t.breadcrumb.item2,
            item: marketsUrl,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: coinName,
          },
        ],
      },

      /**
       * FAQ
       */
      ...(faqSchema ? [faqSchema] : []),

      /**
       * HowTo
       */
      howToSchema,
    ],
  };
}
/**
 * Rendered inline, with no page-level <Suspense> above it.
 *
 * There used to be one, wrapping the whole body in a full-page skeleton so a
 * client navigation between coins could paint instantly. The cost was that
 * React emitted that skeleton inline and the real body in a hidden container
 * for its inline scripts to swap in — so with JavaScript off the page showed
 * nothing but the skeleton, and every crawler that does not execute scripts
 * saw the same.
 *
 * Now that every read below is `"use cache"`, the body resolves during
 * prerender and ships as ordinary HTML. Navigation stays fast because the
 * cached shell is what <Link> prefetches.
 */
const CoinPage = async ({ params }: CoinPageProps) => {
  const { code } = await params;
  if (code === BUILD_VALIDATION_SLUG) notFound();

  /**
   * Existence check, awaited before a single element is returned.
   *
   * This is why it is `notFound()` here and not a redirect from a client
   * component: the coin read is `"use cache"` and resolves during the
   * prerender, so an unknown ticker never paints a page that then navigates
   * away. The request gets the 404 body with a 404 status, which is also what
   * crawlers need to see.
   *
   * A content API that is merely down returns `unavailable`, and the page goes
   * on to render its empty state — a backend blip must not de-index a real
   * coin.
   */
  const result = await getCoinPageResult(code);
  if (result.status === "missing") notFound();

  const dict = await getDictionary();
  const coinCode = code.toUpperCase();
  const jsonLd = await buildJsonLd(code);

  return (
    <>
      {/*
        A plain <script>, not next/script: structured data must be part of the
        server-rendered HTML, and Google's own guidance is a literal tag. The
        JSON-LD is escaped by safeJsonLd.
      */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />
      <div className="min-h-dvh w-screen overflow-x-hidden!">
        <HeroSection dictionary={dict} code={coinCode} />
        <div className="block w-full md:hidden">
          <SimpleTrade
            dictionary={dict}
            type="mobile"
            fixedBaseCoinCode={coinCode}
          />
        </div>
        <MarketDetail dictionary={dict} code={coinCode} />
        {coinCode !== "USDT" && (
          <ChartSection dictionary={dict} code={coinCode} />
        )}
        <BuyGudieSection dictionary={dict} code={coinCode} />
        <BlogsSection dictionary={dict} />
        <SimilarCoins dictionary={dict} code={coinCode} />
        <AboutSection dictionary={dict} code={coinCode} />
        <CoinFaq code={coinCode} dictionary={dict} />
        <StartTradeSection dictionary={dict} />
        <Footer dictionary={dict} />
      </div>
    </>
  );
};

export default CoinPage;
