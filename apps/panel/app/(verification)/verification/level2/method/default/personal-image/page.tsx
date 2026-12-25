"use client";

import React, { useState, useCallback, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Button,
  Spinner,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  Progress,
} from "@narbit/uikit";
import { ChevronRight, Upload, Info, RefreshCw } from "lucide-react";
import { Swiper, SwiperSlide } from "swiper/react";
import { FreeMode } from "swiper/modules";
import "swiper/css";
import "swiper/css/free-mode";
import { ThemedImage } from "@/app/_components/themed-image";
import image from "@/public/assets/images/verification/level2/currect-personal-image.webp";
import image2 from "@/public/assets/images/verification/level2/currect-personal-image-1.webp";
import image3 from "@/public/assets/images/verification/level2/wrong-personal-image.webp";
import image4 from "@/public/assets/images/verification/level2/wrong-personal-image-1.webp";
import {
  useApiRouterTypeUSERGetUser,
  useApiRouterTypeKYCKycConsentDocument,
} from "@narbit/data";
import { getStoredUserUuid } from "@/lib/auth/mobile-bridge";
import { useInvalidateProfileUser } from "@/components/profile";

const GUIDE_IMAGES = [
  { id: 1, src: image, alt: "Sample 1" },
  { id: 2, src: image2, alt: "Sample 2" },
  { id: 3, src: image3, alt: "Sample 3" },
  { id: 4, src: image4, alt: "Sample 4" },
];

const GUIDE_TEXTS = [
  "لطفا متن را به صورت واضح و خوانا بنویسید.",
  "بدون کلاه، عینک و با پوشش مناسب عکس بگیرید.",
  "تصویر باید در نور مناسب و شفاف باشد.",
  "فرمت های مجاز به صورت JPG, PNG, TIFF است.",
  "حداکثر حجم فایل ارسالی 5 مگابایت است.",
] as const;

