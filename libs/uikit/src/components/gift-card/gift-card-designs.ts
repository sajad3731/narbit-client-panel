import type { BrandLogoKey } from "../../brand-logos";

/**
 * Per-brand gift card art direction, keyed by brand name slug (the panel's
 * `giftCardArtId`). Each brand gets its own surface,
 * decorative pattern and logo treatment; `GiftCardVisual` renders them.
 * Patterns are CSS/SVG only (styles in `styles/gift-card.css`).
 *
 * Interactive cards also play a brand "signature" on hover (PlayStation
 * shapes pop in colour, Steam vents, the Switch assembles, …): the hover-only
 * art lives next to each pattern in `gift-card-visual.tsx`, its motion in the
 * `[data-brand]` rules of `gift-card.css`.
 */
export type GiftCardPattern =
  | "ps-shapes"
  | "orb"
  | "streak"
  | "pill"
  | "tilted-squares"
  | "circuit"
  | "slashes"
  | "hazard"
  | "storm"
  | "rings"
  | "iridescent"
  | "play-corner"
  | "ribbon"
  | "waves"
  | "smile"
  | "route"
  | "blobs"
  | "bloom"
  | "live"
  | "speed";

export interface GiftCardDesign {
  /** simple-icons mark; absent for brands without one (styled wordmark instead). */
  logo?: BrandLogoKey;
  /** Text mark when there is no logo, or shown next to it. */
  wordmark: string;
  /** CSS background for the card surface. */
  surface: string;
  /** Text/logo color on the surface. */
  ink: "light" | "dark";
  pattern: GiftCardPattern;
  /** Accent used by the pattern (CSS color). */
  accent: string;
  /** Wordmark typography tweaks (Latin; always LTR). */
  wordmarkClassName?: string;
  /** Brand-tinted drop shadow while hovered (CSS color). */
  glow?: string;
}

