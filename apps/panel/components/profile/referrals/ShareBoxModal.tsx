import { DrawerOrModal } from "@/components/drawer-or-modal";
import { Button, cn, Skeleton } from "@narbit/uikit";
import {
  Copy,
  RectangleHorizontal,
  RectangleVertical,
  Square,
  X,
} from "lucide-react";
import {
  type ComponentType,
  forwardRef,
  useImperativeHandle,
  useRef,
  useState,
} from "react";

import { toPng } from "html-to-image";
import {
  getApiRouterTypeREFERRALGetReferralConfigQueryKey,
  useApiRouterTypeREFERRALGetReferralConfig,
} from "@narbit/data";
import { useProfileUser } from "../use-profile-user";

import { Swiper, SwiperSlide } from "swiper/react";
import QRCode from "react-qr-code";
import { useCopy } from "./_lib/use-copy";
import { useShareInvite } from "./_lib/use-share";
import { SkeletonImage } from "@/components/image/image-with-loading";

type Props = {
  isOpen: boolean;
  onClose: () => void;
};

type SizeType = "horizontal" | "vertical" | "square";

const sizeOptions: {
  title: string;
  value: SizeType;
  icon: ComponentType<{ className?: string }>;
}[] = [
  {
    title: "افقی",
    value: "horizontal",
    icon: RectangleHorizontal,
  },
  {
    title: "عمودی",
    value: "vertical",
    icon: RectangleVertical,
  },
  {
    title: "مربع",
    value: "square",
    icon: Square,
  },
];

const aspectRatios: Record<SizeType, string> = {
  horizontal: "16 / 9",
  vertical: "9 / 16",
  square: "1 / 1",
};

