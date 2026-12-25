import { type Dictionary } from "@narbit/i18n";
import { Button } from "@narbit/uikit";
import { ChevronLeftIcon } from "lucide-react";
import { ThemedImage } from "./themed-image";
import { SignupLink } from "./signup-link";

interface WhyNarbitSectionProps {
  dictionary: Dictionary;
  title?: string;
}

// Image styling configuration for each feature
const featureImageConfig = [
  {
    containerClass:
      "pl-3 pt-3 bg-[#FF5C004D] mx-auto md:mx-0 rounded-3xl w-20 h-20 md:w-40 md:h-40 overflow-hidden",
    imageClass:
      "object-top-left object-cover hover:scale-110 transition-transform duration-300 ease-in-out",
  },
  {
    containerClass:
      "bg-[#FF5C004D] mx-auto md:mx-0 rounded-3xl w-20 h-20 md:w-40 md:h-40 overflow-hidden",
    imageClass:
      "object-top-left object-cover translate-x-4 translate-y-4 scale-110 hover:scale-125 transition-transform duration-300 ease-in-out",
  },
  {
    containerClass:
      "pl-3 pt-3 bg-[#FF5C004D] mx-auto md:mx-0 rounded-3xl w-20 h-20 md:w-40 md:h-40 overflow-hidden",
    imageClass:
      "object-top-left object-cover translate-x-4 translate-y-6 scale-200 hover:scale-225 transition-transform duration-300 ease-in-out",
  },
  {
    containerClass:
      "pl-3 pt-3 bg-[#FF5C004D] mx-auto md:mx-0 rounded-3xl w-20 h-20 md:w-40 md:h-40 overflow-hidden",
    imageClass:
      "object-top-left object-cover translate-y-10 scale-150 hover:scale-175 transition-transform duration-300 ease-in-out",
  },
];

interface FeatureItem {
  title: string;
  description: string;
  image: string;
}

const renderFeatureImage = (item: FeatureItem, index: number) => {
  const config = featureImageConfig[index] || featureImageConfig[0];
  return (
    <div className={config.containerClass}>
      <ThemedImage
        src={item.image}
        alt={item.title}
        className={config.imageClass}
        width={160}
        height={160}
        loading="lazy"
        sizes="(max-width: 768px) 80px, 160px"
      />
    </div>
  );
};

const WhyNarbitSection = ({ dictionary, title }: WhyNarbitSectionProps) => {
  const whyNarbit = dictionary.whyNarbit as {
    title: string;
    actionButton: string;
    items: Record<
      string,
      { title: string; description: string; image: string }
    >;
  };

  // Map dictionary items to array in correct order (feature1, feature2, feature3, feature4)
  const featureItems: FeatureItem[] = [
    whyNarbit?.items?.feature1,
    whyNarbit?.items?.feature2,
    whyNarbit?.items?.feature3,
    whyNarbit?.items?.feature4,
  ].filter(Boolean);

  return (
    <section className="w-full px-4 py-12 lg:py-20">
      {/* First row: Title and Action Button */}
      <div className="mx-auto w-full lg:max-w-[862px]">
        <div className="mb-6 flex w-full flex-col justify-between gap-4 md:flex-row md:items-center md:justify-between">
          <h2
            className={`min-w-min text-right text-xl font-bold text-foreground md:text-4xl`}
          >
            {title ?? whyNarbit?.title}
          </h2>
          <SignupLink
            className="hidden md:inline-block"
            data-attr="landing-why-narbit-cta-link-go-to-signup"
            id="landing-why-narbit-cta-link-go-to-signup"
          >
            <Button size="lg" variant="outline">
              {whyNarbit?.actionButton}
              <ChevronLeftIcon className="h-4 w-4" />
            </Button>
          </SignupLink>
        </div>

        {/* Second row: Features Grid (2x2) */}
        <div className="grid grid-cols-2 gap-4 md:gap-8">
          {featureItems.map((item, index) => (
            <div key={index} className="flex flex-col gap-4 md:flex-row">
              {renderFeatureImage(item, index)}
              <div className="order-2 flex flex-col justify-center md:order-1">
                <h3
                  className={`mb-3 text-center text-xs font-bold md:text-right md:text-xl`}
                >
                  {item.title}
                </h3>
                <p
                  className={`text-center text-xs font-medium text-muted-foreground md:text-right md:text-sm`}
                >
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Action Button - Mobile only (shown after features grid) */}
        <div className="mt-8 block md:hidden">
          <Button
            size="lg"
            variant="outline"
            className="w-full"
            data-attr="landing-why-narbit-mobile-cta-btn-go-to-signup"
            id="landing-why-narbit-mobile-cta-btn-go-to-signup"
          >
            {whyNarbit?.actionButton}
            <ChevronLeftIcon className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </section>
  );
};

export default WhyNarbitSection;
