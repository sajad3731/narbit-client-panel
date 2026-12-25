"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Button,
  Spinner,
  cn,
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from "@narbit/uikit";
import { Share2 } from "lucide-react";
import { toast } from "sonner";
import {
  generateReferralPosterBlob,
  shareReferralPoster,
} from "@/lib/referrals/share-poster";

interface SharePosterDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  referCode: string;
}

export function SharePosterDrawer({
  open,
  onOpenChange,
  referCode,
}: SharePosterDrawerProps) {
  const [posterUrl, setPosterUrl] = useState<string | null>(null);
  const [posterBlob, setPosterBlob] = useState<Blob | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const generationTokenRef = useRef(0);

  const handleOpenChange = useCallback(
    (next: boolean) => {
      if (!next) {
        setPosterUrl((current) => {
          if (current) URL.revokeObjectURL(current);
          return null;
        });
        setPosterBlob(null);
      }
      onOpenChange(next);
    },
    [onOpenChange]
  );

  useEffect(() => {
    if (!open) {
      return;
    }

    if (!referCode) return;

    const token = ++generationTokenRef.current;
    queueMicrotask(() => setIsGenerating(true));

    generateReferralPosterBlob({ referCode })
      .then((blob) => {
        if (token !== generationTokenRef.current) return;
        setPosterBlob(blob);
        setPosterUrl((previous) => {
          if (previous) URL.revokeObjectURL(previous);
          return URL.createObjectURL(blob);
        });
      })
      .catch(() => {
        if (token !== generationTokenRef.current) return;
        toast.error("ساخت پوستر ناموفق بود.");
      })
      .finally(() => {
        if (token === generationTokenRef.current) {
          setIsGenerating(false);
        }
      });
  }, [open, referCode]);

  useEffect(
    () => () => {
      generationTokenRef.current += 1;
      setPosterUrl((current) => {
        if (current) URL.revokeObjectURL(current);
        return null;
      });
    },
    []
  );

  const handleShare = async () => {
    if (!posterBlob) {
      toast.error("پوستر هنوز آماده نیست.");
      return;
    }
    setIsSharing(true);
    try {
      const result = await shareReferralPoster({
        blob: posterBlob,
        fileName: `narbit-invite-${referCode || "poster"}.png`,
        shareText: "با کد دعوت من در ناربیت عضو شو و تا ۲۰ تتر پاداش بگیر.",
      });
      if (result === "downloaded") {
        toast.success("پوستر دعوت ذخیره شد.");
      }
      onOpenChange(false);
    } catch {
      toast.error("اشتراک‌گذاری پوستر ناموفق بود.");
    } finally {
      setIsSharing(false);
    }
  };

  return (
    <Drawer open={open} onOpenChange={handleOpenChange}>
      <DrawerContent className={cn("max-h-[90vh] bg-background")}>
        <DrawerHeader className="sr-only">
          <DrawerTitle>اشتراک گذاری پوستر دعوت</DrawerTitle>
        </DrawerHeader>

        <div
          dir="rtl"
          className="flex flex-col gap-4 overflow-y-auto px-4 pt-2 pb-6"
        >
          <div className="mx-auto w-full max-w-[260px]">
            <PosterFrame
              posterUrl={posterUrl}
              isGenerating={isGenerating}
              referCode={referCode}
            />
          </div>

          <div className="mt-2 flex flex-col gap-2">
            <Button
              type="button"
              onClick={handleShare}
              disabled={!posterBlob || isGenerating || isSharing}
              className="w-full gap-2"
              data-attr="profile-referrals-poster-share-btn-share-poster"
              id="profile-referrals-poster-share-btn-share-poster"
            >
              {isSharing ? (
                <Spinner className="h-4 w-4" />
              ) : (
                <>
                  اشتراک گذاری
                  <Share2 className="h-4 w-4" />
                </>
              )}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSharing}
              className="w-full"
              data-attr="profile-referrals-poster-back-btn-close-poster"
              id="profile-referrals-poster-back-btn-close-poster"
            >
              بازگشت
            </Button>
          </div>
        </div>
      </DrawerContent>
    </Drawer>
  );
}

interface PosterFrameProps {
  posterUrl: string | null;
  isGenerating: boolean;
  referCode: string;
}

function PosterFrame({ posterUrl, isGenerating, referCode }: PosterFrameProps) {
  return (
    <div className="relative aspect-260/461 w-full overflow-hidden rounded-2xl border border-border bg-muted">
      {posterUrl ? (
        // eslint-disable-next-line @next/next/no-img-element -- blob URL of the generated poster; next/image unsupported
        <img
          src={posterUrl}
          alt={`پوستر دعوت با کد ${referCode}`}
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center">
          {isGenerating ? (
            <Spinner className="h-6 w-6 text-muted-foreground" />
          ) : (
            <p className="text-xs text-muted-foreground">
              در حال آماده‌سازی...
            </p>
          )}
        </div>
      )}
    </div>
  );
}
