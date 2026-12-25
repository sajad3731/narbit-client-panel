import { type Dictionary } from "@narbit/i18n";
import {
  AndroidFilledIcon,
  CafeBazarFilledIcon,
  GooglePlayFilledIcon,
  PWAFilledIcon,
} from "@narbit/uikit";

import { ThemedImage } from "./themed-image";
import {
  apiRouterTypeCONFIGGetStartupConfig,
  type GetStartupConfigOutputDTOV1,
} from "@narbit/data";
import { cacheLife } from "next/cache";

interface HomeAppSectionProps {
  dictionary: Dictionary;
}

/**
 * Startup config, read here only for the direct-download URL.
 *
 * Cached rather than streamed. The landing app runs `cacheComponents`, under
 * which an uncached fetch in a Server Component has to sit inside a Suspense
 * boundary or the route cannot be prerendered at all — this one is awaited
 * straight from `HomePage`, which failed the build on `/en` and `/fa`.
 *
 * The payload is global and unauthenticated (no cookies, no headers), so
 * caching it keeps the home page fully static instead of punching a streaming
 * hole into the marketing page's LCP for one `href`. `no-store` is gone
 * because it is what made the call uncacheable in the first place; an app
 * download URL does not need per-request freshness.
 */
export async function getStartUpConfig(): Promise<GetStartupConfigOutputDTOV1> {
  "use cache";
  cacheLife("hours");

  const res = await apiRouterTypeCONFIGGetStartupConfig();

  return res.data;
}

const links = [
  {
    title: "bazar",
    icon: <CafeBazarFilledIcon className="h-8 text-foreground!" />,
    link: "https://cafebazaar.ir/app/ir.narbit.app",
  },
  {
    title: "googlePlay",
    icon: <GooglePlayFilledIcon className="h-8 text-foreground" />,
    link: "#",
  },
  {
    title: "directLink",
    icon: <AndroidFilledIcon className="h-8 text-foreground" />,
    link: "#",
  },
  {
    title: "pwa",
    icon: <PWAFilledIcon className="h-8 text-foreground!" />,
    link: "https://narbit-panel-demo.sajad-mahdian.workers.dev",
  },
];

const HomeAppSection = async ({ dictionary }: HomeAppSectionProps) => {
  const t = dictionary.heroAppSection as {
    title: string;
    description: string;
    downloadListTitle: string;
    downloadList: {
      bazar: string;
      googlePlay: string;
      directLink: string;
      pwa: string;
    };
  };

  const startUpConfig = await getStartUpConfig();

  return (
    <section className="flex w-full flex-col items-center gap-8 bg-background px-4 py-12 md:flex-row md:justify-center md:py-[140px]">
      <ThemedImage
        src="/assets/images/home/app/home-app-image.webp"
        width={420}
        height={420}
        alt="app-image"
        className="aspect-square w-full md:h-[420px] md:w-[420px]"
      />
      <div className="flex flex-col items-start">
        <h2 className="text-right text-2xl font-bold text-foreground md:text-3xl">
          {t?.title}
        </h2>
        <p className="mt-2 text-right text-xs font-medium text-muted-foreground md:mt-4">
          {t?.description}
        </p>
        <span className="mt-4 text-xs font-bold text-foreground md:mt-8">
          {t?.downloadListTitle}
        </span>
        <div className="mt-1 flex w-full flex-wrap items-stretch gap-2 md:w-auto">
          {links.map((item) => (
            <a
              key={item.title}
              className="relative flex h-[93px] w-[calc(50%-4px)] flex-col items-center justify-center gap-y-2 rounded-lg bg-muted md:w-[140px]"
              href={
                item.title === "directLink" && startUpConfig.direct_download_url
                  ? startUpConfig.direct_download_url
                  : item.link
              }
              data-attr="landing-home-app-store-link-download-app"
              id={`landing-home-app-store-link-download-app-${item.title}`}
              data-ph-capture-attribute-store={item.title}
              target="_blank"
            >
              {item.icon}
              <span className="text-center text-sm font-medium text-foreground">
                {t.downloadList[item.title as keyof typeof t.downloadList]}
              </span>

              {item.title === "googlePlay" && (
                <div className="absolute top-1 left-1 rounded-full bg-foreground/10 px-1 py-0.5 text-[10px] font-medium text-foreground">
                  به زودی
                </div>
              )}
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HomeAppSection;
