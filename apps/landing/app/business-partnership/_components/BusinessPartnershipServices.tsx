import { ThemedImage } from "../../_components/themed-image";

const services = [
  {
    id: 1,
    title: "احراز هویت سریع و آسان",
    image:
      "/assets/images/business-partnership/business-partnership-services-new-1.png",
  },
  {
    id: 2,
    title: "معاملات OTC با نرخ قطعی",
    image:
      "/assets/images/business-partnership/business-partnership-services-new-2.png",
  },
  {
    id: 3,
    title: "مدیریت آسان دارایی‌ها",
    image:
      "/assets/images/business-partnership/business-partnership-services-new-3.png",
  },
  {
    id: 4,
    title: "دسترسی آسان و سریع به پنل",
    image:
      "/assets/images/business-partnership/business-partnership-services-new-4.png",
  },
  {
    id: 5,
    title: "پشتیبانی VIP شبانه‌روزی",
    image:
      "/assets/images/business-partnership/business-partnership-services-new-5.png",
  },
  {
    id: 6,
    title: "شفافیت و مستندات مالی",
    image:
      "/assets/images/business-partnership/business-partnership-services-new-6.png",
  },
  {
    id: 7,
    title: "مدیر حساب اختصاصی",
    image:
      "/assets/images/business-partnership/business-partnership-services-new-7.png",
  },
  {
    id: 8,
    title: "تسویه سریع و مطمئن",
    image:
      "/assets/images/business-partnership/business-partnership-services-new-8.png",
  },
];

const BusinessPartnershipServices = () => {
  return (
    <div className="w-full bg-sidebar py-12 lg:bg-background lg:py-20">
      <div className="mx-auto w-full px-4 lg:max-w-[1072px]">
        <h2 className="text-xl font-bold text-foreground lg:text-3xl">
          خدمات سازمانی
        </h2>
        <div className="mt-8 flex w-full flex-wrap gap-x-4 gap-y-6 lg:mt-12 lg:gap-x-6 lg:gap-y-12">
          {services.map((item) => (
            <div
              key={item.id}
              className="flex w-[calc(50%-8px)] shrink-0 flex-col items-center gap-y-4 px-4 lg:w-[calc(25%-18px)]"
            >
              <ThemedImage
                src={item.image}
                width={160}
                height={160}
                alt="service-image"
                className="h-20 w-20 rounded-3xl lg:h-40 lg:w-40"
                quality={100}
              />
              <h3 className="text-center text-xs font-bold text-muted-foreground lg:text-[17px]">
                {item.title}
              </h3>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default BusinessPartnershipServices;
