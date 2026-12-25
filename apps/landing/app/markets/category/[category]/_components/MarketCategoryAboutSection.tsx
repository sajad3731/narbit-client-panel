import { type Dictionary } from "@narbit/i18n";
import React from "react";
import { AboutComponent } from "../../../_components/AboutComponent";
import { getCategoryBySlug } from "@/lib/content/category";

interface MarketCategoryAboutSectionProps {
  dictionary: Dictionary;
  category: string;
}

/**
 * The category's long description — its only substantial unique text. Was
 * client-fetched, so it never appeared in the prerendered HTML.
 */
const MarketCategoryAboutSection = async ({
  dictionary,
  category,
}: MarketCategoryAboutSectionProps) => {
  const data = await getCategoryBySlug(category);
  const htmlContent = data?.long_description_html ?? undefined;

  if (!htmlContent) return null;

  return (
    <div className="w-full">
      <AboutComponent dictionary={dictionary} htmlContent={htmlContent} />
    </div>
  );
};

export default MarketCategoryAboutSection;
