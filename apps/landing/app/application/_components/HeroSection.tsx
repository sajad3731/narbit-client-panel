"use client";

import { type Dictionary } from "@narbit/i18n";
import {
  AndroidFilledIcon,
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Button,
  CafeBazarFilledIcon,
  GooglePlayFilledIcon,
  PWAFilledIcon,
} from "@narbit/uikit";

import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { ThemedImage } from "../../_components/themed-image";
import { useEffect, useRef, useState } from "react";
import { useHeroHeaderVariant } from "@/lib/hooks/useHeroHeaderVariant";
import { useApiRouterTypeCONFIGGetStartupConfig } from "@narbit/data";

interface HeroSectionProps {
  dictionary: Dictionary;
}

interface ApplicationHeroSectionDictionaryType {
  breadcrumb: {
    item1: string;
    item2: string;
  };
  title: string;
  description: string;
  downloadListTitle: string;
  downloadList: {
    bazar: string;
    googlePlay: string;
    directLink: string;
    pwa: string;
  };
  ctaButton: string;
}

const links = [
  {
    id: "store-cafebazaar",
    title: "bazar",
    icon: <CafeBazarFilledIcon className="h-8 text-white" />,
    link: "https://cafebazaar.ir/app/ir.narbit.app",
  },
  {
    id: "store-google-play",
    title: "googlePlay",
    icon: <GooglePlayFilledIcon className="h-8 text-white" />,
    link: "#",
  },
  {
    id: "store-direct",
    title: "directLink",
    icon: <AndroidFilledIcon className="h-8 text-white" />,
    link: "#",
  },
  {
    id: "store-pwa",
    title: "pwa",
    icon: <PWAFilledIcon className="h-8 text-white" />,
    link: "https://narbit-panel-demo.sajad-mahdian.workers.dev",
  },
];

const HeroSection = ({ dictionary }: HeroSectionProps) => {
  const heroRef = useHeroHeaderVariant("white");
  const t =
    dictionary.applicationHeroSection as unknown as ApplicationHeroSectionDictionaryType;
  return (
    <div className="w-full" ref={heroRef as React.RefObject<HTMLDivElement>}>
      <HeroSectionMain t={t} />
    </div>
  );
};

export default HeroSection;

const HeroSectionMain = ({
  t,
}: {
  t: ApplicationHeroSectionDictionaryType;
}) => {
  const [visible, setVisible] = useState(false);
  const heroRef = useRef<HTMLDivElement>(null);

  const { data } = useApiRouterTypeCONFIGGetStartupConfig();

  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        // Show button when hero is completely out of view
        setVisible(!entry.isIntersecting);
      },
      {
        threshold: 0, // fires as soon as any part leaves/enters
        rootMargin: "0px", // no margin — triggers exactly at viewport edge
      }
    );

    observer.observe(hero);
    return () => observer.disconnect();
  }, [heroRef]);

  return (
    <>
      <section
        ref={heroRef}
        className="relative w-full overflow-hidden bg-linear-to-t from-[#FF5C00] to-[#732D06] pt-[82px] md:bg-linear-to-r md:pt-[106px]"
      >
        {/* ---bottom-gradient----- */}
        <div className="absolute bottom-0 left-0 z-1 hidden h-[130px] w-full bg-linear-to-t from-[#762E05] to-transparent md:block"></div>
        {/* ---content------ */}
        <div className="relative z-4 mx-auto w-full justify-between gap-x-2 px-6 md:flex md:px-4 lg:max-w-[1072px]">
          <div className="md:pt-[67px] lg:absolute">
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink asChild>
                    <Link
                      className="text-xs text-white"
                      href={`/`}
                      data-attr="landing-application-breadcrumb-link-go-to-home"
                      id="landing-application-breadcrumb-link-go-to-home"
                    >
                      {t?.breadcrumb.item1}
                    </Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator>
                  <ChevronLeft className="mx-1 h-4 w-4 text-white" />
                </BreadcrumbSeparator>
                <BreadcrumbItem>
                  <BreadcrumbPage className="text-xs text-white">
                    {t?.breadcrumb.item2}
                  </BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
            <h1 className="mt-8 text-2xl font-bold text-white md:text-3xl">
              {t?.title}
            </h1>
            <p className="mt-2 text-xs font-medium text-white md:mt-4 md:text-sm">
              {t?.description}
            </p>
            <span className="mt-4 inline-block text-xs font-bold text-white md:mt-8">
              {t.downloadListTitle}
            </span>
            <div className="mt-1 flex flex-wrap items-stretch gap-2">
              {links.map((item) => (
                <a
                  key={item.id}
                  className="relative flex h-[93px] w-[calc(50%-4px)] flex-col items-center justify-center gap-y-2 rounded-lg bg-white/10 md:w-[116px]"
                  href={
                    item.id === "store-direct" && data?.data.direct_download_url
                      ? data?.data.direct_download_url
                      : item.link
                  }
                  data-attr="landing-application-app-store-link-download-app"
                  id={`landing-application-app-store-link-download-app-${item.id}`}
                  data-ph-capture-attribute-store={item.title}
                  target="_blank"
                >
                  {item.icon}
                  <span className="text-center text-sm font-medium text-white">
                    {t.downloadList[item.title as keyof typeof t.downloadList]}
                  </span>

                  {item.id === "store-google-play" && (
                    <div className="absolute top-1 left-1 rounded-full bg-white/20 px-1 py-0.5 text-[10px] font-medium text-white">
                      به زودی
                    </div>
                  )}
                </a>
              ))}
            </div>
          </div>
          <ThemedImage
            src="/assets/images/application/desktop-app-view.webp"
            alt={"application screen"}
            width={590}
            height={525}
            className="ms-auto hidden w-[590px] -translate-x-10 md:block"
            priority
          />
        </div>
        <ThemedImage
          src="/assets/images/application/mobile-app-screen.webp"
          alt={"application screen"}
          width={300}
          height={140}
          className="w-full! md:hidden"
          priority
        />
      </section>
      {/* -----MobileFloatingCTA --- */}
      <a
        className={`fixed right-0 bottom-0 z-50 w-screen bg-background p-4 transition-all duration-300 ease-in-out md:hidden ${visible ? "translate-y-0 opacity-100" : "translate-y-full opacity-0"}`}
        href="#"
        data-attr="landing-application-mobile-cta-link-download-app"
        id="landing-application-mobile-cta-link-download-app"
      >
        <Button className="w-full bg-secondary text-primary">
          {t?.ctaButton}
        </Button>
      </a>
    </>
  );
};
