import { Badge } from "@narbit/uikit";
import { Landmark, Zap } from "lucide-react";

const methods = [
  {
    id: "saderat",
    icon: Zap,
    iconClassName: "bg-green-500/10 text-green-600",
    badge: { label: "آنی", variant: "success" as const },
    title: "حساب بانک صادرات",
    description:
      "انتقال درون‌بانکی است و منتظر سیکل نمی‌ماند؛ مبلغ بلافاصله پس از تأیید درخواست واریز می‌شود.",
  },
  {
    id: "paya",
    icon: Landmark,
    iconClassName: "bg-orange-500/10 text-orange-600",
    badge: { label: "پایا", variant: "warning" as const },
    title: "سایر بانک‌ها",
    description:
      "مبلغ از طریق پایا در اولین سیکل بعدی ارسال می‌شود و معمولاً ۳۰ تا ۴۵ دقیقه بعد از شروع سیکل در حساب دیده می‌شود.",
  },
];

const MethodsSection = () => {
  return (
    <section
      className="w-full bg-background px-4 pb-10 md:pb-16"
      aria-labelledby="withdrawal-methods-heading"
    >
      <h2 id="withdrawal-methods-heading" className="sr-only">
        زمان واریز برداشت بر اساس بانک مقصد
      </h2>
      <div className="mx-auto grid w-full max-w-[1072px] gap-3 md:grid-cols-2 md:gap-4">
        {methods.map(
          ({ id, icon: Icon, iconClassName, badge, title, description }) => (
            <div
              key={id}
              className="flex gap-4 rounded-2xl bg-primary-foreground p-5 md:p-6"
            >
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${iconClassName}`}
              >
                <Icon className="h-6 w-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-foreground">
                    {title}
                  </h3>
                  <Badge variant={badge.variant}>{badge.label}</Badge>
                </div>
                <p className="mt-2 text-sm leading-7 font-medium text-muted-foreground">
                  {description}
                </p>
              </div>
            </div>
          )
        )}
      </div>
    </section>
  );
};

export default MethodsSection;
