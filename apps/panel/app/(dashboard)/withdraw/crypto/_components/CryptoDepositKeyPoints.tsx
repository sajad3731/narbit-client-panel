import { BadgeInfo, Info } from "lucide-react";

const keyPoints = [
  "لطفاً اطمینان حاصل کنید شبکه مبدا و مقصد یکسان باشند.",
  "در صورت واریز به آدرس نادرست، دارایی شما قابل بازیابی نخواهد بود.",
  "در صورت واریز مستقیم به صرافی‌های خارجی، امکان مسدود شدن حساب شما در آن صرافی‌ها وجود دارد.",
  "مدت زمان واریز بسته به شلوغی شبکه دارد و حداکثر تا 3 ساعت انجام میشود.",
];

const CryptoDepositKeyPoints = () => {
  return (
    <div className="hidden w-full rounded-2xl bg-accent/50 p-6 lg:block">
      <div className="flex items-center gap-x-2">
        <BadgeInfo className="h-6 w-6 text-muted-foreground" />
        <div className="text-xs font-bold text-foreground">نکات مهم!</div>
      </div>

      <div className="mt-6 flex w-full flex-col gap-y-4">
        {keyPoints.map((item, index) => (
          <div key={index} className="flex w-full items-center gap-x-2">
            <Info className="h-4 w-4 shrink-0 text-muted-foreground" />
            <div className="text-xs font-normal text-muted-foreground">
              {item}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CryptoDepositKeyPoints;
