import { AlertTriangle, CircleCheck, Network, Wallet } from "lucide-react";

const tips = [
  {
    id: "network",
    icon: Network,
    title: "شبکه را درست انتخاب کنید",
    description:
      "شبکه مبدأ و مقصد باید یکی باشد. ارسال رمزارز روی شبکه اشتباه ممکن است به از دست رفتن دارایی منجر شود.",
  },
  {
    id: "status",
    icon: CircleCheck,
    title: "وضعیت شبکه را بررسی کنید",
    description:
      "پیش از واریز یا برداشت، فعال بودن همان رمزارز و شبکه را در جدول بالا ببینید؛ روی شبکه غیرفعال تراکنشی انجام ندهید.",
  },
  {
    id: "minimum",
    icon: Wallet,
    title: "حداقل مبلغ را رعایت کنید",
    description:
      "مبلغ برداشت باید بیشتر از حداقل برداشت همان شبکه باشد و واریز هم دست‌کم به اندازه حداقل واریز انجام شود.",
  },
  {
    id: "fee",
    icon: AlertTriangle,
    title: "کارمزد از مبلغ کسر می‌شود",
    description:
      "مبلغی که در مقصد دریافت می‌شود برابر با مبلغ برداشت منهای کارمزد برداشت شبکه است.",
  },
];

const TipsSection = () => {
  return (
    <section className="w-full bg-background px-4 pb-10 md:pb-16">
      <div className="mx-auto w-full max-w-[1072px]">
        <h2 className="text-xl font-bold text-foreground">
          نکات مهم پیش از واریز و برداشت رمزارز
        </h2>
        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {tips.map(({ id, icon: Icon, title, description }) => (
            <div key={id} className="rounded-2xl bg-primary-foreground p-5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500/10 text-orange-600">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 text-sm font-bold text-foreground">
                {title}
              </h3>
              <p className="mt-2 text-xs leading-6 font-medium text-muted-foreground">
                {description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TipsSection;
