"use client";

import { type Dictionary } from "@narbit/i18n";
import Link from "next/link";
import { ThemedImage } from "./themed-image";
import {
  Mail,
  MapPin,
  MonitorCheck,
  PhoneCall,
  Smartphone,
} from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  AndroidFilledIcon,
  CafeBazarFilledIcon,
  cn,
  GooglePlayFilledIcon,
  InstagramCustomIcon,
  LinkedinCustomIcon,
  PWAFilledIcon,
} from "@narbit/uikit";
import { useIsMobile } from "@/lib/hooks/useIsMobile";
import { Fragment } from "react";
import {
  useApiRouterTypeCONFIGGetStartupConfig,
  useContentGetSiteContent,
} from "@narbit/data";

interface FooterProps {
  dictionary: Dictionary;
}

const mainInfo = [
  {
    id: 2,
    value: "support@example.com",
    icon: <Mail className="h-5! w-5! text-muted-foreground" />,
    link: "mailto:support@example.com",
  },
  {
    id: 3,
    value: "تهران، خیابان نمونه، پلاک ۱ (نشانی ساختگی)",
    icon: <MapPin className="h-5! w-5! text-muted-foreground" />,
  },
  {
    id: 4,
    value: "7 روز هفته به صورت 24 ساعته در دسترس هستیم.",
    icon: <MonitorCheck className="h-5! w-5! text-muted-foreground" />,
  },
];

const socials = [
  // {
  //   id: 1,
  //   icon: <XCompanyCustomIcon className="w-5! h-5! text-muted-foreground" />,
  //   link: "",
  // },
  {
    id: 2,
    icon: <InstagramCustomIcon className="h-5! w-5! text-muted-foreground" />,
    link: "https://www.instagram.com/",
  },
  // {
  //   id: 3,
  //   icon: <TelegramCustomIcon className="w-5! h-5! text-muted-foreground" />,
  //   link: "",
  // },
  {
    id: 4,
    icon: <LinkedinCustomIcon className="h-5! w-5! text-muted-foreground" />,
    link: "https://www.linkedin.com/company/narbit-exchange",
  },
];

const markets = [
  {
    code: "BTC",
    name: "بیت‌کوین",
  },
  {
    code: "USDT",
    name: "تتر",
  },
  {
    code: "ETH",
    name: "اتریوم",
  },
  {
    code: "TRX",
    name: "ترون",
  },
  {
    code: "SOL",
    name: "سولانا",
  },
];

const navList = [
  {
    id: "nav-about",
    title: "درباره ما",
    link: "/about",
  },
  {
    id: "nav-contact",
    title: "تماس با ما",
    link: "/contact",
  },
  {
    id: "nav-withdrawal-times",
    title: "زمان واریز برداشت",
    link: "/faq/withdrawal-times",
  },
  {
    id: "nav-crypto-fees",
    title: "کارمزد واریز و برداشت رمزارز",
    link: "/faq/crypto-fees",
  },
  {
    id: "nav-faq",
    title: "سوالات متداول",
    link: "#",
  },
  {
    id: "nav-kyc",
    title: "احراز هویت",
    link: "#",
  },
  {
    id: "nav-fees",
    title: "کارمزد معاملات",
    link: "#",
  },
];

const academyList = [
  {
    id: "academy-guide",
    title: "مبانی سرمایه‌ گذاری",
    link: "https://narbit-landing-demo.sajad-mahdian.workers.dev/blog/investment-basics",
  },
  {
    id: "academy-investing",
    title: "مبانی ارز دیجیتال",
    link: "https://narbit-landing-demo.sajad-mahdian.workers.dev/blog/crypto-basics",
  },
  {
    id: "academy-strategy",
    title: "استراتژی معاملاتی",
    link: "https://narbit-landing-demo.sajad-mahdian.workers.dev/blog/trading-strategies",
  },
  {
    id: "academy-analysis",
    title: "آموزش تحلیل بازار",
    link: "https://narbit-landing-demo.sajad-mahdian.workers.dev/blog/market-analysis",
  },
  {
    id: "academy-blog",
    title: "بلاگ صرافی ارز دیجیتال",
    link: "https://narbit-landing-demo.sajad-mahdian.workers.dev/blog/",
  },
];

