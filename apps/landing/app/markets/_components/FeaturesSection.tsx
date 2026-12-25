import { type Dictionary } from "@narbit/i18n";

interface FeaturesSectionProps {
  dictionary: Dictionary;
}

import { Zap, ShieldCheck, SquareUser, ArrowLeftRight } from "lucide-react";

const featureIcons = {
  fast: ShieldCheck,
  secure: SquareUser,
  scalable: Zap,
  support: ArrowLeftRight,
};

const FeaturesSection = ({ dictionary }: FeaturesSectionProps) => {
  const features = dictionary.shortFeatures as {
    items: Record<string, { title: string }>;
  };

  return (
    <section className="w-full bg-primary-foreground px-4 py-10 md:bg-background">
      <div className="mx-auto max-w-[880px]">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
          {Object.entries(features?.items || {}).map(([key, feature]) => {
            const Icon = featureIcons[key as keyof typeof featureIcons] || Zap;

            return (
              <div
                key={key}
                className="flex flex-col items-center justify-center gap-2 py-4 md:flex-row md:items-center md:gap-6"
              >
                {/* Icon */}
                <Icon className="m-1 h-5 w-5 text-orange-600 md:h-10 md:w-10" />

                {/* Title */}
                <span
                  className={`text-center text-xs font-medium whitespace-nowrap text-muted-foreground md:text-right md:text-sm`}
                >
                  {feature.title}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