const ShareBoxModal = ({ isOpen, onClose }: Props) => {
  const [activeSize, setActiveSize] = useState<SizeType>(sizeOptions[1].value);
  const { userUuid } = useProfileUser();
  const referralConfigQuery = useApiRouterTypeREFERRALGetReferralConfig(
    userUuid,
    {
      query: {
        enabled: Boolean(userUuid),
        queryKey: getApiRouterTypeREFERRALGetReferralConfigQueryKey(userUuid),
      },
    }
  );
  const config =
    referralConfigQuery.data?.status === 200
      ? referralConfigQuery.data.data
      : { refer_code: "", invite_link: "" };
  const handleCopy = useCopy();
  const shareInvite = useShareInvite();

  const swiperRef = useRef<CenteredSwiperHandle>(null);
  const [isDownloading, setIsDownloading] = useState(false);

  const handleDownloadClick = async () => {
    try {
      setIsDownloading(true);
      await swiperRef.current?.download();
    } catch (err) {
      console.error("Failed to export banner image", err);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <DrawerOrModal
      open={isOpen}
      onOpenChange={onClose}
      dialogContentClassName="w-[400px] px-0! pb-0! overflow-hidden!"
      drawerContentClassName="px-0! pb-0! overflow-y-auto max-h-[100dvh]"
      title={
        <div className="flex w-full justify-between px-4">
          <div className="text-xl font-bold text-primary">اشتراک گذاری</div>
          <button
            type="button"
            onClick={onClose}
            className="hidden h-6! w-6! items-center justify-center border-none! p-0! text-foreground transition-colors lg:flex"
            aria-label="بستن"
            autoFocus={false}
          >
            <X className="h-6! w-6!" />
          </button>
        </div>
      }
      showCloseButton={false}
    >
      <div className="custom-scroll max-h-dvh! w-full lg:max-h-[80vh]! lg:overflow-y-auto">
        <div className="w-full">
          {referralConfigQuery.isLoading ? (
            <div className="flex h-[400px] w-full items-center justify-center bg-primary-foreground py-6">
              <Skeleton className="aspect-9/16 h-full rounded-lg" />
            </div>
          ) : (
            <CenteredSwiper
              ref={swiperRef}
              code={config?.refer_code ?? ""}
              inviteLink={config?.invite_link}
              activeSize={activeSize}
            />
          )}
        </div>

        <div className="mt-6 flex w-full flex-col items-center px-4">
          <div className="text-sm font-normal text-foreground">
            سایز بنر را انتخاب کنید
          </div>

          <div className="mt-3 flex w-full items-center justify-center gap-x-2 px-4">
            {sizeOptions.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.value}
                  className={cn(
                    "flex cursor-pointer items-center gap-x-1 rounded-lg bg-secondary p-2",
                    item.value === activeSize && "bg-[#FF5C001A]"
                  )}
                  onClick={() => {
                    setActiveSize(item.value);
                  }}
                >
                  <Icon
                    className={cn(
                      "h-4 w-4 text-primary",
                      item.value === activeSize && "text-[#FF5C00]"
                    )}
                  />
                  <div
                    className={cn(
                      "text-xs font-medium text-primary",
                      item.value === activeSize && "text-[#FF5C00]"
                    )}
                  >
                    {item.title}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-6 flex w-full flex-col items-center rounded-t-2xl bg-primary-foreground p-4">
          <div className="text-sm font-medium text-foreground">
            روش دعوت خود را انتخاب کنید
          </div>

          <button
            type="button"
            className="mt-3 flex w-full cursor-pointer items-center justify-between rounded-lg border border-muted px-4 py-2 text-start disabled:cursor-not-allowed disabled:opacity-50"
            disabled={!config?.refer_code}
            onClick={() => {
              if (config?.refer_code) handleCopy("کد دعوت", config.refer_code);
            }}
          >
            <div className="text-sm font-normal text-foreground">کد دعوت</div>
            <div className="flex items-center gap-x-2">
              <div className="text-xs font-normal text-foreground">
                {config?.refer_code ?? "-"}
              </div>
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-secondary p-0">
                <Copy className="h-3.5 w-3.5 text-muted-foreground" />
              </span>
            </div>
          </button>

          <button
            type="button"
            className="mt-2 flex w-full cursor-pointer items-center justify-between rounded-lg border border-muted px-4 py-2 text-start disabled:cursor-not-allowed disabled:opacity-50"
            disabled={!config?.invite_link}
            onClick={() => {
              if (config?.invite_link)
                handleCopy("لینک دعوت", config.invite_link);
            }}
          >
            <div className="min-w-max text-sm font-normal text-foreground">
              لینک دعوت
            </div>
            <div className="flex items-center gap-x-2">
              <div
                className="text-[10px] font-normal text-foreground"
                dir="ltr"
              >
                {config?.invite_link ?? "-"}
              </div>
              <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-secondary p-0">
                <Copy className="h-3.5 w-3.5 text-muted-foreground" />
              </span>
            </div>
          </button>

          <Button
            className="mt-4 w-full"
            disabled={!config?.invite_link}
            onClick={() =>
              void shareInvite({
                referCode: config?.refer_code,
                inviteLink: config?.invite_link,
              })
            }
          >
            اشتراک گذاری لینک
          </Button>

          <Button
            variant={"secondary"}
            className="mt-3 w-full"
            disabled={isDownloading}
            onClick={handleDownloadClick}
          >
            {isDownloading ? "در حال آماده‌سازی..." : "دانلود عکس"}
          </Button>
        </div>
      </div>
    </DrawerOrModal>
  );
};

export default ShareBoxModal;

const shareBanners = [
  {
    id: 1,
    image: {
      square: "/assets/images/profile/referral/new-share-banner-v2-3.png",
      vertical: "/assets/images/profile/referral/new-share-banner-v2-2.png",
      horizontal: "/assets/images/profile/referral/new-share-banner-v2-1.png",
    },
  },
];

export type CenteredSwiperHandle = {
  download: () => Promise<void>;
};

// eslint-disable-next-line react/display-name -- anonymous forwardRef render function
const CenteredSwiper = forwardRef<
  CenteredSwiperHandle,
  { code: string; inviteLink: string | undefined; activeSize: SizeType }
>(({ code, inviteLink, activeSize }, ref) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const slideRefs = useRef<Record<number, HTMLDivElement | null>>({});
  // NEW: refs for the hidden, full-resolution render
  const fullSizeRefs = useRef<Record<number, HTMLDivElement | null>>({});

  useImperativeHandle(ref, () => ({
    download: async () => {
      const node = fullSizeRefs.current[activeIndex]; // capture the full-size node, not the visible one
      if (!node) return;

      await document.fonts.ready;

      const dataUrl = await toPng(node, {
        cacheBust: true,
        pixelRatio: 2,
        backgroundColor: "#ffffff",
      });

      const link = document.createElement("a");
      link.download = `referral-banner-${code}.png`;
      link.href = dataUrl;
      link.click();
    },
  }));

  return (
    <div className="w-full">
      {/* Fixed stage: height never changes when variant changes */}
      <div className="h-[400px] w-full bg-primary-foreground">
        <Swiper
          key={activeSize}
          className="h-full py-6! opacity-0 transition-opacity duration-150 [&.swiper-initialized]:opacity-100"
          observer
          observeParents
          observeSlideChildren
          centeredSlides
          slidesPerView={activeSize === "vertical" ? 1.5 : 1.2}
          spaceBetween={8}
          loop
          navigation
          pagination={{ clickable: true }}
          onSlideChange={(swiper) => setActiveIndex(swiper.realIndex)}
          breakpoints={{
            640: { slidesPerView: 1.6, spaceBetween: 8 },
            1024: { slidesPerView: 1.5, spaceBetween: 8 },
          }}
        >
          {shareBanners.map((slide, index) => (
            <SwiperSlide
              key={slide.id}
              className="[&.swiper-slide-active]:border-brand flex! h-auto! scale-90 items-center justify-center rounded-xl border-2 border-transparent opacity-60 transition-all duration-300 [&.swiper-slide-active]:scale-100 [&.swiper-slide-active]:p-1 [&.swiper-slide-active]:opacity-100"
            >
              <div
                ref={(el) => {
                  slideRefs.current[index] = el;
                }}
                className="relative max-h-full"
                style={{ aspectRatio: aspectRatios[activeSize] }}
              >
                <div className="relative z-1 h-full w-full min-w-[190px]">
                  <SkeletonImage
                    wrapperRef={(el) => {
                      slideRefs.current[index] = el;
                    }}
                    wrapperClassName="max-h-full"
                    wrapperStyle={{ aspectRatio: aspectRatios[activeSize] }}
                    src={slide.image[activeSize]}
                    alt="پوستر دعوت"
                    className="relative z-1 h-full w-full rounded-md object-contain"
                    crossOrigin="anonymous"
                  />
                </div>
                <div className="absolute right-0 bottom-0 z-2 flex w-full items-center justify-between rounded-t-lg bg-background/90 p-3">
                  <div>
                    <div className="text-xs font-normal text-foreground">
                      ثبت نام با کد دعوت زیر
                    </div>
                    <div className="mt-1 text-xs font-normal text-muted-foreground">
                      کد دعوت:{" "}
                      <span className="font-medium text-foreground">
                        {code}
                      </span>
                    </div>
                  </div>

                  {inviteLink && (
                    <div className="flex h-7 w-7 items-center justify-center rounded-xs bg-white">
                      <QRCode value={inviteLink} size={24} />
                    </div>
                  )}
                </div>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
      {/* hidden full-size renderer unchanged */}
      <div
        style={{
          position: "fixed",
          top: 0,
          left: -99999,
          pointerEvents: "none",
        }}
      >
        {shareBanners.map((slide, index) => (
          <div
            key={slide.id}
            ref={(el) => {
              fullSizeRefs.current[index] = el;
            }}
            style={{ width: 1080 }} // <- use the real natural width of your source PNGs
            className="relative"
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- CORS image captured to canvas for sharing */}
            <img
              src={slide.image[activeSize]}
              alt="پوستر دعوت"
              style={{ width: "100%", display: "block" }}
              crossOrigin="anonymous"
            />
            <div className="absolute right-0 bottom-0 z-2 flex w-full items-center justify-between rounded-t-lg bg-background/90 p-6">
              <div>
                <div
                  className={`font-normal text-foreground ${activeSize === "vertical" ? "text-2xl" : "text-base"}`}
                >
                  ثبت نام با کد دعوت زیر
                </div>
                <div
                  className={`${activeSize === "vertical" ? "text-2xl" : "text-base"} mt-2 font-normal text-muted-foreground`}
                >
                  کد دعوت:{" "}
                  <span className="font-medium text-foreground">{code}</span>
                </div>
              </div>
              {inviteLink && (
                <div
                  className={`flex items-center justify-center rounded-sm bg-white ${activeSize === "vertical" ? "h-28 w-28" : "h-16 w-16"}`}
                >
                  <QRCode
                    value={inviteLink}
                    size={activeSize === "vertical" ? 96 : 56}
                  />
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
});
