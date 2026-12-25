"use client";

import React, { useState, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { Button, Progress, Spinner } from "@narbit/uikit";
import { ChevronRight, Upload, Info, RefreshCw } from "lucide-react";
import { Swiper, SwiperSlide } from "swiper/react";
import { FreeMode } from "swiper/modules";
import "swiper/css";
import "swiper/css/free-mode";
import { toast } from "sonner";
import { useApiRouterTypeKYCKycNationalCardImage } from "@narbit/data";
import { ThemedImage } from "@/app/_components/themed-image";
import { getStoredUserUuid } from "@/lib/auth/mobile-bridge";
import { useInvalidateProfileUser } from "@/components/profile";
import image from "@/public/assets/images/verification/level2/currect-image.webp";
import image3 from "@/public/assets/images/verification/level2/wrong-image-1.webp";
import image2 from "@/public/assets/images/verification/level2/wrong-image-2.webp";

const ACCEPTED_IMAGE_TYPES: readonly string[] = [
  "image/jpeg",
  "image/png",
  "image/tiff",
];

// Placeholder sample images (120x87 px each) - replace with real sample images
const SAMPLE_IMAGES = [
  { id: 1, src: image, alt: "Sample 1" },
  { id: 2, src: image2, alt: "Sample 2" },
  { id: 3, src: image3, alt: "Sample 3" },
];

export default function VerificationLevel2NationalCardPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const userUuid = getStoredUserUuid();
  const invalidateProfileUser = useInvalidateProfileUser();
  const { mutateAsync: submitNationalCard, isPending: isSubmitting } =
    useApiRouterTypeKYCKycNationalCardImage({
      mutation: {
        onSuccess: async () => {
          await invalidateProfileUser();
          router.push("/verification/level2/method/default/personal-image");
        },
      },
    });

  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const handleBack = useCallback(() => {
    router.back();
  }, [router]);

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      e.target.value = "";
      if (!file) return;
      if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
        toast.error(
          "فرمت فایل انتخابی مجاز نیست. تنها فرمت‌های JPG, PNG, TIFF پذیرفته می‌شود."
        );
        return;
      }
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

  const handleNext = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!uploadedFile || !userUuid) return;
      try {
        await submitNationalCard({
          userUuid,
          data: { national_card_image: uploadedFile },
        });
      } catch {
        // Toast errors are handled by customFetch
      }
    },
    [uploadedFile, userUuid, submitNationalCard]
  );

  return (
    <div className="flex h-full flex-col gap-6" dir="rtl">
      <div className="flex items-center justify-between">
        <Button
          variant="ghost"
          size="sm"
          onClick={handleBack}
          className="gap-1"
          data-attr="kyc-level2-default-national-card-back-btn-go-back"
          id="kyc-level2-default-national-card-back-btn-go-back"
        >
          <ChevronRight className="h-4 w-4 stroke-1" />
          بازگشت
        </Button>
      </div>

      <div>
        <div className="flex items-center justify-between gap-2">
          <h1 className="text-xl font-bold text-foreground">
            تصویر مدرک شناسایی
          </h1>
          <p className="text-base font-bold text-muted-foreground">2/3</p>
        </div>
        <Progress value={55} className="mt-2 h-2 rtl:rotate-180" />
      </div>

      <Swiper
        modules={[FreeMode]}
        freeMode={{ enabled: true, momentum: true }}
        spaceBetween={8}
        slidesPerView="auto"
        className="w-full"
      >
        {SAMPLE_IMAGES.map((img) => (
          <SwiperSlide className="min-h-20 max-w-32" key={img.id}>
            <div className="flex h-full w-full items-center justify-center overflow-hidden">
              <ThemedImage
                src={img.src}
                alt={img.alt}
                width={128}
                height={87}
              />
            </div>
          </SwiperSlide>
        ))}
      </Swiper>

      <div className="flex flex-col gap-3 text-muted-foreground">
        <div className="flex items-center gap-1">
          <Info className="h-4 w-4" />
          <p className="text-[10px]">
            مدرک شناسایی معتبر یا پاسپورتی که حداکثر 6 ماه از تاریخ آن گذشته شده
            باشد.
          </p>
        </div>

        <div className="flex items-center gap-1">
          <Info className="h-4 w-4" />
          <p className="text-[10px]">تصویر انتخابی باید واضح و خوانا باشد.</p>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <h6 className="text-sm font-medium text-foreground">
          تصویر کارت ملی یا مدرک شناسایی معتبر
        </h6>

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
              data-attr="kyc-level2-default-national-card-dropzone-upload-document"
              id="kyc-level2-default-national-card-dropzone-upload-document"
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
                  data-attr="kyc-level2-default-national-card-replace-btn-replace-document"
                  id="kyc-level2-default-national-card-replace-btn-replace-document"
                >
                  <RefreshCw className="h-4 w-4" />
                  انتخاب مجدد
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>

      <Button
        size="lg"
        className="mt-auto h-12 w-full"
        disabled={!uploadedFile || isSubmitting || !userUuid}
        onClick={handleNext}
        data-attr="kyc-level2-default-national-card-submit-btn-submit-document"
        id="kyc-level2-default-national-card-submit-btn-submit-document"
      >
        {isSubmitting ? <Spinner className="h-4 w-4" /> : "مرحله بعد"}
      </Button>
    </div>
  );
}