const links = [
  {
    id: "store-cafebazaar",
    title: "کافه بازار",
    icon: <CafeBazarFilledIcon className="h-5! text-foreground" />,
    link: "https://cafebazaar.ir/app/ir.narbit.app",
  },
  {
    id: "store-google-play",
    title: "Google Play",
    icon: <GooglePlayFilledIcon className="h-5! text-foreground" />,
    link: "#",
    disabled: true,
  },
  {
    id: "store-direct",
    title: "لینک مستقیم",
    icon: <AndroidFilledIcon className="h-5! text-foreground" />,
    link: "#",
  },
  {
    id: "store-pwa",
    title: "وب اپلیکیشن",
    icon: <PWAFilledIcon className="h-5! text-foreground" />,
    link: "https://narbit-panel-demo.sajad-mahdian.workers.dev",
  },
];

type StoreLink = (typeof links)[number];

function StoreDownloadButton({
  item,
  href,
  className,
  dataAttr,
  elementId,
}: {
  item: StoreLink;
  href: string;
  className: string;
  dataAttr: string;
  elementId: string;
}) {
  const disabled = "disabled" in item && item.disabled;
  const content = (
    <>
      {item.icon}
      <div className="text-xs font-medium text-muted-foreground">
        {item.title}
      </div>
      {disabled && (
        <div className="absolute top-1 left-1 rounded-full bg-foreground/10 px-1 py-0.5 text-[10px] font-medium text-foreground">
          به زودی
        </div>
      )}
    </>
  );

  if (disabled) {
    return (
      <span
        className={cn(className, "relative cursor-not-allowed opacity-60")}
        aria-disabled="true"
        data-attr={dataAttr}
        id={elementId}
        data-ph-capture-attribute-store={item.id}
      >
        {content}
      </span>
    );
  }

  return (
    <a
      href={href}
      className={cn(className, "relative")}
      data-attr={dataAttr}
      id={elementId}
      data-ph-capture-attribute-store={item.id}
      target="_blank"
    >
      {content}
    </a>
  );
}

export const Footer = ({ dictionary }: FooterProps) => {
  const isMobile = useIsMobile();
  const { data: phoneContent } = useContentGetSiteContent("phonenumber");

  const { data: startupConfig } = useApiRouterTypeCONFIGGetStartupConfig();

  return (
    <footer className="w-full bg-background px-4 py-20 lg:py-[95px]">
      {isMobile ? (
        <div className="w-full lg:hidden">
          <MobileFooter
            dictionary={dictionary}
            phone={
              phoneContent?.data.body_html.replace(/<[^>]+>/g, "").trim() ?? ""
            }
            directDownloadUrl={
              startupConfig?.data.direct_download_url ?? undefined
            }
          />
        </div>
      ) : (
        <div className="hidden w-full lg:block">
          <DesktopFooter
            dictionary={dictionary}
            phone={
              phoneContent?.data.body_html.replace(/<[^>]+>/g, "").trim() ?? ""
            }
            directDownloadUrl={
              startupConfig?.data.direct_download_url ?? undefined
            }
          />
        </div>
      )}
    </footer>
  );
};

