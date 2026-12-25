import { getDictionary, interpolate } from "@/i18n";
import FeaturesSection from "../../_components/FeaturesSection";
import SimpleTrade from "../../_components/SimpleTrade";
import CoinCardsSection from "../../_components/CoinCardsSection";
import CoinsList from "../../_components/CoinsList";
import PopularCoinSection from "../../_components/PopularCoinSection";
import { GuidelineSection } from "@/app/_components/guideline-section";
import { StartTradeSection } from "@/app/_components/start-trade-section";
import { Footer } from "@/app/_components/footer";
import HeroSection from "./_components/HeoSection";
import MarketCategoryFaq from "./_components/MarketCategoryFaq";
import MarketCategoryAboutSection from "./_components/MarketCategoryAboutSection";
import { type Metadata } from "next";
import { Suspense } from "react";
import { safeJsonLd } from "@/lib/utils/safeJsonLd";
import {
  alternatesFor,
  BASE_URL,
  canonicalUrl,
  CONTENT_LAST_MODIFIED,
  openGraphLocale,
  robotsFor,
  twitterCard,
} from "@/lib/utils/seo";
import {
  getCategoryBySlug,
  getCategoryFaqs,
  getCategoryResult,
} from "@/lib/content/category";
import {
  BUILD_VALIDATION_SLUG,
  fetchSitemapData,
  slugsOrBuildPlaceholder,
} from "@/lib/content/sitemap-data";
import { getLinkedMarketSlugs } from "@/lib/content/markets";
import { notFound } from "next/navigation";
import BlogsSection from "../../_components/BlogsSection";

/**
 * Instant Navigations wants `params` behind <Suspense> so one App Shell can
 * be reused across every /markets/category/* link. Wrapping this page in a
 * skeleton fallback puts the <h1>, FAQ and FAQPage JSON-LD in a `hidden`
 * container (`<div hidden id="S:0">`) and leaves the skeleton as the visible
 * HTML — the no-JS crawler failure this route already had. Opt out of the
 * shared shell. `generateStaticParams` + `"use cache"` still prerender each
 * category as ordinary, visible HTML.
 */
export const instant = false;

/**
 * Prerender the shell for every known category. The page also
 * reads `searchParams` (search + pagination), so those variants still render at
 * request time — but the param shell no longer has to be built per request.
 *
 * Cache Components requires at least one result. An empty sitemap feed falls
 * back to a validation slug rather than returning [].
 */
export async function generateStaticParams() {
  // Union of both feeds — see the coin route for why neither is complete on
  // its own now that an unlisted slug is a hard 404.
  const [{ categories }, { categories: linkedCategories }] = await Promise.all([
    fetchSitemapData(),
    getLinkedMarketSlugs(),
  ]);

  const slugs = slugsOrBuildPlaceholder([
    ...new Set(
      [...categories.map((cat) => cat.slug), ...linkedCategories].map((slug) =>
        slug.toLowerCase()
      )
    ),
  ]);

  return slugs.map((category) => ({ category }));
}

interface MarketCategoryPageProps {
  searchParams: Promise<{
    q?: string;
    page?: string;
    [key: string]: string | string[] | undefined;
  }>;
  params: Promise<{ category: string }>;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category } = await params;
  if (category === BUILD_VALIDATION_SLUG) notFound();
  const dict = await getDictionary();
  const t = dict.marketsMetadata as Record<string, string> | undefined;

  const result = await getCategoryResult(category);
  // A slug the content API does not know is a 404, so metadata must not
  // describe a page that will never render. An unreachable API still falls
  // through to empty metadata rather than a title built from the raw slug.
  if (result.status === "missing") notFound();
  const categoryInfo = result.status === "ok" ? result.category : null;
  if (!categoryInfo) return {};

  /**
   * Per-category title and description.
   *
   * Every category used to fall back to the generic `marketsMetadata` copy, so
   * /markets/category/ai and /markets/category/defi shipped byte-identical
   * titles and descriptions — a duplicate-content signal across the whole
   * category surface. The generic copy is now only the last resort.
   */
  const categoryName = categoryInfo?.name_fa ?? categoryInfo?.name_fa;

  const title =
    categoryInfo?.seo_title ??
    (categoryName ? `${categoryName} | ${t?.title}` : t?.title);
  const description =
    categoryInfo?.seo_description ??
    categoryInfo?.short_description ??
    t?.description;

  const image = categoryInfo?.cover_file_url || categoryInfo?.icon_file_url;

  return {
    title,
    description,
    robots: robotsFor(),
    alternates: alternatesFor(`/markets/category/${category}`),
    openGraph: {
      type: "website",
      url: canonicalUrl(`/markets/category/${category}`),
      title,
      description,
      ...openGraphLocale(),
      ...(image && { images: [{ url: image }] }),
    },
    twitter: twitterCard(title, description),
  };
}

/**
 * Structured data for the category page.
 *
 * This route shipped none at all. The shape mirrors the coin page's graph so
 * the Organization / WebSite nodes stay a single entity across the site.
 */
