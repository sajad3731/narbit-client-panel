"use client";

import { Button } from "@narbit/uikit";
import { type Dictionary } from "@narbit/i18n";
import Link from "next/link";
import { useSignupUrl } from "@/lib/hooks/useReferralCode";
import { ChevronLeftIcon } from "lucide-react";

interface GuidelineSectionProps {
  dictionary: Dictionary;
}

export function GuidelineSection({ dictionary }: GuidelineSectionProps) {
  const signupUrl = useSignupUrl();
  const guideline = dictionary.guideline as {
    title: string;
    button: string;
    items: Record<string, { title: string; description: string }>;
  };

  const guidelineItems = [
    { number: 1, key: "item1" },
    { number: 2, key: "item2" },
    { number: 3, key: "item3" },
  ].map(({ number, key }) => ({
    number,
    ...guideline.items[key],
  }));

  return (
    <section
      className="relative w-full overflow-hidden bg-primary-foreground py-20 md:min-h-[700px] md:py-[156px]"
      id="howto"
    >
      {/* Blur circle at top */}
      <div
        className="absolute rounded-full bg-orange-600 blur-[180px]"
        style={{
          width: "400px",
          height: "400px",
          top: "-450px",
          left: "50%",
          transform: "translateX(-50%)",
        }}
      />

      <div className="relative z-10 container mx-auto max-w-[861px] px-4">
        {/* Title - RTL/LTR on mobile, centered on desktop */}
        <h2
          className={`mb-4 text-right text-xl font-bold text-foreground md:mb-10 md:text-center md:text-3xl`}
        >
          {guideline.title}
        </h2>

        {/* Items - Desktop: flex row, Mobile: flex col */}
        <div className="mb-6 flex flex-col gap-8 md:mb-10 md:flex-row md:gap-6">
          {guidelineItems.map((item) => (
            <div
              key={item.number}
              className="flex flex-1 flex-col items-start gap-2 md:flex-col md:items-center md:gap-2"
            >
              {/* Mobile: Circle and title in one row */}
              <div className="flex w-full flex-row items-center gap-2 md:w-auto md:flex-col md:gap-6">
                {/* Circle with number */}
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-orange-600 text-background md:h-20 md:w-20">
                  <span className="text-lg font-bold text-background md:text-3xl">
                    {item.number}
                  </span>
                </div>

                {/* Title */}
                <h3
                  className={`flex-1 text-right text-xs font-bold text-foreground md:flex-none md:text-center md:text-xl`}
                >
                  {item.title}
                </h3>
              </div>

              {/* Description - below circle and title on mobile, below on desktop */}
              <p
                className={`w-full text-right text-xs text-muted-foreground md:w-auto md:text-center md:text-sm`}
              >
                {item.description}
              </p>
            </div>
          ))}
        </div>

        {/* Button - full width on mobile, auto on desktop */}
        <div className="flex justify-center">
          <Link
            href={signupUrl}
            className="w-full md:w-auto"
            data-attr="landing-guideline-cta-link-go-to-signup"
            id="landing-guideline-cta-link-go-to-signup"
          >
            <Button
              size="lg"
              variant="outline"
              className="w-full bg-transparent"
            >
              {guideline.button}
              <ChevronLeftIcon className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
