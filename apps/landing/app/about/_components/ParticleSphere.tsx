"use client";

import { useEffect, useRef, useState } from "react";

type ParticleSphereProps = {
  /** Number of dots on desktop (automatically reduced on small screens). */
  count?: number;
  /** Rotation speed in radians per second. */
  speed?: number;
  className?: string;
};

const TAU = Math.PI * 2;
const TILT = 0.38; // static tilt of the rotation axis (radians)
const BUCKETS = 24;

// Scroll "assemble" intro
const SCATTER_SHARE = 0.4; // fraction of dots that start out of place
const MAX_DELAY = 0.35; // per-dot stagger (0-1 of the assemble progress)
const ASSEMBLE_RANGE = 0.9; // viewport height the assemble takes; smaller = quicker
const ASSEMBLE_SMOOTH = 0.06; // 0-1, higher = snappier follow of the scroll

const makePalette = (from: number[], to: number[]) =>
  Array.from({ length: BUCKETS + 1 }, (_, i) => {
    const t = i / BUCKETS;
    const r = Math.round(from[0] + (to[0] - from[0]) * t);
    const g = Math.round(from[1] + (to[1] - from[1]) * t);
    const b = Math.round(from[2] + (to[2] - from[2]) * t);
    return `rgb(${r},${g},${b})`;
  });

// Dark theme: cool white -> warm orange (blended additively)
const PALETTE_DARK = makePalette([236, 238, 245], [255, 112, 32]);
// Light theme: slate -> deep orange (normal blending, so dots are visible on white)
const PALETTE_LIGHT = makePalette([38, 42, 56], [232, 84, 10]);

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

const smoothstep = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

type Theme = "light" | "dark";