async function buildJsonLd(category: string) {
  const dict = await getDictionary();
  const t = dict.marketsCategoryHeroSection as {
    breadcrumb: { item1: string; item2: string; item3: string };
    title: string;
    description: string;
  };

  const slug = category.toLowerCase();

  const pageUrl = `${BASE_URL}/markets/category/${slug}`;
  const homeUrl = `${BASE_URL}/`;
  const marketsUrl = `${BASE_URL}/markets`;

  const organizationId = `${BASE_URL}/#organization`;
  const websiteId = `${BASE_URL}/#website`;
  const webpageId = `${pageUrl}/#webpage`;
  const breadcrumbId = `${pageUrl}/#breadcrumb`;
  const faqId = `${pageUrl}/#faq`;

  const inLanguage = "fa-IR";

  const [categoryInfo, faqs] = await Promise.all([
    getCategoryBySlug(category),
    getCategoryFaqs(category),
  ]);

  const categoryName = categoryInfo?.name_fa ?? slug;
  const name =
    categoryInfo?.seo_title ?? interpolate(t?.title, { categoryName });
  const description =
    categoryInfo?.seo_description ??
    categoryInfo?.short_description ??
    interpolate(t?.description, { categoryName });

  const faqSchema =
    faqs.length > 0
      ? {
          "@type": "FAQPage",
          "@id": faqId,
          url: pageUrl,
          inLanguage,
          mainEntity: faqs
            .filter((item) => item.question && item.answer)
            .map((item) => ({
              "@type": "Question",
              name: item.question,
              acceptedAnswer: { "@type": "Answer", text: item.answer },
            })),
        }
      : null;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": webpageId,
        url: pageUrl,
        name,
        description,
        isPartOf: { "@id": websiteId },
        publisher: { "@id": organizationId },
        breadcrumb: { "@id": breadcrumbId },
        dateModified: CONTENT_LAST_MODIFIED,
        inLanguage,
      },
      {
        "@type": "BreadcrumbList",
        "@id": breadcrumbId,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: t?.breadcrumb?.item1,
            item: homeUrl,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: t?.breadcrumb?.item2,
            item: marketsUrl,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: categoryName,
          },
        ],
      },
      ...(faqSchema ? [faqSchema] : []),
    ],
  };
}

/**
 * Awaits `searchParams` *inside* the Suspense boundary.
 *
 * Under Cache Components, reading search params in the page body puts URL data
 * above every boundary and blocks the whole route from prerendering. Passing
 * the promise down keeps the read below the fallback, so the rest of the page
 * ships in the static shell and only the filtered list streams in.
 */
async function FilteredCoinsList({
  dictionary,
  activeCategory,
  searchParams,
}: {
  dictionary: Awaited<ReturnType<typeof getDictionary>>;
  activeCategory: string;
  searchParams: MarketCategoryPageProps["searchParams"];
}) {
  const { q, page } = await searchParams;

  return (
    <CoinsList
      dictionary={dictionary}
      activeCategory={activeCategory}
      page={page}
      q={q}
    />
  );
}

/**
 * Rendered inline, with no page-level <Suspense> above it.
 *
 * There used to be one, wrapping the whole body in a list skeleton for instant
 * client navigation between categories. The cost was that React emitted that
 * skeleton inline and the real body — including the <h1> — in a hidden
 * container, so with JavaScript off the page showed only the skeleton. Every
 * read below is now `"use cache"`, so the body resolves during prerender and
 * ships as ordinary HTML.
 */
const MarketCategoryPage = async ({
  params,
  searchParams,
}: MarketCategoryPageProps) => {
  const { category } = await params;
  if (category === BUILD_VALIDATION_SLUG) notFound();

  /**
   * Existence check, awaited before a single element is returned.
   *
   * `notFound()` here rather than a redirect from a client component: the
   * category read is `"use cache"` and resolves during the prerender, so an
   * unknown slug never paints a page that then navigates away. The request
   * gets the 404 body with a 404 status, which is what crawlers need to see.
   *
   * A content API that is merely down returns `unavailable` and the page goes
   * on to render its empty state.
   */
  const result = await getCategoryResult(category);
  if (result.status === "missing") notFound();

  const dict = await getDictionary();
  const jsonLd = await buildJsonLd(category);

  return (
    <div className="min-h-dvh w-screen overflow-x-hidden!">
      {/*
        A plain <script>, not next/script: structured data must be part of the
        server-rendered HTML. The JSON-LD is escaped by safeJsonLd.
      */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />
      <HeroSection dictionary={dict} category={category} />
      <FeaturesSection dictionary={dict} />
      <div className="block w-full md:hidden">
        <SimpleTrade dictionary={dict} type="mobile" />
      </div>
      <CoinCardsSection dictionary={dict} />
      {/*
        The fallback is the real, cached first page of this category — not a
        skeleton and not `null`. `FilteredCoinsList` reads `searchParams` and so
        can never be part of the static shell; rendering the unfiltered list in
        its place puts the category's coin table, and its links to each coin
        page, into the prerendered HTML.
      */}
      <Suspense
        fallback={<CoinsList dictionary={dict} activeCategory={category} />}
      >
        <FilteredCoinsList
          dictionary={dict}
          activeCategory={category}
          searchParams={searchParams}
        />
      </Suspense>
      <PopularCoinSection dictionary={dict} />
      <GuidelineSection dictionary={dict} />
      <BlogsSection dictionary={dict} />
      <MarketCategoryAboutSection category={category} dictionary={dict} />
      <MarketCategoryFaq dictionary={dict} category={category} />
      <StartTradeSection dictionary={dict} />
      <Footer dictionary={dict} />
    </div>
  );
};

export default MarketCategoryPage;
