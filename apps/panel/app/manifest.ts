import type { MetadataRoute } from "next";

/**
 * PWA manifest for the panel.
 *
 * Next serves this at `/manifest.webmanifest` and emits the `<link rel="manifest">`
 * automatically — do not add one to `layout.tsx`.
 *
 * `theme_color`/`background_color` track the app chrome (uikit `--background`),
 * not the brand orange: `theme_color` tints the Android status bar, and an
 * orange bar above a white header reads as a rendering bug. The brand colour
 * lives in the icons. Dark mode is handled by `viewport.themeColor` in
 * `layout.tsx`, which the manifest cannot express.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "پنل صرافی رمزارز ناربیت",
    short_name: "ناربیت",
    description: "خرید و فروش رمزارز، کیف پول و احراز هویت ناربیت",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    lang: "fa",
    dir: "rtl",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    categories: ["finance"],
    icons: [
      {
        src: "/android-chrome-192x192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/android-chrome-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      // Separate entries, never `purpose: "any maskable"` on the same file: the
      // `any` icons have transparent rounded corners, so a launcher masking them
      // would show the logo floating in a white circle.
      {
        src: "/icons/maskable-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/icons/maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
    shortcuts: [
      {
        name: "کیف پول",
        url: "/wallet",
        icons: [{ src: "/android-chrome-192x192.png", sizes: "192x192" }],
      },
      {
        name: "معامله",
        url: "/trade",
        icons: [{ src: "/android-chrome-192x192.png", sizes: "192x192" }],
      },
      {
        name: "واریز",
        url: "/deposit",
        icons: [{ src: "/android-chrome-192x192.png", sizes: "192x192" }],
      },
    ],
  };
}
