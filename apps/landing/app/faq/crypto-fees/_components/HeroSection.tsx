import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@narbit/uikit";
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  ChevronLeft,
  Network,
} from "lucide-react";
import Link from "next/link";
import { CHAIN_LABELS } from "./constants";

interface HeroSectionProps {
  breadcrumb: { item1: string; item2: string };
  activeCoinCount: number;
  updatedAt: string;
}

const HeroSection = ({
  breadcrumb,
  activeCoinCount,
  updatedAt,
}: HeroSectionProps) => {
  const updatedAtText = new Intl.DateTimeFormat("fa-IR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date(updatedAt));

  const highlights = [
    {
      id: "deposit",
      icon: ArrowDownToLine,
      iconClassName: "bg-green-500/10 text-green-600",
      title: "واریز رمزارز",
      value: "بدون کارمزد ناربیت",
    },
    {
      id: "withdraw",
      icon: ArrowUpFromLine,
      iconClassName: "bg-orange-500/10 text-orange-600",
      title: "برداشت رمزارز",
      value: "کارمزد ثابت هر شبکه",
    },
    {
      id: "networks",
      icon: Network,
      iconClassName: "bg-blue-500/10 text-blue-600",
      title: "شبکه‌های پشتیبانی‌شده",
      value: Object.values(CHAIN_LABELS)
        .map((c) => c.standard)
        .join("، "),
    },
  ];

  return (
    <section className="relative w-full overflow-hidden bg-background px-4 pt-[102px] pb-10 md:pt-[140px] md:pb-16">
      <div className="pointer-events-none absolute top-0 left-1/2 h-[420px] w-[900px] -translate-x-1/2 rounded-full bg-orange-500/10 blur-[120px]" />
      <div className="relative mx-auto grid w-full max-w-[1072px] items-center gap-8 md:grid-cols-[1fr_380px] md:gap-12">
        <div>
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <Link
                    className="text-xs text-muted-foreground"
                    href={`/`}
                    data-attr="landing-crypto-fees-breadcrumb-link-go-to-home"
                    id="landing-crypto-fees-breadcrumb-link-go-to-home"
                  >
                    {breadcrumb.item1}
                  </Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator>
                <ChevronLeft className="mx-1 h-4 w-4" />
              </BreadcrumbSeparator>
              <BreadcrumbItem>
                <BreadcrumbPage className="text-xs text-foreground">
                  {breadcrumb.item2}
                </BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>

          <span className="mt-8 inline-flex items-center rounded-full bg-orange-500/10 px-3 py-1 text-xs font-bold text-orange-600">
            واریز و برداشت رمزارز
          </span>
          <h1 className="mt-3 text-2xl leading-tight font-bold text-foreground md:text-4xl">
            کارمزد، حداقل و حداکثر واریز و برداشت رمزارز
          </h1>
          <p className="mt-4 max-w-[540px] text-sm leading-7 font-medium text-muted-foreground md:text-base md:leading-8">
            کارمزد برداشت، حداقل مبلغ واریز و برداشت و تعداد تأییدیه هر شبکه را
            برای{" "}
            {activeCoinCount > 0
              ? `${activeCoinCount} رمزارز فعال`
              : "رمزارزهای"}{" "}
            ناربیت ببینید. سقف واریز و برداشت هر سطح احراز هویت شما در همین صفحه
            آمده است.
          </p>
          <p className="mt-4 text-xs font-medium text-muted-foreground">
            آخرین به‌روزرسانی: {updatedAtText}
          </p>
        </div>

        <ul className="flex flex-col gap-3 rounded-2xl border bg-card p-4 shadow-sm md:p-5">
          {highlights.map(({ id, icon: Icon, iconClassName, title, value }) => (
            <li key={id} className="flex items-center gap-3">
              <span
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${iconClassName}`}
              >
                <Icon className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs font-medium text-muted-foreground">
                  {title}
                </p>
                <p className="mt-0.5 text-sm font-bold text-foreground">
                  {value}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default HeroSection;
