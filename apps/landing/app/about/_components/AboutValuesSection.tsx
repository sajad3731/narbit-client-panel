import { ThemedImage } from "../../_components/themed-image";

const values = [
  {
    id: 1,
    title: "امنیت",
    description: "حفاظت کامل از دارایی‌ها و اطلاعات کاربران",
    img: "/assets/images/about/about-value-1.webp",
  },
  {
    id: 2,
    title: "شفافیت",
    description: "ارائه اطلاعات روشن درباره هزینه‌ها، فرآیندها و ریسک‌ها",
    img: "/assets/images/about/about-value-2.webp",
  },
  {
    id: 3,
    title: "نوآوری",
    description:
      "توسعه مداوم ابزارها و قابلیت‌هایی که تجربه مالی کاربران را بهتر می‌کند",
    img: "/assets/images/about/about-value-3.webp",
  },
  {
    id: 4,
    title: "مشتری‌مداری",
    description: "طراحی خدمات و محصولات بر پایه نیازها و بازخورد کاربران",
    img: "/assets/images/about/about-value-4.webp",
  },
];

const AboutValuesSection = () => {
  return (
    <section className="relative flex w-full flex-col items-center justify-center overflow-hidden bg-background py-10 lg:h-[700px] lg:py-0">
      <div className="relative z-10 mx-auto flex w-full flex-col items-center justify-center px-4 lg:max-w-[1072px]">
        <h2 className="text-3xl font-bold text-foreground">ارزش‌ها</h2>
        <div className="mt-6 flex w-full flex-wrap justify-center gap-4 lg:mt-14">
          {values.map((item) => (
            <div
              key={item.id}
              className="flex w-[calc(50%-8px)] shrink-0 flex-col items-center lg:w-[205px]"
            >
              <ThemedImage
                src={item.img}
                width={160}
                height={160}
                alt="value-logo"
                className="h-20 w-20 lg:h-40 lg:w-40"
              />
              <h3 className="mt-4 text-center text-xs font-bold text-foreground lg:text-xl">
                {item.title}
              </h3>
              <p className="mt-2 w-full text-center text-xs font-medium text-muted-foreground lg:text-sm">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default AboutValuesSection;
