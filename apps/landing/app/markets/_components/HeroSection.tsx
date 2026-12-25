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
import React from "react";

import { ChevronLeft } from "lucide-react";
import HeroComponent from "./HeroComponent";

interface HeroSectionProps {
  dictionary: Dictionary;
}

function HeroSection({ dictionary }: HeroSectionProps) {
  const t = dictionary.marketsHeroSection as {
    breadcrumb: {
      item1: string;
      item2: string;
    };
    title: string;
    description: string;
  };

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
                    data-attr="landing-markets-breadcrumb-link-go-to-home"
                    id="landing-markets-breadcrumb-link-go-to-home"
                  >
                    {t?.breadcrumb?.item1}
                  </Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator>
                <ChevronLeft className="mx-1 h-4 w-4" />
              </BreadcrumbSeparator>
              <BreadcrumbItem>
                <BreadcrumbPage className="text-xs">
                  {t?.breadcrumb?.item2}
                </BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        }
        description={t?.description}
        title={t.title}
      />
    </div>
  );
}

export default HeroSection;
