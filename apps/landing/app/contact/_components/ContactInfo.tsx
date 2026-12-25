import { apiFetch } from "@narbit/data/demo";
import Image from "next/image";

const infoList = [
  {
    id: "support-call",
    title: "تماس با پشتیبانی",
    content: "",
    image: "/assets/images/contact/contact-1.webp",
  },
  {
    id: "support-chat",
    title: "پشتیبانی آنلاین",
    content: "",
    image: "/assets/images/contact/contact-2.webp",
  },
  {
    id: "email",
    title: "ایمیل به پشتیبانی",
    content: "",
    image: "/assets/images/contact/contact-3.webp",
  },
  {
    id: "address",
    title: "آدرس",
    content: "تهران، خیابان نمونه، پلاک ۱ (نشانی ساختگی)",
    image: "/assets/images/contact/contact-4.webp",
  },
];

interface SiteContent {
  body_html: string;
  content_key: string;
  site_content_uuid: string;
}

export async function getSiteContent(contentKey: string): Promise<SiteContent> {
  const url = `${process.env.NEXT_PUBLIC_API_URL}/api/v1/content/site/${contentKey}`;

  const res = await apiFetch(url, {
    method: "GET",
    headers: { Accept: "application/json" },
    cache: "no-store" as const,
  });

  if (!res.ok) {
    throw new Error(
      `Failed to fetch site content "${contentKey}" (${res.status})`
    );
  }

  return await res.json();
}

const ContactInfo = async () => {
  const phoneContent = await getSiteContent("phonenumber");
  const emailContent = await getSiteContent("email");

  const formatedInfoList = infoList.map((item) => {
    if (item.id === "address") {
      return item;
    } else if (item.id === "support-call" || item.id === "support-chat") {
      return {
        ...item,
        content: phoneContent?.body_html.replace(/<[^>]+>/g, "").trim() ?? "",
      };
    } else if (item.id === "email") {
      return {
        ...item,
        content: emailContent?.body_html.replace(/<[^>]+>/g, "").trim() ?? "",
      };
    }
  });

  return (
    <div className="gagp-y-4 flex flex-1 shrink-0 flex-col lg:justify-between">
      {formatedInfoList?.map((item) => (
        <div
          key={item?.id}
          className="flex w-full items-center gap-x-4 py-1.5 lg:px-6 lg:py-4"
        >
          {item?.image && (
            <Image
              src={item?.image}
              alt=""
              width={72}
              height={72}
              className="h-14 w-14 lg:h-18 lg:w-18"
            />
          )}
          <div>
            <div className="text-sm font-bold text-foreground lg:text-base">
              {item?.title}
            </div>
            <div className="mt-2 text-xs font-medium text-muted-foreground lg:text-sm">
              {item?.content}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default ContactInfo;
