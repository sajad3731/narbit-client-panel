"use client";

import { Button } from "@narbit/uikit";
import { type Dictionary } from "@narbit/i18n";
import { ChevronLeft } from "lucide-react";
import { ThemedImage } from "./themed-image";
import { useHeroHeaderVariant } from "@/lib/hooks/useHeroHeaderVariant";
import Link from "next/link";
import { useSignupUrl } from "@/lib/hooks/useReferralCode";

interface HeroSectionProps {
  dictionary: Dictionary;
}

export function HeroSection({ dictionary }: HeroSectionProps) {
  const heroRef = useHeroHeaderVariant("white");
  const signupUrl = useSignupUrl();
  const hero = dictionary.hero as {
    title: string;
    description: string;
    cta: string;
  };

  return (
    <section
      ref={heroRef}
      className="relative w-full overflow-hidden bg-linear-to-t from-[#FF5C00] to-[#732D06] pt-[82px] md:bg-linear-to-r md:pt-[238px]"
    >
      {/* ---bottom-gradient----- */}
      <div className="absolute bottom-0 left-0 z-11 hidden h-[130px] w-full bg-linear-to-t from-[#762E05] to-transparent md:block"></div>
      {/* ---content------ */}
      <div className="relative z-10 mx-auto w-full px-6 md:px-4 lg:max-w-[1072px] lg:pb-[200px]">
        <div className={`max-w-4xl pt-2 pb-0 text-right md:pb-0 lg:pt-0`}>
          <h1 className="mb-2 text-2xl font-bold text-white md:mb-6 md:text-3xl">
            {hero?.title}
          </h1>
          <p className="mb-4 max-w-2xl text-xs text-white md:mb-8 md:text-sm">
            {hero?.description}
          </p>
          <Link
            href={signupUrl}
            data-attr="landing-home-hero-cta-link-go-to-signup"
            id="landing-home-hero-cta-link-go-to-signup"
          >
            <Button
              size="lg"
              className="h-9! bg-white px-3 text-black hover:bg-muted-foreground md:h-14! md:px-8 md:text-lg"
              aria-label={hero?.cta || "Get started"}
            >
              {hero?.cta}
              <ChevronLeft className="h-4 w-4" />
            </Button>
          </Link>
        </div>
        <ThemedImage
          src="/assets/images/home/hero/home-hero-app-views-2-new.webp"
          alt="hero-app-view"
          width={1200}
          height={1000}
          className="absolute bottom-0 left-[-150px] hidden md:block md:w-[1200px]!"
          priority
        />
      </div>
      {/* <ThemedImage
        src="/assets/images/home/hero/home-hero-app-views.webp"
        alt="hero-app-view"
        width={600}
        height={900}
        className="hidden md:block absolute left-0 bottom-0 md:w-[90%]! xl:w-[85%]! 2xl:w-[75%]! max-w-[1310px]"
      /> */}
      <ThemedImage
        src="/assets/images/home/hero/home-app-view-mobile.webp"
        alt="hero-app-view"
        width={300}
        height={700}
        className="block w-full! md:hidden"
        priority
      />
    </section>
  );
}
