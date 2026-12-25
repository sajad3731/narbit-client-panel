"use client";

interface ReferralPosterInput {
  referCode: string;
}

const POSTER_WIDTH = 1080;
const POSTER_HEIGHT = 1920;
const PERSIAN_FONT_STACK = `'IRANYekanXFaNum', 'Vazirmatn', 'Tahoma', 'Geist', sans-serif`;
const LATIN_FONT_STACK = `'Geist', 'Inter', system-ui, sans-serif`;

const NARBIT_LOGO_PATH = "/assets/images/dark/logo.webp";

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function drawSoftCircle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  color: string
) {
  const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, "rgba(255, 92, 0, 0)");
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

interface CoinGlyph {
  cx: number;
  cy: number;
  size: number;
  glyph: string;
  fill: string;
  textColor: string;
}

const COIN_GLYPHS: ReadonlyArray<CoinGlyph> = [
  {
    cx: 360,
    cy: 1180,
    size: 168,
    glyph: "\u20bf",
    fill: "#0f0f10",
    textColor: "#f7931a",
  },
  {
    cx: 720,
    cy: 1340,
    size: 180,
    glyph: "\u039e",
    fill: "#0f0f10",
    textColor: "#7a86b8",
  },
  {
    cx: 540,
    cy: 1560,
    size: 132,
    glyph: "\u20bf",
    fill: "#0f0f10",
    textColor: "#f7931a",
  },
  {
    cx: 230,
    cy: 1450,
    size: 116,
    glyph: "A",
    fill: "#0f0f10",
    textColor: "#0033ad",
  },
  {
    cx: 850,
    cy: 1100,
    size: 120,
    glyph: "X",
    fill: "#0f0f10",
    textColor: "#ffffff",
  },
  {
    cx: 410,
    cy: 980,
    size: 96,
    glyph: "T",
    fill: "#0f0f10",
    textColor: "#ff0033",
  },
  {
    cx: 760,
    cy: 1620,
    size: 100,
    glyph: "\u039e",
    fill: "#0f0f10",
    textColor: "#7a86b8",
  },
];