export default function ParticleSphere({
  count = 2800,
  speed = 0.12,
  className = "",
}: ParticleSphereProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // null until detected on the client -> glows fade in, no wrong-theme flash
  const [theme, setTheme] = useState<Theme | null>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let light = false;

    // Particle data (unit sphere)
    let n = 0;
    let bx = new Float32Array(0);
    let by = new Float32Array(0);
    let bz = new Float32Array(0);
    let size = new Float32Array(0);
    let phase = new Float32Array(0);

    // Scatter data
    let flag = new Uint8Array(0); // 1 = starts scattered
    let ox = new Float32Array(0); // scatter position, in units of R
    let oy = new Float32Array(0);
    let delay = new Float32Array(0);
    let asm = reduceMotion ? 1 : 0; // smoothed assemble progress (0 scattered -> 1 placed)

    // Pointer parallax (smoothed)
    const target = { x: 0, y: 0 };
    const pointer = { x: 0, y: 0 };

    let raf = 0;
    let running = false;
    let lastT = reduceMotion ? 10 : 0;
    let themeTimer = 0;
    const t0 = performance.now();

    /**
     * Works with any theme system (next-themes, media query, custom):
     * find the first non-transparent background above the canvas and check
     * its luminance. A 1x1 canvas resolves any CSS color format (hsl, oklch...).
     */
    const probe = document.createElement("canvas");
    probe.width = 1;
    probe.height = 1;
    const pctx = probe.getContext("2d", { willReadFrequently: true });

    const readColor = (css: string) => {
      if (!pctx) return null;
      pctx.clearRect(0, 0, 1, 1);
      pctx.fillStyle = "rgba(0,0,0,0)";
      pctx.fillStyle = css;
      pctx.fillRect(0, 0, 1, 1);
      return pctx.getImageData(0, 0, 1, 1).data;
    };

    const detectLight = () => {
      let el: HTMLElement | null = wrap.parentElement;
      while (el) {
        const px = readColor(getComputedStyle(el).backgroundColor);
        if (px && px[3] > 200) {
          const lum = (0.2126 * px[0] + 0.7152 * px[1] + 0.0722 * px[2]) / 255;
          return lum > 0.5;
        }
        el = el.parentElement;
      }
      return !window.matchMedia("(prefers-color-scheme: dark)").matches;
    };

    const buildDots = (total: number) => {
      n = total;
      bx = new Float32Array(n);
      by = new Float32Array(n);
      bz = new Float32Array(n);
      size = new Float32Array(n);
      phase = new Float32Array(n);
      flag = new Uint8Array(n);
      ox = new Float32Array(n);
      oy = new Float32Array(n);
      delay = new Float32Array(n);

      const aspect = Math.max(1, width / Math.max(1, height));

      for (let i = 0; i < n; i++) {
        // Uniform random point on a sphere, with a tiny radial jitter
        const y = Math.random() * 2 - 1;
        const r = Math.sqrt(1 - y * y);
        const theta = Math.random() * TAU;
        const rad = 1 + (Math.random() - 0.5) * 0.03;

        bx[i] = Math.cos(theta) * r * rad;
        by[i] = y * rad;
        bz[i] = Math.sin(theta) * r * rad;
        size[i] = 0.4 + Math.pow(Math.random(), 2.5) * 1.1;
        phase[i] = Math.random() * TAU;

        delay[i] = Math.random() * MAX_DELAY;
        if (Math.random() < SCATTER_SHARE) {
          const ang = Math.random() * TAU;
          const dist = 1.25 + Math.random() * 1.6;
          flag[i] = 1;
          ox[i] = Math.cos(ang) * dist * aspect * 0.8; // spread wider on wide sections
          oy[i] = Math.sin(ang) * dist * 0.9;
        }
      }
    };

    const draw = (t: number) => {
      lastT = t;
      ctx.clearRect(0, 0, width, height);

      // additive glow only works on dark backgrounds
      ctx.globalCompositeOperation = light ? "source-over" : "lighter";
      const palette = light ? PALETTE_LIGHT : PALETTE_DARK;
      const alphaBoost = light ? 1.25 : 1;
      const sizeBoost = light ? 1.15 : 1;

      const R = Math.min(width, height) * 0.485;
      const cx = width / 2;
      const cy = height / 2;

      const radius = R * (0.9 + 0.1 * asm);

      const angle = t * speed + pointer.x * 0.25;
      const tilt = TILT + pointer.y * 0.12;
      const cosA = Math.cos(angle);
      const sinA = Math.sin(angle);
      const cosT = Math.cos(tilt);
      const sinT = Math.sin(tilt);

      for (let i = 0; i < n; i++) {
        const x = bx[i];
        const y = by[i];
        const z = bz[i];

        // rotate around Y, then tilt around X
        const x1 = x * cosA + z * sinA;
        const z1 = -x * sinA + z * cosA;
        const y2 = y * cosT - z1 * sinT;
        const z2 = y * sinT + z1 * cosT;

        const rho = Math.sqrt(x1 * x1 + y2 * y2);

        // Bright near the silhouette, faded when facing the viewer
        // so the text in the middle stays readable.
        let a = 0.08 + 0.92 * smoothstep(0.35, 0.98, rho);
        if (z2 < 0) a *= 0.6; // back side is dimmer -> depth
        a *= 0.5 + 0.5 * (y2 * 0.5 + 0.5); // brighter towards the bottom

        // Fixed "lights": orange from the bottom + faint left,
        // neutral toward the bottom-right.
        const bottom = smoothstep(0.3, 0.95, y2);
        const dl = (x1 + 1) * (x1 + 1) + y2 * y2 + z2 * z2;
        const left = Math.exp(-dl * 3.2) * 0.65;

        let warm = clamp01(bottom + left);
        warm *= 1 - 0.9 * smoothstep(0.15, 0.75, x1);

        a *= 1 + 0.6 * bottom + 0.4 * left;

        // scattered dots stay visible while away, even if they'd be faded on the sphere face
        let k = 1;
        if (flag[i]) {
          k = easeOutCubic(clamp01((asm - delay[i]) / (1 - MAX_DELAY)));
          a = Math.max(a, 0.4 * (1 - k));
        }

        a *= 0.8 + 0.2 * Math.sin(t * 1.4 + phase[i]); // twinkle
        a = Math.min(1, a * alphaBoost);
        if (a < 0.02) continue;

        const s = size[i] * sizeBoost * (0.85 + 0.3 * (z2 * 0.5 + 0.5));

        // fly from the scatter position to the live (rotating) sphere position
        let px = x1 * radius;
        let py = y2 * radius;
        if (k < 1) {
          px = ox[i] * R + (px - ox[i] * R) * k;
          py = oy[i] * R + (py - oy[i] * R) * k;
        }

        ctx.globalAlpha = a;
        ctx.fillStyle = palette[Math.round(warm * BUCKETS)];
        ctx.beginPath();
        ctx.arc(cx + px, cy + py, s, 0, TAU);
        ctx.fill();
      }

      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
    };

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const total = width < 640 ? Math.round(count * 0.55) : count;
      if (total !== n) buildDots(total);

      if (!running) draw(lastT);
    };

    const applyTheme = () => {
      light = detectLight();
      setTheme(light ? "light" : "dark");
      if (!running) draw(lastT);
    };

    // Re-check right away and once more after any theme transition settles
    const onThemeChange = () => {
      applyTheme();
      window.clearTimeout(themeTimer);
      themeTimer = window.setTimeout(applyTheme, 350);
    };

    const frame = (now: number) => {
      pointer.x += (target.x - pointer.x) * 0.06;
      pointer.y += (target.y - pointer.y) * 0.06;

      if (!reduceMotion) {
        const rect = wrap.getBoundingClientRect();
        const vh = window.innerHeight;
        // 0 when the section's top touches the viewport bottom,
        // 1 after ASSEMBLE_RANGE of the viewport height has scrolled in
        const raw = clamp01((vh - rect.top) / (vh * ASSEMBLE_RANGE));
        asm += (raw - asm) * ASSEMBLE_SMOOTH;
      }

      draw((now - t0) / 1000);
      raf = requestAnimationFrame(frame);
    };

    const start = () => {
      if (running || reduceMotion) return;
      running = true;
      raf = requestAnimationFrame(frame);
    };

    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    const onPointerMove = (e: PointerEvent) => {
      target.x = (e.clientX / window.innerWidth - 0.5) * 2;
      target.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    // Only animate while the section is on screen
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) start();
      else stop();
    });
    io.observe(wrap);

    // Theme changes: class / data-theme / style on <html> or <body>, or OS setting
    const mo = new MutationObserver(onThemeChange);
    const moOptions = {
      attributes: true,
      attributeFilter: ["class", "data-theme", "style"],
    };
    mo.observe(document.documentElement, moOptions);
    mo.observe(document.body, moOptions);

    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    mq.addEventListener("change", onThemeChange);

    if (!reduceMotion) {
      window.addEventListener("pointermove", onPointerMove, { passive: true });
    }

    light = detectLight();
    setTheme(light ? "light" : "dark");
    resize();

    return () => {
      stop();
      window.clearTimeout(themeTimer);
      ro.disconnect();
      io.disconnect();
      mo.disconnect();
      mq.removeEventListener("change", onThemeChange);
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, [count, speed]);

  const isLight = theme === "light";

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 ${className}`}
    >
      {/* Glows (theme-aware, fade in once the theme is known) */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          opacity: theme ? 1 : 0,
          transition: "opacity 600ms ease",
        }}
      >
        {/* faint ambient warmth on the left */}
        <div
          style={{
            position: "absolute",
            left: "16%",
            top: "50%",
            width: 380,
            height: 380,
            transform: "translateY(-50%)",
            background: `radial-gradient(closest-side, rgba(255,120,40,${
              isLight ? 0.12 : 0.08
            }), transparent)`,
            filter: "blur(30px)",
          }}
        />

        {/* orange glow, bottom center */}
        <div
          style={{
            position: "absolute",
            left: "50%",
            bottom: -110,
            width: 760,
            height: 260,
            transform: "translateX(-50%)",
            background: isLight
              ? "radial-gradient(closest-side, rgba(255,120,40,0.5), rgba(255,120,40,0.15) 55%, transparent)"
              : "radial-gradient(closest-side, rgba(255,106,20,0.85), rgba(255,106,20,0.25) 55%, transparent)",
            filter: "blur(24px)",
          }}
        />

        {/* bottom right: white glow on dark, soft slate shade on light */}
      </div>

      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
