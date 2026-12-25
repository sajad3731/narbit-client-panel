import { type Dictionary } from "@narbit/i18n";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@narbit/uikit";
import Link from "next/link";

import { ChevronLeft } from "lucide-react";
import { interpolate } from "@/i18n";
import HeroComponent from "../../../_components/HeroComponent";
import { getCategoryBySlug } from "@/lib/content/category";

interface HeroSectionProps {
  dictionary: Dictionary;
  category: string;
}

/**
 * Owns the category page's <h1>, description and breadcrumb.
 *
 * This was a client component driven by `useContentGetCategoryBySlug`, which is
 * why /markets/category/* prerendered with no <h1> at all and no mention of the
 * category anywhere in its HTML. The fetch is cached, so it prerenders.
 */
async function HeroSection({ dictionary, category }: HeroSectionProps) {
  const t = dictionary.marketsCategoryHeroSection as {
    breadcrumb: {
      item1: string;
      item2: string;
      item3: string;
    };
    title: string;
    description: string;
  };

  const data = await getCategoryBySlug(category);
  const categoryName = data?.name_fa ?? category;

  const separator = <ChevronLeft className="mx-1 h-4 w-4" />;

  return (
    <div className="w-full">
      <HeroComponent
        dictionary={dictionary}
        breadcrumb={
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <Link
                    className="text-xs"
                    href={`/`}
                    data-attr="landing-market-category-breadcrumb-link-go-to-home"
                    id="landing-market-category-breadcrumb-link-go-to-home"
                  >
                    {t?.breadcrumb?.item1}
                  </Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator>{separator}</BreadcrumbSeparator>
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <Link
                    className="text-xs"
                    href="/markets"
                    data-attr="landing-market-category-breadcrumb-link-go-to-markets"
                    id="landing-market-category-breadcrumb-link-go-to-markets"
                  >
                    {t?.breadcrumb?.item2}
                  </Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator>{separator}</BreadcrumbSeparator>
              <BreadcrumbItem>
                <BreadcrumbPage className="text-xs">
                  {interpolate(t?.breadcrumb?.item3, { categoryName })}
                </BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        }
        description={
          data?.short_description ??
          interpolate(t?.description, { categoryName })
        }
        title={data?.name_fa ?? interpolate(t?.title, { categoryName })}
      />
    </div>
  );
}

export default HeroSection;