function drawCoinGlyphs(ctx: CanvasRenderingContext2D) {
  COIN_GLYPHS.forEach((coin) => {
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.4)";
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 8;
    ctx.fillStyle = coin.fill;
    ctx.beginPath();
    ctx.arc(coin.cx, coin.cy, coin.size / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = coin.textColor;
    ctx.font = `700 ${Math.round(coin.size * 0.55)}px ${LATIN_FONT_STACK}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(coin.glyph, coin.cx, coin.cy + coin.size * 0.04);
  });
}

function drawBackground(ctx: CanvasRenderingContext2D) {
  const base = ctx.createLinearGradient(0, 0, 0, POSTER_HEIGHT);
  base.addColorStop(0, "#fff3e8");
  base.addColorStop(0.4, "#ffb27a");
  base.addColorStop(1, "#ff5c00");
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, POSTER_WIDTH, POSTER_HEIGHT);

  drawSoftCircle(ctx, 240, 1240, 720, "rgba(255, 92, 0, 0.55)");
  drawSoftCircle(ctx, 880, 1480, 760, "rgba(255, 92, 0, 0.45)");
  drawSoftCircle(ctx, 540, 1820, 820, "rgba(150, 52, 1, 0.55)");
  drawSoftCircle(ctx, 940, 320, 520, "rgba(255, 255, 255, 0.18)");
  drawSoftCircle(ctx, 200, 240, 480, "rgba(255, 255, 255, 0.18)");
}

function drawHeader(
  ctx: CanvasRenderingContext2D,
  logo: HTMLImageElement | null
) {
  const rightEdge = POSTER_WIDTH - 100;
  const baselineY = 230;

  ctx.fillStyle = "#fafafa";
  ctx.font = `800 96px ${PERSIAN_FONT_STACK}`;
  ctx.textAlign = "right";
  ctx.textBaseline = "alphabetic";
  ctx.fillText("ناربیت", rightEdge, baselineY);

  if (logo) {
    const wordmarkWidth = ctx.measureText("ناربیت").width;
    const logoSize = 96;
    const logoX = rightEdge - wordmarkWidth - 24 - logoSize;
    const logoY = baselineY - logoSize + 12;
    ctx.drawImage(logo, logoX, logoY, logoSize, logoSize);
  }
}

function drawHeadline(ctx: CanvasRenderingContext2D) {
  const rightEdge = POSTER_WIDTH - 100;

  const gradient = ctx.createLinearGradient(0, 0, POSTER_WIDTH, 0);
  gradient.addColorStop(0, "#fc5802");
  gradient.addColorStop(1, "#963401");

  ctx.fillStyle = gradient;
  ctx.font = `700 80px ${PERSIAN_FONT_STACK}`;
  ctx.textAlign = "right";
  ctx.textBaseline = "alphabetic";
  ctx.fillText("پلتفرم خرید و فروش ساده", rightEdge, 400);
  ctx.fillText("و آنی ارزهای دیجیتال", rightEdge, 510);

  ctx.fillStyle = "#fafafa";
  ctx.font = `500 56px ${LATIN_FONT_STACK}`;
  ctx.textAlign = "right";
  ctx.fillText("example.com", rightEdge, 600);
}

function drawCodePill(ctx: CanvasRenderingContext2D, referCode: string) {
  const pillX = 100;
  const pillY = 670;
  const pillWidth = POSTER_WIDTH - 200;
  const pillHeight = 140;
  const radius = 32;

  ctx.fillStyle = "rgba(20, 20, 22, 0.55)";
  drawRoundedRect(ctx, pillX, pillY, pillWidth, pillHeight, radius);
  ctx.fill();

  ctx.strokeStyle = "rgba(255, 255, 255, 0.12)";
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, pillX, pillY, pillWidth, pillHeight, radius);
  ctx.stroke();

  ctx.fillStyle = "#fafafa";
  ctx.font = `600 56px ${PERSIAN_FONT_STACK}`;
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  ctx.fillText("کد دعوت", pillX + pillWidth - 40, pillY + pillHeight / 2);

  ctx.fillStyle = "#fafafa";
  ctx.font = `700 60px ${LATIN_FONT_STACK}`;
  ctx.textAlign = "left";
  ctx.fillText(referCode || "—", pillX + 40, pillY + pillHeight / 2);
}

export async function generateReferralPosterBlob({
  referCode,
}: ReferralPosterInput): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = POSTER_WIDTH;
  canvas.height = POSTER_HEIGHT;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Canvas 2D context unavailable.");
  }

  const logo = await loadImage(NARBIT_LOGO_PATH);

  drawBackground(ctx);
  drawCoinGlyphs(ctx);
  drawHeader(ctx, logo);
  drawHeadline(ctx);
  drawCodePill(ctx, referCode);

  return await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error("Canvas to Blob conversion failed."));
      },
      "image/png",
      0.95
    );
  });
}

interface ShareReferralPosterInput {
  blob: Blob;
  fileName?: string;
  shareTitle?: string;
  shareText?: string;
}

export async function shareReferralPoster({
  blob,
  fileName = "narbit-invite.png",
  shareTitle = "دعوت به ناربیت",
  shareText,
}: ShareReferralPosterInput): Promise<"shared" | "downloaded"> {
  const file = new File([blob], fileName, { type: "image/png" });

  const navigatorWithShare = navigator as Navigator & {
    canShare?: (data: { files?: File[] }) => boolean;
    share?: (data: {
      files?: File[];
      title?: string;
      text?: string;
    }) => Promise<void>;
  };

  if (
    typeof navigatorWithShare.share === "function" &&
    typeof navigatorWithShare.canShare === "function" &&
    navigatorWithShare.canShare({ files: [file] })
  ) {
    try {
      await navigatorWithShare.share({
        files: [file],
        title: shareTitle,
        text: shareText,
      });
      return "shared";
    } catch (error) {
      const isAbort =
        error instanceof DOMException && error.name === "AbortError";
      if (isAbort) return "shared";
    }
  }

  const objectUrl = URL.createObjectURL(blob);
  try {
    const anchor = document.createElement("a");
    anchor.href = objectUrl;
    anchor.download = fileName;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  } finally {
    URL.revokeObjectURL(objectUrl);
  }

  return "downloaded";
}
