"use client";

import { useState } from "react";
import type { Dictionary } from "@narbit/i18n";
import { Button } from "@narbit/uikit";
import { ChevronDown, ChevronUp } from "lucide-react";
import { SafeMarkdown } from "../../_components/safe-markdown";

interface AboutComponentProps {
  title?: string;
  /** Markdown content (sanitized via react-markdown + rehype-sanitize). */
  htmlContent?: string;
  description?: string;
  dictionary: Dictionary;
}

export function AboutComponent({
  dictionary,
  title,
  description,
  htmlContent,
}: AboutComponentProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const aboutNarbit = dictionary.aboutNarbit as {
    showMore: string;
    showLess: string;
  };

  return (
    <section className="px-4 pt-14 pb-8">
      <div className="mx-auto max-w-4xl">
        {/* Title */}
        {title && (
          <h2 className="mb-4 text-center text-lg font-bold text-muted-foreground">
            {title}
          </h2>
        )}

        {/* Content Container */}
        <div className="relative">
          {/* Text Content with Animation */}
          <div
            className={`overflow-hidden text-center leading-relaxed text-muted-foreground transition-all duration-700 ease-in-out ${
              isExpanded ? "max-h-[5000px]" : "max-h-48"
            }`}
          >
            {description && (
              <p className="text-xs whitespace-pre-line text-muted-foreground md:text-sm md:font-medium">
                {description}
              </p>
            )}
            {htmlContent && (
              <SafeMarkdown
                content={htmlContent}
                className="text-start! [&_h2]:mb-4 [&_h2]:text-center [&_h2]:text-lg [&_h2]:font-bold [&_h3]:my-4 [&_h3]:text-lg [&_h3]:font-bold [&_li]:mb-1 [&_ol]:list-decimal [&_ol]:ps-5 [&_p]:text-xs [&_p]:leading-relaxed [&_p]:whitespace-pre-line [&_p]:text-muted-foreground md:[&_p]:text-sm md:[&_p]:font-medium [&_ul]:list-disc [&_ul]:ps-5"
              />
            )}
          </div>

          {/* Gradient Fade Overlay - Only visible when collapsed */}
          {!isExpanded && (
            <div className="pointer-events-none absolute right-0 bottom-0 left-0 h-48 bg-linear-to-t from-background via-background/90 to-transparent transition-opacity duration-700" />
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
              className="transition-transform duration-300 hover:scale-105"
              data-attr="landing-markets-about-btn-toggle-about-text"
              id="landing-markets-about-btn-toggle-about-text"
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