export const GIFT_CARD_DESIGNS: Record<string, GiftCardDesign> = {
  playstation: {
    logo: "playstation",
    wordmark: "PlayStation Store",
    surface: "linear-gradient(135deg,#0b3c9c 0%,#0070d1 55%,#1a8cff 100%)",
    ink: "light",
    pattern: "ps-shapes",
    accent: "rgba(255,255,255,0.22)",
    glow: "rgba(0,112,209,0.75)",
  },
  xbox: {
    wordmark: "XBOX",
    surface:
      "radial-gradient(120% 90% at 80% 10%,#2fd12f 0%,#107c10 45%,#0a3d0a 100%)",
    ink: "light",
    pattern: "orb",
    accent: "rgba(186,255,186,0.55)",
    // Tracking lives in gift-card.css: it widens on hover, and a utility
    // would out-rank the components-layer rule.
    wordmarkClassName: "font-black",
    glow: "rgba(16,124,16,0.75)",
  },
  steam: {
    logo: "steam",
    wordmark: "STEAM",
    surface: "linear-gradient(160deg,#171a21 0%,#1b2838 45%,#2a475e 100%)",
    ink: "light",
    pattern: "streak",
    accent: "rgba(102,192,244,0.7)",
    wordmarkClassName: "font-black tracking-[0.2em]",
    glow: "rgba(102,192,244,0.55)",
  },
  "nintendo-eshop": {
    wordmark: "Nintendo eShop",
    surface: "linear-gradient(140deg,#ff2b2b 0%,#e60012 55%,#a3000d 100%)",
    ink: "light",
    pattern: "pill",
    accent: "rgba(255,255,255,0.9)",
    wordmarkClassName: "font-extrabold italic",
    glow: "rgba(230,0,18,0.7)",
  },
  roblox: {
    logo: "roblox",
    wordmark: "ROBLOX",
    surface: "linear-gradient(145deg,#2b2d31 0%,#111214 100%)",
    ink: "light",
    pattern: "tilted-squares",
    accent: "#e2231a",
    wordmarkClassName: "font-black tracking-[0.12em]",
    glow: "rgba(226,35,26,0.5)",
  },
  "razer-gold": {
    logo: "razer",
    wordmark: "Razer Gold",
    surface: "linear-gradient(150deg,#0a0a0a 0%,#141414 60%,#0c1f0a 100%)",
    ink: "light",
    pattern: "circuit",
    accent: "#44d62c",
    glow: "rgba(68,214,44,0.5)",
  },
  valorant: {
    logo: "valorant",
    wordmark: "VALORANT",
    surface: "linear-gradient(135deg,#0f1923 0%,#1f2731 100%)",
    ink: "light",
    pattern: "slashes",
    accent: "#ff4655",
    wordmarkClassName: "font-black tracking-[0.16em]",
    glow: "rgba(255,70,85,0.55)",
  },
  "pubg-mobile": {
    logo: "pubg",
    wordmark: "PUBG MOBILE · UC",
    surface: "linear-gradient(150deg,#f2a900 0%,#e08e00 60%,#b56b00 100%)",
    ink: "dark",
    pattern: "hazard",
    accent: "#111111",
    wordmarkClassName: "font-black",
    glow: "rgba(242,169,0,0.7)",
  },
  fortnite: {
    logo: "fortnite",
    wordmark: "V-BUCKS",
    surface: "linear-gradient(160deg,#2a1b6e 0%,#5b2bc4 45%,#1e9bff 100%)",
    ink: "light",
    pattern: "storm",
    accent: "rgba(255,240,120,0.95)",
    wordmarkClassName: "font-black italic tracking-wide",
    glow: "rgba(124,58,237,0.75)",
  },
  "battle-net": {
    logo: "battlenet",
    wordmark: "Battle.net",
    surface:
      "radial-gradient(110% 90% at 20% 20%,#2a6fdb 0%,#0e2c66 55%,#060f24 100%)",
    ink: "light",
    pattern: "rings",
    accent: "rgba(148,200,255,0.35)",
    glow: "rgba(42,111,219,0.6)",
  },
  apple: {
    logo: "apple",
    wordmark: "Gift Card",
    surface: "linear-gradient(135deg,#ffffff 0%,#f5f5f7 100%)",
    ink: "dark",
    pattern: "iridescent",
    accent: "transparent",
    wordmarkClassName: "font-semibold",
    glow: "rgba(167,107,255,0.45)",
  },
  "google-play": {
    logo: "googleplay",
    wordmark: "Google Play",
    surface: "linear-gradient(135deg,#ffffff 0%,#f1f3f4 100%)",
    ink: "dark",
    pattern: "play-corner",
    accent: "transparent",
    wordmarkClassName: "font-medium",
    glow: "rgba(66,133,244,0.45)",
  },
  netflix: {
    logo: "netflix",
    wordmark: "NETFLIX",
    surface: "linear-gradient(160deg,#141414 0%,#000000 100%)",
    ink: "light",
    pattern: "ribbon",
    accent: "#e50914",
    wordmarkClassName: "font-black tracking-[0.08em] text-[#e50914]",
    glow: "rgba(229,9,20,0.6)",
  },
  spotify: {
    logo: "spotify",
    wordmark: "Spotify Premium",
    surface: "linear-gradient(145deg,#1ed760 0%,#1db954 50%,#0f7a37 100%)",
    ink: "dark",
    pattern: "waves",
    accent: "rgba(0,0,0,0.22)",
    wordmarkClassName: "font-extrabold",
    glow: "rgba(30,215,96,0.6)",
  },
  amazon: {
    wordmark: "amazon",
    surface: "linear-gradient(150deg,#232f3e 0%,#131a22 100%)",
    ink: "light",
    pattern: "smile",
    accent: "#ff9900",
    wordmarkClassName: "font-extrabold lowercase tracking-tight",
    glow: "rgba(255,153,0,0.55)",
  },
  uber: {
    logo: "uber",
    wordmark: "Uber",
    surface: "linear-gradient(150deg,#111111 0%,#000000 100%)",
    ink: "light",
    pattern: "route",
    accent: "#06c167",
    wordmarkClassName: "font-semibold",
    glow: "rgba(6,193,103,0.45)",
  },
  openai: {
    wordmark: "OpenAI",
    surface:
      "radial-gradient(120% 120% at 85% 10%,#16302a 0%,#0b1110 50%,#000000 100%)",
    ink: "light",
    pattern: "bloom",
    accent: "#10a37f",
    wordmarkClassName: "font-semibold tracking-tight",
    glow: "rgba(16,163,127,0.6)",
  },
  twitch: {
    logo: "twitch",
    wordmark: "Twitch",
    surface: "linear-gradient(145deg,#a970ff 0%,#9146ff 45%,#5c16c5 100%)",
    ink: "light",
    pattern: "live",
    accent: "rgba(255,255,255,0.2)",
    wordmarkClassName: "font-extrabold",
    glow: "rgba(145,70,255,0.75)",
  },
  "ea-games": {
    logo: "ea",
    wordmark: "EA Games",
    surface: "linear-gradient(150deg,#16161d 0%,#0a0a0d 60%,#3a0b12 100%)",
    ink: "light",
    pattern: "speed",
    accent: "#ff4747",
    wordmarkClassName: "font-black tracking-wide",
    glow: "rgba(255,71,71,0.55)",
  },
  airbnb: {
    logo: "airbnb",
    wordmark: "airbnb",
    surface: "linear-gradient(140deg,#ff7a7f 0%,#ff5a5f 50%,#e0344a 100%)",
    ink: "light",
    pattern: "blobs",
    accent: "rgba(255,255,255,0.25)",
    wordmarkClassName: "font-bold lowercase",
    glow: "rgba(255,90,95,0.6)",
  },
};

