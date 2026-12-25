import Image from "next/image";
import { ThemedImage } from "../../_components/themed-image";
import "./about-story.css";

const AboutStorySection = () => {
  return (
    <section className="story-section relative flex w-full flex-col items-end justify-center overflow-hidden bg-background py-5 lg:h-[600px] lg:items-center lg:py-0!">
      <ThemedImage
        src={"/assets/images/about/NARBIT.webp"}
        width={1800}
        height={988}
        alt=""
        className="story-narbit absolute z-1 hidden h-fit! w-[1800px]! lg:block"
      />
      <div className="absolute bottom-16 z-10 flex w-full items-center justify-center px-4 lg:relative! lg:mx-auto lg:max-w-[1072px] lg:-translate-x-[130px]">
        <div className="w-full rounded-3xl bg-white/5 p-4 backdrop-blur-3xl lg:w-[642px] lg:p-8">
          <h2 className="text-lg font-bold text-foreground lg:text-2xl">
            روایت ناربیت
          </h2>
          <p className="mt-3 w-full text-xs font-medium text-muted-foreground lg:mt-4 lg:text-sm">
            ناربیت بستری امن و شفاف برای مشارکت در اقتصاد دیجیتال است که با
            افزایش سواد مالی و ارائه ابزارهای نوآورانه، ورود به دنیای رمز ارزها
            را ساده و مطمئن می‌کند. هدف ما ایجاد پلی قابل‌اعتماد برای رشد مالی
            فردی است.
          </p>
          <p className="mt-3 w-full text-xs font-medium text-muted-foreground lg:mt-4 lg:text-sm">
            تیم متخصص ما با دانش به‌روز، تجربه کاربری و امنیت پلتفرم را بهبود
            می‌بخشد. ناربیت مجموعه‌ای یکپارچه از ابزارهای مدیریت دارایی دیجیتال
            است که تجربه‌ای ساده و قابل‌اعتماد برای همه کاربران فراهم می‌کند.
          </p>
        </div>
      </div>
      <Image
        src={"/assets/images/about/about-story-image.webp"}
        width={700}
        height={700}
        alt=""
        className="absolute bottom-0 z-2 hidden translate-x-[150px] lg:block"
      />
      <Image
        src={"/assets/images/about/about-story-image-mobile.webp"}
        width={700}
        height={650}
        alt=""
        className="width-screen! z-2 h-fit! -translate-x-[50px] lg:hidden"
      />
    </section>
  );
};

export default AboutStorySection;
