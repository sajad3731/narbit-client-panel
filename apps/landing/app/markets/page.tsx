import HeroSection from "./_components/HeroSection";
import { getDictionary } from "@/i18n";
import FeaturesSection from "./_components/FeaturesSection";
import CoinCardsSection from "./_components/CoinCardsSection";
import CoinsList from "./_components/CoinsList";
import PopularCoinSection from "./_components/PopularCoinSection";
import { GuidelineSection } from "../_components/guideline-section";
import { StartTradeSection } from "../_components/start-trade-section";
import { Footer } from "../_components/footer";
import SimpleTrade from "./_components/SimpleTrade";
import MarketsFaq from "./_components/Faq";
import { type Metadata } from "next";
import { Suspense } from "react";
import AboutSection from "./_components/AboutSection";
import { safeJsonLd } from "@/lib/utils/safeJsonLd";
import {
  alternatesFor,
  canonicalUrl,
  openGraphLocale,
  robotsFor,
  twitterCard,
  CONTENT_LAST_MODIFIED,
} from "@/lib/utils/seo";
import { getGlobalFaqs } from "@/lib/content/markets";
import BlogsSection from "./_components/BlogsSection";

interface MarketsPageProps {
  searchParams: Promise<{
    q?: string;
    page?: string;
    [key: string]: string | string[] | undefined;
  }>;
}

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary();
  const t = dict.marketsMetadata as Record<string, string> | undefined;

  return {
    title: t?.title,
    description: t?.description,
    robots: robotsFor(),
    alternates: alternatesFor("/markets"),
    openGraph: {
      type: "website",
      url: canonicalUrl("/markets"),
      title: t?.title,
      description: t?.description,
      ...openGraphLocale(),
    },
    twitter: twitterCard(t?.title, t?.description),
  };
}

async function buildJsonLd() {
  const dict = await getDictionary();
  const t = dict.marketsMetadata as {
    title: string;
    discription: string;
    breadcrumb: {
      item1: string;
      item2: string;
    };
  };
  const guideline = dict.guideline as {
    title: string;
    button: string;
    items: Record<string, { title: string; description: string }>;
  };

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://narbit-landing-demo.sajad-mahdian.workers.dev";

  let faqSchema = null;
  try {
    const faqRes = await getGlobalFaqs();
    const faqItems = faqRes?.items ?? [];

    if (Array.isArray(faqItems) && faqItems.length > 0) {
      faqSchema = {
        "@type": "FAQPage",
        "@id": `${baseUrl}/markets/#faq`,
        mainEntity: faqItems.map((item) => ({
          "@type": "Question",
          name: item.question ?? item.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.answer ?? item.answer,
          },
        })),
      };
    }
  } catch (error) {
    console.error("Failed to fetch FAQ data for JSON-LD:", error);
  }

  const guidelineItems = [
    { number: 1, key: "item1" },
    { number: 2, key: "item2" },
    { number: 3, key: "item3" },
  ].map(({ number, key }) => ({
    number,
    ...guideline.items[key],
  }));

  const howToSchema = {
    "@type": "HowTo",
    "@id": `${baseUrl}/markets/#howto`,
    name: guideline.title,
    step: guidelineItems.map((step, index) => ({
      "@type": "HowToStep",
      position: index + 1,
      name: step.title,
      text: step.description,
    })),
  };

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${baseUrl}/#organization`,
        name: "Narbit",
        alternateName: "ناربیت",
        url: baseUrl,
        logo: {
          "@type": "ImageObject",
          "@id": `${baseUrl}/#logo`,
          url: `/assets/images/dark/logo.webp`,
          caption: "ناربیت",
        },
        contactPoint: {
          "@type": "ContactPoint",
          telephone: "0214568795",
          contactType: "Customer Service",
          areaServed: "IR",
          availableLanguage: ["Persian", "English"],
        },
        sameAs: [
          "https://www.instagram.com/",
          "https://x.com/narbit", //todo
          "https://linkedin.com/company/narbit", //todo
        ],
      },
      {
        "@type": "WebPage",
        "@id": `${baseUrl}/markets/#webpage`,
        url: `${baseUrl}/markets`,
        name: t?.title,
        description: t?.discription,
        isPartOf: { "@id": `${baseUrl}/#website` },
        publisher: { "@id": `${baseUrl}/#organization` },
        datePublished: "2024-01-15T08:00:00+03:30",
        dateModified: CONTENT_LAST_MODIFIED,
        inLanguage: "fa_IR",
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${baseUrl}/markets/#breadcrumb`,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: t?.breadcrumb.item1,
            item: `${baseUrl}`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: t.breadcrumb.item2,
            item: `${baseUrl}/markets`,
          },
        ],
      },
      ...(howToSchema ? [howToSchema] : []),
      ...(faqSchema ? [faqSchema] : []),
    ],
  };
}

/**
 * Awaits `searchParams` *inside* the Suspense boundary.
 *
 * Under Cache Components, reading search params in the page body puts URL data
 * above every boundary and blocks the whole route from prerendering. Passing
 * the promise down keeps the read below the Suspense boundary, so the hero,
 * FAQ and footer ship in the static shell and only the filtered list streams
 * in — over the cached default list rendered as the fallback.
 */
async function FilteredCoinsList({
  dictionary,
  searchParams,
}: {
  dictionary: Awaited<ReturnType<typeof getDictionary>>;
  searchParams: MarketsPageProps["searchParams"];
}) {
  const { q, page } = await searchParams;

  return (
    <CoinsList dictionary={dictionary} q={q} page={page} activeCategory="ALL" />
  );
}

const MarketPage = async ({ searchParams }: MarketsPageProps) => {
  const dict = await getDictionary();
  const jsonLd = await buildJsonLd();

  return (
    <>
      {/*
        A plain <script>, not next/script: structured data must be part of the
        server-rendered HTML. The JSON-LD is escaped by safeJsonLd.
      */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />
      <div className="min-h-dvh w-screen overflow-x-hidden!">
        <HeroSection dictionary={dict} />
        <FeaturesSection dictionary={dict} />
        <div className="block w-full md:hidden">
          <SimpleTrade dictionary={dict} type="mobile" />
        </div>
        <CoinCardsSection dictionary={dict} />
        {/*
          The fallback is the real, cached page-1 list — not a skeleton.

          `FilteredCoinsList` has to read `searchParams`, so it can never be
          part of the static shell. Rendering the unfiltered list as its
          fallback puts the actual coin table — every name, price and
          /markets/<code> link — into the prerendered HTML, which is the only
          crawlable index of the coin pages. The filtered variant still streams
          over it whenever ?q= or ?page= is set.
        */}
        <Suspense
          fallback={<CoinsList dictionary={dict} activeCategory="ALL" />}
        >
          <FilteredCoinsList dictionary={dict} searchParams={searchParams} />
        </Suspense>
        <PopularCoinSection dictionary={dict} />
        <GuidelineSection dictionary={dict} />
        <BlogsSection dictionary={dict} />
        <AboutSection dictionary={dict} />
        <MarketsFaq dictionary={dict} />
        <StartTradeSection dictionary={dict} />
        <Footer dictionary={dict} />
      </div>
    </>
  );
};

export default MarketPage;