export default function VerificationLevel2PersonalImagePage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const userUuid = getStoredUserUuid();
  const { data: userApiResponse } = useApiRouterTypeUSERGetUser(userUuid ?? "");
  const invalidateProfileUser = useInvalidateProfileUser();
  const { mutateAsync: submitConsentDocument, isPending: isSubmitting } =
    useApiRouterTypeKYCKycConsentDocument({
      mutation: {
        onSuccess: async () => {
          await invalidateProfileUser();
          router.push("/verification/level2/result");
        },
      },
    });

  const [guideOpen, setGuideOpen] = useState(true);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () =>
      setIsMobile(typeof window !== "undefined" && window.innerWidth < 640);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  const handleBack = useCallback(() => {
    router.back();
  }, [router]);

  const handleGotIt = useCallback(() => {
    setGuideOpen(false);
  }, []);

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      const url = URL.createObjectURL(file);
      setUploadedFile(file);
      setPreviewUrl(url);
    },
    [previewUrl]
  );

  const handleChooseAgain = useCallback(() => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setUploadedFile(null);
    setPreviewUrl(null);
    fileInputRef.current?.click();
  }, [previewUrl]);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!uploadedFile || !userUuid) return;
      try {
        await submitConsentDocument({
          userUuid,
          data: { consent_document: uploadedFile },
        });
      } catch {
        // Toast errors are handled by customFetch
      }
    },
    [uploadedFile, userUuid, submitConsentDocument]
  );

  const displayName = [
    userApiResponse?.data?.first_name,
    userApiResponse?.data?.last_name,
  ]
    .filter(Boolean)
    .join(" ");

  const guideContent = (
    <>
      <div className="flex w-full">
        <Swiper
          modules={[FreeMode]}
          freeMode={{ enabled: true, momentum: true }}
          spaceBetween={8}
          slidesPerView="auto"
          className="w-full"
        >
          {GUIDE_IMAGES.map((img) => (
            <SwiperSlide className="min-h-20 max-w-32" key={img.id}>
              <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-lg">
                <ThemedImage
                  src={img.src}
                  alt={img.alt}
                  width={128}
                  height={87}
                  className="rounded-lg object-cover"
                />
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>

      <div
        className="flex flex-col gap-4 text-sm text-muted-foreground"
        dir="rtl"
      >
        {GUIDE_TEXTS.map((key) => (
          <div
            key={key}
            className="flex items-center gap-2 text-muted-foreground"
          >
            <Info className="size-4 shrink-0" />
            <p className="text-xs">{key}</p>
          </div>
        ))}
      </div>
      <Button
        className="w-full"
        onClick={handleGotIt}
        data-attr="kyc-level2-default-personal-image-guide-btn-dismiss-guide"
        id="kyc-level2-default-personal-image-guide-btn-dismiss-guide"
      >
        متوجه شدم
      </Button>
    </>
  );

  return (
    <div className="flex h-full flex-col gap-6" dir="rtl">
      <div className="flex items-center justify-between">
        <Button
          variant="ghost"
          size="sm"
          onClick={handleBack}
          className="gap-1"
          data-attr="kyc-level2-default-personal-image-back-btn-go-back"
          id="kyc-level2-default-personal-image-back-btn-go-back"
        >
          <ChevronRight className="h-4 w-4 stroke-1" />
          بازگشت
        </Button>
      </div>

      <div>
        <div className="flex items-center justify-between gap-2">
          <h1 className="text-xl font-bold text-foreground">
            تصویر احراز هویت
          </h1>
          <p className="text-base font-bold text-muted-foreground">3/3</p>
        </div>
        <Progress value={100} className="mt-2 h-2 rtl:rotate-180" />
      </div>

      <p className="text-xs leading-5 text-foreground">
        متن زیر را به صورت واضح روی کاغذ نوشته و امضا کنید، سپس به همراه کارت
        ملی در دست، مطابق تصویر نمونه از خود عکس بگیرید.
      </p>

      {/* Guide: Modal on desktop, Drawer on mobile */}
      {isMobile ? (
        <Drawer open={guideOpen} onOpenChange={setGuideOpen}>
          <DrawerContent className="max-h-[85vh]">
            <DrawerHeader className="flex flex-row items-center justify-between gap-2 text-right sm:text-right">
              <DrawerTitle className="flex min-h-6 items-center text-right">
                راهنمای تصویر
              </DrawerTitle>
            </DrawerHeader>
            <div className="flex flex-1 flex-col gap-6 overflow-y-auto px-4 pb-4">
              {guideContent}
            </div>
          </DrawerContent>
        </Drawer>
      ) : (
        <Dialog open={guideOpen} onOpenChange={setGuideOpen}>
          <DialogContent className="max-w-lg gap-6 bg-background">
            <DialogHeader className="sm:text-right">
              <DialogTitle className="text-right">راهنمای تصویر</DialogTitle>
            </DialogHeader>
            <div className="flex flex-col gap-6">{guideContent}</div>
          </DialogContent>
        </Dialog>
      )}

      <div className="rounded-2xl bg-muted p-4 text-sm leading-6 text-foreground">
        <p>
          اینجانب {displayName || "—"} ضمن پذیرفتن قوانین و مقررات استفاده از
          خدمات ناربیت متعهد می شوم که اطلاعات حساب کاربری خود را در اختیار شخص
          دیگری قرار ندهم.
        </p>
        <div className="mt-4 flex items-center justify-between">
          <p className="flex-1">امضا:</p>
          <p className="flex-1">
            تاریخ: {new Date().toLocaleDateString("fa-IR").replace(/-/g, "/")}
          </p>
        </div>
      </div>

      <div className="space-y-2">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/tiff"
          className="hidden"
          onChange={handleFileChange}
        />
        {!previewUrl ? (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex min-h-[140px] w-full flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-muted-foreground/30 bg-muted text-sm text-muted-foreground transition-colors hover:border-muted-foreground/50"
            data-attr="kyc-level2-default-personal-image-dropzone-upload-photo"
            id="kyc-level2-default-personal-image-dropzone-upload-photo"
          >
            <Upload strokeWidth={1} className="h-8 w-8 text-foreground" />
            <p className="text-xs font-bold text-foreground">انتخاب تصویر</p>
            <p className="text-[10px] text-muted-foreground">
              حداکثر 5 مگابایت و با فرمت‌های JPG, PNG, TIFF
            </p>
          </button>
        ) : (
          <div className="relative h-[140px] w-full overflow-hidden rounded-lg border bg-muted">
            {/* eslint-disable-next-line @next/next/no-img-element -- blob/object URL preview; next/image unsupported */}
            <img
              src={previewUrl}
              alt="Uploaded"
              className="h-auto max-h-[200px] w-full object-contain"
            />
            <div className="absolute start-2 bottom-2">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={handleChooseAgain}
                data-attr="kyc-level2-default-personal-image-replace-btn-replace-photo"
                id="kyc-level2-default-personal-image-replace-btn-replace-photo"
              >
                <RefreshCw className="h-4 w-4" />
                انتخاب مجدد
              </Button>
            </div>
          </div>
        )}
      </div>

      <Button
        size="lg"
        className="mt-auto h-12 w-full"
        disabled={!uploadedFile || isSubmitting || !userUuid}
        onClick={handleSubmit}
        data-attr="kyc-level2-default-personal-image-submit-btn-submit-photo"
        id="kyc-level2-default-personal-image-submit-btn-submit-photo"
      >
        {isSubmitting ? <Spinner className="h-4 w-4" /> : "ثبت و ادامه"}
      </Button>
    </div>
  );
}