const DesktopFooter = ({
  dictionary,
  phone,
  directDownloadUrl,
}: {
  dictionary: Dictionary;
  phone: string;
  directDownloadUrl: string | undefined;
}) => {
  const alt = dictionary.alt as Record<string, string> | undefined;

  return (
    <div className="mx-auto w-full lg:max-w-[1072px]">
      <div className="flex w-full justify-between">
        <div>
          <div className="flex items-center gap-x-4">
            <Link
              href={"/"}
              className="flex items-center no-underline transition-opacity hover:opacity-80"
              data-attr="landing-footer-logo-link-go-to-home"
              id="landing-footer-logo-link-go-to-home"
            >
              <ThemedImage
                src="/assets/images/logo.webp"
                alt={alt?.narbitLogo || "Narbit"}
                width={40}
                height={40}
                priority
              />
            </Link>
            <div className="flex flex-col items-start">
              <div className="text-2xl font-bold text-foreground">ناربیت</div>
              <div className="mt-1 text-xs font-medium text-muted-foreground">
                 پلتفرم خرید و فروش ساده و آنی ارزهای دیجیتال
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-y-3">
            <div className="flex items-center gap-x-2">
              <PhoneCall className="h-5! w-5! text-muted-foreground" />
              <a
                href={`tel:+${phone}`}
                className="text-xs font-medium text-muted-foreground"
              >
                {phone}
              </a>
            </div>
            {mainInfo.map((item) => (
              <div key={item.id} className="flex items-center gap-x-2">
                {item.icon}
                {!!item.link ? (
                  <a
                    href={item.link}
                    className="text-xs font-medium text-muted-foreground"
                    data-attr="landing-footer-contact-link-contact-narbit"
                    id={`landing-footer-contact-link-contact-narbit-${item.id}`}
                  >
                    {item.value}
                  </a>
                ) : (
                  <div className="text-xs font-medium text-muted-foreground">
                    {item.value}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="mt-6 flex items-center gap-x-2">
            {socials.map((item) => (
              <a
                key={item.id}
                href={item.link}
                target="_blank"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-foreground"
                data-attr="landing-footer-social-link-open-social-profile"
                id={`landing-footer-social-link-open-social-profile-${item.id}`}
              >
                {item.icon}
              </a>
            ))}
          </div>
        </div>

        <div className="flex gap-x-20">
          <div className="flex flex-col items-start gap-y-4">
            <div className="text-base font-bold text-foreground">بازارها</div>
            {markets.map((item) => (
              <Link
                href={`/markets/${item.code.toLowerCase()}`}
                className="text-sm font-medium text-muted-foreground"
                key={item.code}
                data-attr="landing-footer-market-link-go-to-coin-page"
                id={`landing-footer-market-link-go-to-coin-page-${item.code.toLowerCase()}`}
                data-ph-capture-attribute-asset={item.code}
              >
                {item.name}
              </Link>
            ))}
          </div>

          <div className="flex flex-col items-start gap-y-4">
            <div className="text-base font-bold text-foreground">ناربیت</div>
            {navList.map((item) => (
              <Fragment key={item.id}>
                {item.link === "#" ? (
                  <div className="text-sm font-medium text-muted-foreground opacity-50">
                    {item.title}
                  </div>
                ) : (
                  <Link
                    href={item.link}
                    className="text-sm font-medium text-muted-foreground"
                    aria-disabled={true}
                    data-attr="landing-footer-nav-link-go-to-narbit-page"
                    id={`landing-footer-nav-link-go-to-narbit-page-${item.id}`}
                  >
                    {item.title}
                  </Link>
                )}
              </Fragment>
            ))}
          </div>

          <div className="flex flex-col items-start gap-y-4">
            <div className="text-base font-bold text-foreground">آکادمی</div>
            {academyList.map((item) => (
              <a
                href={item.link}
                className="text-sm font-medium text-muted-foreground"
                key={item.id}
                target="_blank"
                data-attr="landing-footer-academy-link-go-to-academy-page"
                id={`landing-footer-academy-link-go-to-academy-page-${item.id}`}
              >
                {item.title}
              </a>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-9 flex w-full items-center justify-between rounded-2xl bg-primary-foreground p-4">
        <div className="flex items-center gap-x-2">
          <Smartphone className="h-5! w-5! text-foreground" />
          <div className="text-sm font-bold text-foreground">
            دانلود اپلیکیشن ناربیت
          </div>
        </div>
        <div className="flex items-center gap-x-2">
          {links.map((item) => (
            <StoreDownloadButton
              key={item.id}
              item={item}
              href={
                item.id === "store-direct" && directDownloadUrl
                  ? directDownloadUrl
                  : item.link
              }
              className="flex w-40 items-center justify-center gap-x-2 rounded-lg bg-primary/10 py-4"
              dataAttr="landing-footer-app-store-link-download-app"
              elementId={`landing-footer-app-store-link-download-app-${item.id}`}
            />
          ))}
        </div>
      </div>

      <div className="mt-9 flex w-full items-center justify-between gap-x-3 opacity-50">
        <p className="max-w-[500px] text-right text-xs font-medium text-muted-foreground">
          {" "}
          معاملات ارزهای دیجیتال همراه با ریسک بالاست. لطفاً قبل از
          سرمایه‌گذاری، بررسی‌های لازم را انجام دهید. صرافی هیچ‌گونه مسئولیتی در
          قبال زیان‌های شما ندارد
        </p>
        <div className="flex items-center gap-x-2">
          <p className="text-xs font-medium text-muted-foreground">
            تمامی حقوق مادی و معنوی این سایت برای صرافی ارز دیجیتال ناربیت است ©
            1405{" "}
          </p>
          <div className="h-1.5 w-1.5 rounded-full bg-muted-foreground"></div>
          <p className="text-xs font-medium text-muted-foreground">v0.1.22</p>
        </div>
      </div>
    </div>
  );
};

const MobileFooter = ({
  dictionary,
  phone,
  directDownloadUrl,
}: {
  dictionary: Dictionary;
  phone: string;
  directDownloadUrl: string | undefined;
}) => {
  const alt = dictionary.alt as Record<string, string> | undefined;

  return (
    <div className="w-full">
      <div className="flex w-full items-center gap-x-4">
        <Link
          href={"/"}
          className="flex items-center no-underline transition-opacity hover:opacity-80"
          data-attr="landing-footer-mobile-logo-link-go-to-home"
          id="landing-footer-mobile-logo-link-go-to-home"
        >
          <ThemedImage
            src="/assets/images/logo.webp"
            alt={alt?.narbitLogo || "Narbit"}
            width={32}
            height={32}
            priority
            className="h-8 w-8"
          />
        </Link>
        <div className="flex flex-col items-start">
          <div className="text-xl font-bold text-foreground">ناربیت</div>
          <div className="mt-1 text-xs font-medium text-muted-foreground">
             پلتفرم خرید و فروش ساده و آنی ارزهای دیجیتال
          </div>
        </div>
      </div>

      <div className="mt-6 flex w-full flex-col gap-y-3">
        <div className="flex items-center gap-x-2">
          <PhoneCall className="h-5! w-5! text-muted-foreground" />
          <a
            href={`tel:+${phone}`}
            className="text-xs font-medium text-muted-foreground"
          >
            {phone}
          </a>
        </div>
        {mainInfo.map((item) => (
          <div key={item.id} className="flex items-center gap-x-2">
            {item.icon}
            {!!item.link ? (
              <a
                href={item.link}
                className="text-xs font-medium text-muted-foreground"
                data-attr="landing-footer-mobile-contact-link-contact-narbit"
                id={`landing-footer-mobile-contact-link-contact-narbit-${item.id}`}
              >
                {item.value}
              </a>
            ) : (
              <div className="text-xs font-medium text-muted-foreground">
                {item.value}
              </div>
            )}
          </div>
        ))}
      </div>

      <Accordion type="single" collapsible className="w-full">
        <div className="mt-6 flex w-full flex-col gap-y-2">
          <AccordionItem
            value={"markets"}
            className="rounded-lg border-none bg-primary-foreground px-4"
          >
            <AccordionTrigger>
              <h3 className="text-xs font-bold text-foreground">بازارها</h3>
            </AccordionTrigger>
            <AccordionContent>
              <div className="flex flex-col items-start gap-y-4">
                {markets.map((item) => (
                  <Link
                    href={`/markets/${item.code.toLowerCase()}`}
                    className="text-sm font-medium text-muted-foreground"
                    key={item.code}
                    data-attr="landing-footer-mobile-market-link-go-to-coin-page"
                    id={`landing-footer-mobile-market-link-go-to-coin-page-${item.code.toLowerCase()}`}
                    data-ph-capture-attribute-asset={item.code}
                  >
                    {item.name}
                  </Link>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem
            value={"narbit"}
            className="rounded-lg border-none bg-primary-foreground px-4"
          >
            <AccordionTrigger>
              <h3 className="text-xs font-bold text-foreground">ناربیت</h3>
            </AccordionTrigger>
            <AccordionContent>
              <div className="flex flex-col items-start gap-y-4">
                {navList.map((item) => (
                  <Link
                    href={item.link}
                    className="text-sm font-medium text-muted-foreground"
                    key={item.id}
                    data-attr="landing-footer-mobile-nav-link-go-to-narbit-page"
                    id={`landing-footer-mobile-nav-link-go-to-narbit-page-${item.id}`}
                  >
                    {item.title}
                  </Link>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem
            value={"academy"}
            className="rounded-lg border-none bg-primary-foreground px-4"
          >
            <AccordionTrigger>
              <h3 className="text-xs font-bold text-foreground">آکادمی</h3>
            </AccordionTrigger>
            <AccordionContent>
              <div className="flex flex-col items-start gap-y-4">
                {academyList.map((item) => (
                  <Link
                    href={item.link}
                    className="text-sm font-medium text-muted-foreground"
                    key={item.id}
                    data-attr="landing-footer-mobile-academy-link-go-to-academy-page"
                    id={`landing-footer-mobile-academy-link-go-to-academy-page-${item.id}`}
                  >
                    {item.title}
                  </Link>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>
        </div>
      </Accordion>

      <div className="mt-6 flex w-full flex-col items-center gap-y-4 rounded-2xl bg-primary-foreground p-4">
        <div className="flex items-center justify-center gap-x-2">
          <Smartphone className="h-5! w-5! text-foreground" />
          <div className="text-sm font-bold text-foreground">
            دانلود اپلیکیشن ناربیت
          </div>
        </div>
        <div className="flex w-full flex-wrap items-center gap-2">
          {links.map((item) => (
            <StoreDownloadButton
              key={item.id}
              item={item}
              href={
                item.id === "store-direct" && directDownloadUrl
                  ? directDownloadUrl
                  : item.link
              }
              className="flex w-[calc(50%-4px)] shrink-0 flex-col items-center justify-center gap-2 rounded-lg bg-primary/10 py-4"
              dataAttr="landing-footer-mobile-app-store-link-download-app"
              elementId={`landing-footer-mobile-app-store-link-download-app-${item.id}`}
            />
          ))}
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between">
        {socials.map((item) => (
          <a
            key={item.id}
            href={item.link}
            target="_blank"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-foreground"
            data-attr="landing-footer-mobile-social-link-open-social-profile"
            id={`landing-footer-mobile-social-link-open-social-profile-${item.id}`}
          >
            {item.icon}
          </a>
        ))}
      </div>

      <p className="mt-6 text-center text-xs font-medium text-muted-foreground opacity-50">
        {" "}
        معاملات ارزهای دیجیتال همراه با ریسک بالاست. لطفاً قبل از سرمایه‌گذاری،
        بررسی‌های لازم را انجام دهید. صرافی هیچ‌گونه مسئولیتی در قبال زیان‌های
        شما ندارد
      </p>

      <p className="mt-4 text-center text-xs font-medium text-muted-foreground opacity-50">
        {" "}
        تمامی حقوق مادی و معنوی این سایت برای صرافی ارز دیجیتال ناربیت است ©
        1405{" "}
      </p>
      <p className="mt-4 text-center text-xs font-medium text-muted-foreground opacity-50">
        {" "}
        v15.25.3
      </p>
    </div>
  );
};
