"use client";

import { useState } from "react";
import { useTheme } from "@narbit/uikit";
import { ThemedImage } from "@/app/_components/themed-image";

export default function AuthBanner() {
  const theme = useTheme();
  const [isLoaded, setIsLoaded] = useState(false);

  const iframeLink =
    theme.resolvedTheme === "dark"
      ? "https://my.spline.design/retrofuturisticcircuitloop-4QKSsJc5pTOY9kF3ZGCgKepe"
      : "https://my.spline.design/retrofuturisticcircuitloopcopy-hHKMOA55e5X1LOTSkfI323I8";

  return (
    <div className="absolute -top-6 h-[624px] w-[950px] translate-x-44 -translate-y-6!">
      {!isLoaded && (
        <div className="absolute bottom-0 left-0 flex h-[580px] w-[600px] items-center justify-center bg-background/80">
          <ThemedImage
            src="/assets/images/auth/auth-preload-image.webp"
            alt="Auth banner animation"
            width={600}
            height={600}
          />
        </div>
      )}
      <iframe
        src={iframeLink}
        className={`h-full w-full transition-opacity duration-300 ${
          isLoaded ? "opacity-100" : "opacity-0"
        }`}
        loading="lazy"
        title="Auth banner animation"
        onLoad={() => setIsLoaded(true)}
      ></iframe>
    </div>
  );
}
