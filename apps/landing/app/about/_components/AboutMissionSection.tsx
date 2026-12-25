import ParticleSphere from "./ParticleSphere";

const AboutMissionSection = () => {
  return (
    <section className="relative mt-10 flex h-[460px] w-full flex-col items-center justify-center overflow-hidden bg-background lg:mt-0 lg:h-[700px]">
      <ParticleSphere />
      <div className="relative z-10 mx-auto flex w-full flex-col items-center justify-center px-4 lg:max-w-[1072px]">
        <h2 className="text-base font-bold text-muted-foreground lg:text-xl">
          مأموریت
        </h2>
        <p className="mt-2 max-w-[300px] text-center text-base font-bold text-foreground lg:mt-6 lg:max-w-[545px] lg:text-2xl">
          توانمندسازی مالی همه از طریق پلتفرمی امن، شفاف و نوآور برای مدیریت و
          رشد دارایی‌ها
        </p>
        <p className="mt-2 max-w-[300px] text-center text-xs font-medium text-muted-foreground lg:mt-6 lg:max-w-[450px] lg:text-sm">
          ماموریت ما ارائه ابزارهایی است که به کاربران کمک کند دارایی‌های
          دیجیتال خود را با اطمینان مدیریت و رشد دهند. این تعهد با تمرکز بر
          امنیت، شفافیت، طراحی ساده، قابلیت‌های نوآورانه و پشتیبانی قابل‌اعتماد
          محقق می‌شود.
        </p>
      </div>
    </section>
  );
};

export default AboutMissionSection;
