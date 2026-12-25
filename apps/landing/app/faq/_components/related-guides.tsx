import { ArrowLeft, Clock3, ReceiptText } from "lucide-react";
import Link from "next/link";

const guides = [
  {
    path: "/faq/crypto-fees",
    icon: ReceiptText,
    title: "کارمزد و حداقل واریز و برداشت رمزارز",
    description: "کارمزد برداشت، حداقل مبلغ و وضعیت هر شبکه برای همه رمزارزها",
  },
  {
    path: "/faq/withdrawal-times",
    icon: Clock3,
    title: "زمان واریز برداشت تومانی",
    description: "ساعت‌های سیکل پایا و زمان تقریبی نشستن پول در حساب",
  },
];

interface RelatedGuidesProps {
  /** Path of the page this sits on; it is left out of the list. */
  current: string;
}

/**
 * Contextual links between the /faq guides. The footer already links them,
 * but in-content links are what tell crawlers (and readers) the pages belong
 * together.
 */
export function RelatedGuides({ current }: RelatedGuidesProps) {
  const items = guides.filter((guide) => guide.path !== current);
  if (items.length === 0) return null;
  const Arrow = ArrowLeft;

  return (
    <section className="w-full bg-background px-4 pb-10 md:pb-16">
      <div className="mx-auto w-full max-w-[1072px]">
        <h2 className="text-base font-bold text-foreground">راهنماهای مرتبط</h2>
        <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
          {items.map(({ path, icon: Icon, title, description }) => (
            <Link
              key={path}
              href={path}
              className="group flex items-center gap-3 rounded-2xl border bg-card p-4 transition-colors hover:border-foreground/20 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              data-attr="landing-faq-related-guides-link-go-to-guide"
              id={`landing-faq-related-guides-link-go-to-guide${path.replace(/\//g, "-")}`}
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-500/10 text-orange-600">
                <Icon className="h-5 w-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-bold text-foreground">
                  {title}
                </span>
                <span className="mt-1 block text-xs leading-5 font-medium text-muted-foreground">
                  {description}
                </span>
              </span>
              <Arrow
                aria-hidden
                className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:-translate-x-0.5 ltr:group-hover:translate-x-0.5"
              />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
