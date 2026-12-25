import BackgroundMapImage from "./BackgroundMap";

const AboutViewSection = () => {
  return (
    <section className="relative mt-20 flex h-[460px] w-full flex-col items-center justify-center overflow-hidden bg-background lg:mt-4 lg:h-[700px]">
      <div className="group/map absolute mx-auto flex w-full flex-col items-center">
        <BackgroundMapImage />
      </div>

      <div className="pointer-events-none relative z-10 mx-auto flex w-full flex-col items-center justify-center px-4 lg:max-w-[1072px]">
        <h2 className="text-base font-bold text-muted-foreground lg:text-xl">
          چشم‌انداز
        </h2>
        <p className="mt-2 text-center text-base font-bold text-foreground lg:mt-6 lg:text-3xl">
          دسترسی همگانی به فرصت‌های مالی نوآورانه
        </p>
        <p className="mt-2 max-w-[685px] text-center text-xs font-medium text-muted-foreground lg:mt-6 lg:text-sm">
          ما به آینده‌ای باور داریم که در آن هر فرد، بدون پیچیدگی و محدودیت،
          بتواند از ابزارها و فرصت‌های جدید مالی بهره‌مند شود. هدف ما کاهش موانع
          ورود، ساده‌سازی استفاده و فراهم‌کردن بستری است که نوآوری را در دسترس
          همه قرار می‌دهد.
        </p>
      </div>
    </section>
  );
};

export default AboutViewSection;
