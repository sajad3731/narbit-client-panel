"use client";

import { useState } from "react";
import type { Dictionary } from "@narbit/i18n";
import { Button, Skeleton } from "@narbit/uikit";
import { ChevronDown, ChevronUp } from "lucide-react";
import { useContentGetSiteContent } from "@narbit/data";
import { SafeMarkdown } from "./safe-markdown";

interface AboutNarbitCollapseProps {
  dictionary: Dictionary;
}

export function AboutNarbitCollapse({ dictionary }: AboutNarbitCollapseProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const aboutNarbit = dictionary.aboutNarbit as {
    title: string;
    content: string;
    showMore: string;
    showLess: string;
  };

  const { data, isLoading, isError } = useContentGetSiteContent(
    "home_long_description"
  );

  return (
    <section className="px-4 pt-14 pb-8">
      <div className="mx-auto max-w-4xl">
        {/* Content Container */}
        <div className="relative">
          {/* Text Content with Animation */}
          <div
            className={`overflow-hidden text-center leading-relaxed text-muted-foreground transition-all duration-700 ease-in-out ${
              isExpanded ? "max-h-[5000px]" : "max-h-48"
            }`}
          >
            {!data?.data.body_html || isLoading || isError ? (
              <Skeleton className="h-[220x] w-full lg:h-[250px] lg:w-[800px]" />
            ) : (
              <SafeMarkdown
                content={data.data.body_html}
                className="relative pb-4 text-start! [&_h2]:mb-4 [&_h2]:text-center [&_h2]:text-lg [&_h2]:font-bold [&_h2]:first:text-2xl [&_h3]:my-4 [&_h3]:text-lg [&_h3]:font-bold [&_li]:mb-1 [&_li]:text-xs [&_li]:text-muted-foreground lg:[&_li]:text-sm [&_li_p]:m-0 [&_li_p]:inline [&_ol]:mb-2 [&_ol]:list-outside [&_ol]:ps-3 [&_p]:mb-2 [&_p]:text-xs [&_p]:leading-relaxed [&_p]:whitespace-pre-line [&_p]:text-muted-foreground lg:[&_p]:text-sm lg:[&_p]:font-medium [&_ul]:mb-2 [&_ul]:list-outside [&_ul]:list-disc [&_ul]:ps-3"
              />
            )}
          </div>

          {/* Gradient Fade Overlay - Only visible when collapsed */}
          {!isExpanded && (
            <div className="pointer-events-none absolute right-0 bottom-0 left-0 h-48 bg-gradient-to-t from-background via-background/90 to-transparent transition-opacity duration-700" />
          )}

          {/* Button Container - Positioned over gradient when collapsed */}
          <div
            className={`flex justify-center transition-all duration-500 ${
              isExpanded
                ? "relative mt-8"
                : "absolute right-0 bottom-0 left-0 z-10 pb-4"
            }`}
          >
            <Button
              onClick={() => setIsExpanded(!isExpanded)}
              variant="ghost"
              size="lg"
              className="!text-xs transition-transform duration-300 hover:scale-105"
              disabled={isLoading}
              data-attr="landing-about-narbit-collapse-btn-toggle-about-text"
              id="landing-about-narbit-collapse-btn-toggle-about-text"
            >
              {isExpanded ? (
                <>
                  {aboutNarbit?.showLess}
                  <ChevronUp className="h-4 w-4 transition-transform duration-300" />
                </>
              ) : (
                <>
                  {aboutNarbit?.showMore}
                  <ChevronDown className="h-4 w-4 transition-transform duration-300" />
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
