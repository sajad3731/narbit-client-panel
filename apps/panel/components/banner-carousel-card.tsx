"use client";

import type { UIElementOutputDTOV1 } from "@narbit/data";
import { BannerContainer } from "@narbit/uikit";

export function bannerAltText(banner: UIElementOutputDTOV1): string {
  const alt = banner.alt_text?.trim();
  if (alt) return alt;
  const title = banner.title?.trim();
  if (title) return title;
  return "بنر";
}

export function BannerCard({ banner }: { banner: UIElementOutputDTOV1 }) {
  if (!banner.file_url) return null;

  return (
    <BannerContainer
      src={banner.file_url}
      href={banner.link || undefined}
      alt={bannerAltText(banner)}
      className="w-full"
    />
  );
}