export const FALLBACK_DESIGN: GiftCardDesign = {
  wordmark: "Gift Card",
  surface: "linear-gradient(135deg,#27272a 0%,#09090b 100%)",
  ink: "light",
  pattern: "rings",
  accent: "rgba(255,255,255,0.15)",
};

/**
 * Other slugs the same brand arrives under: the panel derives art ids from the
 * admin-typed brand name (`EA Play` → `ea-play`), so common spellings map to
 * one design.
 */
const DESIGN_ALIASES: Record<string, string> = {
  psn: "playstation",
  "playstation-network": "playstation",
  "playstation-store": "playstation",
  "playstation-plus": "playstation",
  "steam-wallet": "steam",
  "xbox-live": "xbox",
  "xbox-game-pass": "xbox",
  nintendo: "nintendo-eshop",
  "nintendo-switch": "nintendo-eshop",
  "nintendo-switch-online": "nintendo-eshop",
  itunes: "apple",
  "apple-itunes": "apple",
  "app-store": "apple",
  "app-store-itunes": "apple",
  "apple-gift-card": "apple",
  "amazon-com": "amazon",
  googleplay: "google-play",
  "google-play-store": "google-play",
  chatgpt: "openai",
  "chatgpt-plus": "openai",
  "openai-chatgpt": "openai",
  "fortnite-v-bucks": "fortnite",
  "v-bucks": "fortnite",
  ea: "ea-games",
  "ea-play": "ea-games",
  "ea-sports": "ea-games",
  "electronic-arts": "ea-games",
  pubg: "pubg-mobile",
  "pubg-uc": "pubg-mobile",
  "pubg-mobile-uc": "pubg-mobile",
};

/** Canonical design key for a slug, or `undefined` when there is none. */
export function designKeyFor(brandId: string): string | undefined {
  if (brandId in GIFT_CARD_DESIGNS) return brandId;
  const alias = DESIGN_ALIASES[brandId];
  return alias && alias in GIFT_CARD_DESIGNS ? alias : undefined;
}

export function designFor(brandId: string): GiftCardDesign {
  const key = designKeyFor(brandId);
  return (key && GIFT_CARD_DESIGNS[key]) || FALLBACK_DESIGN;
}
