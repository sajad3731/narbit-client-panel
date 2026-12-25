"use client";

import { Button } from "@narbit/uikit";
import { type Dictionary } from "@narbit/i18n";
import Link from "next/link";
import { useSignupUrl } from "@/lib/hooks/useReferralCode";
import { ChevronLeftIcon } from "lucide-react";

interface StartTradeSectionProps {
  dictionary: Dictionary;
}

export function StartTradeSection({ dictionary }: StartTradeSectionProps) {
  const startTrade = dictionary.startTrade as {
    title: string;
    primary: string;
  };
  const signupUrl = useSignupUrl();

  return (
    <section className="relative w-screen overflow-hidden bg-orange-600 py-[34px]">
      <div className="relative z-10 mx-auto flex max-w-[860px] flex-col items-center justify-between gap-4 px-4 md:flex-row">
        <h2
          className={`max-w-60 text-center text-xl font-bold text-background md:max-w-full md:text-right`}
        >
          {startTrade.title}
        </h2>
        <Button
          className="w-full md:w-auto"
          variant="secondary"
          size="lg"
          asChild
        >
          <Link
            href={signupUrl}
            className="flex items-center gap-2"
            data-attr="landing-start-trade-cta-link-go-to-signup"
            id="landing-start-trade-cta-link-go-to-signup"
          >
            {startTrade.primary}
            <ChevronLeftIcon className="h-4 w-4" />
          </Link>
        </Button>
      </div>
    </section>
  );
}
