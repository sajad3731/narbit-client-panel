"use client";

/**
 * Animated header art for the VPN warning. A tilted orbit circles a globe;
 * the user's phone and the Narbit server sit on its near side and the VPN on its far
 * side, so every packet has to go the long way round, behind the globe.
 *
 * One request goes out (phone → VPN → server) and its response comes back
 * (server → VPN → phone). Both crawl: each stalls at the VPN while a
 * spinner turns, and stutters once on the way, so the detour reads as slow.
 *
 * Geometry is computed once from the orbit below. Packets, the VPN spinner
 * and the arrival pings are SMIL animations on a single 9 s clock so they
 * stay in sync; the ambient motion (entrance, turning globe, twinkles) is CSS
 * in `vpn-illustration.module.css`. The SMIL clock starts when the SVG mounts,
 * i.e. every time the sheet opens. Reduced motion freezes it on a still frame.
 *
 * Decorative only: hidden from assistive tech. Mirrored in RTL so traffic
 * leaves from the reading side; icons and text are flipped back upright.
 */
import React, { useEffect, useId, useRef } from "react";
import { Server, Smartphone } from "lucide-react";
import { cn } from "@narbit/uikit";
import styles from "./vpn-illustration.module.css";

// ---- Scene geometry (viewBox units) ----

const VIEW_W = 320;
const VIEW_H = 190;
const CENTER = { x: 160, y: 90 };
const GLOBE_R = 40;
/** Viewer elevation: how much latitude rings flatten. */
const VIEW_TILT = (18 * Math.PI) / 180;
const ORBIT_RX = 138;
/** Smaller than the globe radius, so the near arc crosses in front of it. */
const ORBIT_RY = 34;
const ORBIT_TILT_DEG = -8;
const ORBIT_TILT = (ORBIT_TILT_DEG * Math.PI) / 180;

/** Orbit angles. 90° is the point nearest the viewer, 270° the farthest. */
const PHONE_DEG = 160;
const VPN_DEG = 238;
const SERVER_DEG = 380;

const NODE_R = 17;

type Point = { x: number; y: number };

function orbitPoint(deg: number): Point {
  const a = (deg * Math.PI) / 180;
  const ex = ORBIT_RX * Math.cos(a);
  const ey = ORBIT_RY * Math.sin(a);
  return {
    x: CENTER.x + ex * Math.cos(ORBIT_TILT) - ey * Math.sin(ORBIT_TILT),
    y: CENTER.y + ex * Math.sin(ORBIT_TILT) + ey * Math.cos(ORBIT_TILT),
  };
}

/** 1 on the near side of the orbit, ~0.8 on the far side. */
function depthScale(deg: number) {
  return 0.8 + 0.2 * ((Math.sin((deg * Math.PI) / 180) + 1) / 2);
}

const f = (n: number) => n.toFixed(2);

const ORBIT_PATH = (() => {
  const start = orbitPoint(0);
  const mid = orbitPoint(180);
  const arc = (to: Point) =>
    `A${ORBIT_RX} ${ORBIT_RY} ${ORBIT_TILT_DEG} 1 1 ${f(to.x)} ${f(to.y)}`;
  return `M${f(start.x)} ${f(start.y)} ${arc(mid)} ${arc(start)}`;
})();

/** Phone → VPN → behind the globe → server, plus where the VPN falls on it (0–1). */
const ROUTE = (() => {
  const commands: string[] = [];
  let prev = orbitPoint(PHONE_DEG);
  let length = 0;
  let vpnLength = 0;
  for (let deg = PHONE_DEG; deg <= SERVER_DEG; deg += 2) {
    const point = orbitPoint(deg);
    length += Math.hypot(point.x - prev.x, point.y - prev.y);
    if (deg === VPN_DEG) vpnLength = length;
    commands.push(
      `${deg === PHONE_DEG ? "M" : "L"}${f(point.x)} ${f(point.y)}`
    );
    prev = point;
  }
  return { path: commands.join(" "), vpnAt: vpnLength / length };
})();

/** Half-plane on the far side of the orbit's major axis: where the globe hides things. */
const FAR_SIDE_POLYGON = (() => {
  const d = { x: Math.cos(ORBIT_TILT), y: Math.sin(ORBIT_TILT) };
  const n = { x: Math.sin(ORBIT_TILT), y: -Math.cos(ORBIT_TILT) };
  const L = 600;
  const a = { x: CENTER.x + d.x * L, y: CENTER.y + d.y * L };
  const b = { x: CENTER.x - d.x * L, y: CENTER.y - d.y * L };
  return [
    a,
    b,
    { x: b.x + n.x * L, y: b.y + n.y * L },
    { x: a.x + n.x * L, y: a.y + n.y * L },
  ]
    .map((p) => `${f(p.x)},${f(p.y)}`)
    .join(" ");
})();

const PHONE = orbitPoint(PHONE_DEG);
const VPN = orbitPoint(VPN_DEG);
const SERVER = orbitPoint(SERVER_DEG);

// ---- Timeline (fractions of CYCLE_S, counted from BEGIN_S) ----

const CYCLE_S = 9;
const BEGIN_S = 1.4;
const EASE = "0.45 0 0.55 1";
const HOLD = "0 0 1 1";

const vpnAt = ROUTE.vpnAt;
/** Point `t` of the way from the VPN to the server. */
const pastVpn = (t: number) => f(vpnAt + (1 - vpnAt) * t);

interface Timeline {
  keyTimes: string;
  keyPoints: string;
  keySplines: string;
  opacityTimes: string;
  opacity: string;
}

/** Request: leaves the phone, waits at the VPN, stutters, lands at the server at 0.56. */
const SEND: Timeline = {
  keyTimes: "0;0.04;0.2;0.32;0.4;0.45;0.56;1",
  keyPoints: `0;0;${f(vpnAt)};${f(vpnAt)};${pastVpn(0.42)};${pastVpn(0.47)};1;1`,
  keySplines: [HOLD, EASE, HOLD, EASE, HOLD, EASE, HOLD].join(";"),
  opacityTimes: "0;0.02;0.56;0.58;1",
  opacity: "0;1;1;0;0",
};

/** Response: leaves the server at 0.5, stutters, waits at the VPN, lands at the phone at 0.92. */
const RECEIVE: Timeline = {
  keyTimes: "0;0.5;0.6;0.64;0.76;0.86;0.92;1",
  keyPoints: `1;1;${pastVpn(0.58)};${pastVpn(0.53)};${f(vpnAt)};${f(vpnAt)};0;0`,
  keySplines: [HOLD, EASE, HOLD, EASE, HOLD, EASE, HOLD].join(";"),
  opacityTimes: "0;0.5;0.52;0.92;0.93;1",
  opacity: "0;0;1;1;0;0",
};

/** The VPN spinner shows while either packet is held there. */
const SPINNER = {
  keyTimes: "0;0.19;0.21;0.31;0.33;0.75;0.77;0.85;0.87;1",
  opacity: "0;0;1;1;0;0;1;1;0;0",
};

/** Frame shown with reduced motion: the request waiting at the VPN. */
const STILL_FRAME_S = BEGIN_S + CYCLE_S * 0.26;

const MERIDIANS = [
  { s: -0.7, delay: "0s" },
  { s: -0.25, delay: "-2.25s" },
  { s: 0.25, delay: "-4.5s" },
  { s: 0.7, delay: "-6.75s" },
] as const;

const LATITUDES = [-38, 0, 38].map((deg) => {
  const lat = (deg * Math.PI) / 180;
  const rx = GLOBE_R * Math.cos(lat);
  return {
    cy: CENTER.y - GLOBE_R * Math.sin(lat) * Math.cos(VIEW_TILT),
    rx,
    ry: rx * Math.sin(VIEW_TILT),
  };
});

const STAR_PATH = "M0 -4 L1 -1 L4 0 L1 1 L0 4 L-1 1 L-4 0 L-1 -1Z";

const STARS = [
  { x: 112, y: 26, delay: "0s" },
  { x: 236, y: 30, delay: "-0.9s" },
  { x: 268, y: 150, delay: "-1.6s" },
  { x: 44, y: 70, delay: "-2.2s" },
  { x: 196, y: 172, delay: "-1.2s" },
] as const;

/** Trailing dots of a packet: they bunch up while it waits and stretch out when it moves. */
const PACKET_DOTS = [
  { lag: 0.24, r: 1.6, opacity: 0.35 },
  { lag: 0.12, r: 2.3, opacity: 0.6 },
  { lag: 0, r: 3.4, opacity: 1 },
] as const;

/** CSS custom properties the module's keyframes read. */
function vars(
  values: Record<`--${string}`, string | number>
): React.CSSProperties {
  return values;
}

const begin = (offsetS = 0) => `${f(BEGIN_S + offsetS)}s`;
const CYCLE = `${CYCLE_S}s`;

/** Keeps a glyph upright inside the RTL-mirrored scene. */
const UPRIGHT = "origin-center [transform-box:fill-box] rtl:-scale-x-100";

interface PacketProps {
  timeline: Timeline;
  mask: string;
  coreClassName: string;
  glowClassName: string;
}

function Packet({ timeline, mask, coreClassName, glowClassName }: PacketProps) {
  return (
    <g mask={mask}>
      {PACKET_DOTS.map((dot) => (
        <g key={dot.lag} opacity="0">
          {dot.lag === 0 ? <circle r="7" className={glowClassName} /> : null}
          <circle r={dot.r} className={coreClassName} opacity={dot.opacity} />
          <animateMotion
            path={ROUTE.path}
            dur={CYCLE}
            begin={begin(dot.lag)}
            repeatCount="indefinite"
            calcMode="spline"
            keyTimes={timeline.keyTimes}
            keyPoints={timeline.keyPoints}
            keySplines={timeline.keySplines}
          />
          <animate
            attributeName="opacity"
            dur={CYCLE}
            begin={begin(dot.lag)}
            repeatCount="indefinite"
            keyTimes={timeline.opacityTimes}
            values={timeline.opacity}
          />
        </g>
      ))}
    </g>
  );
}

/** Ring that swells out of a node when a packet lands at `at` (fraction of the cycle). */
function ArrivalPing({
  point,
  at,
  className,
}: {
  point: Point;
  at: number;
  className: string;
}) {
  const keyTimes = `0;${f(at - 0.005)};${f(at)};${f(Math.min(at + 0.12, 0.999))};1`;
  const grown = NODE_R + 13;
  return (
    <circle
      cx={point.x}
      cy={point.y}
      r={NODE_R}
      strokeWidth="1.5"
      className={className}
      opacity="0"
    >
      <animate
        attributeName="r"
        dur={CYCLE}
        begin={begin()}
        repeatCount="indefinite"
        keyTimes={keyTimes}
        values={`${NODE_R};${NODE_R};${NODE_R};${grown};${grown}`}
      />
      <animate
        attributeName="opacity"
        dur={CYCLE}
        begin={begin()}
        repeatCount="indefinite"
        keyTimes={keyTimes}
        values="0;0;0.9;0;0"
      />
    </circle>
  );
}

/** Shield with "VPN" on it; lucide has no VPN icon. */
function VpnGlyph({ cx, cy, size }: { cx: number; cy: number; size: number }) {
  return (
    <g className={UPRIGHT}>
      <g
        transform={`translate(${f(cx - size / 2)} ${f(cy - size / 2)}) scale(${f(size / 24)})`}
      >
        <path
          d="M12 2.2 19.6 5.2V11.4C19.6 16 16.4 19.7 12 21.8 7.6 19.7 4.4 16 4.4 11.4V5.2Z"
          strokeWidth="1.7"
          strokeLinejoin="round"
          className="fill-white/15 stroke-white"
        />
        <text
          x="12"
          y="14.3"
          textAnchor="middle"
          fontSize="6.2"
          fontWeight="800"
          letterSpacing="0.2"
          className="fill-white font-sans"
        >
          VPN
        </text>
      </g>
    </g>
  );
}

export function VpnIllustration({ className }: { className?: string }) {
  const svgRef = useRef<SVGSVGElement>(null);
  // `url(#…)` references need ids without the separator characters React may emit.
  const uid = useId().replace(/[^\w-]/g, "");
  const id = (name: string) => `vpn-${name}-${uid}`;
  const url = (name: string) => `url(#${id(name)})`;

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || !window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    svg.pauseAnimations();
    svg.setCurrentTime(STILL_FRAME_S);
  }, []);

  const vpnR = NODE_R * depthScale(VPN_DEG);
  const phoneR = NODE_R * depthScale(PHONE_DEG);
  const serverR = NODE_R * depthScale(SERVER_DEG);

  return (
    <div
      aria-hidden="true"
      className={cn(
        "relative overflow-hidden rounded-2xl border border-orange-100 bg-linear-to-b from-orange-50 via-orange-50/40 to-white dark:border-border dark:from-orange-500/10 dark:via-transparent dark:to-transparent",
        className
      )}
    >
      <svg
        ref={svgRef}
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        className={cn(styles.root, "block h-auto w-full rtl:-scale-x-100")}
        fill="none"
      >
        <defs>
          <radialGradient id={id("glow")} cx="50%" cy="48%" r="50%">
            <stop
              offset="0%"
              stopColor="currentColor"
              className="text-orange-200/70 dark:text-orange-500/20"
            />
            <stop
              offset="100%"
              stopColor="currentColor"
              stopOpacity="0"
              className="text-orange-200"
            />
          </radialGradient>
          {/* Sphere, lit from the upper left. */}
          <radialGradient id={id("globe")} cx="36%" cy="30%" r="78%">
            <stop
              offset="0%"
              stopColor="currentColor"
              className="text-white dark:text-zinc-600"
            />
            <stop
              offset="45%"
              stopColor="currentColor"
              className="text-orange-50 dark:text-zinc-800"
            />
            <stop
              offset="100%"
              stopColor="currentColor"
              className="text-orange-200 dark:text-zinc-950"
            />
          </radialGradient>
          <radialGradient id={id("shade")} cx="72%" cy="78%" r="70%">
            <stop
              offset="0%"
              stopColor="currentColor"
              className="text-orange-900/10 dark:text-black/50"
            />
            <stop
              offset="100%"
              stopColor="currentColor"
              stopOpacity="0"
              className="text-zinc-900"
            />
          </radialGradient>
          {/* The orbit fades towards its far side. */}
          <linearGradient
            id={id("orbit")}
            gradientUnits="userSpaceOnUse"
            x1={CENTER.x}
            y1={CENTER.y - ORBIT_RY - 14}
            x2={CENTER.x}
            y2={CENTER.y + ORBIT_RY + 14}
          >
            <stop
              offset="0%"
              stopColor="currentColor"
              stopOpacity="0.4"
              className="text-orange-400"
            />
            <stop
              offset="100%"
              stopColor="currentColor"
              className="text-orange-500"
            />
          </linearGradient>
          <radialGradient id={id("node")} cx="38%" cy="30%" r="80%">
            <stop
              offset="0%"
              stopColor="currentColor"
              className="text-white dark:text-zinc-800"
            />
            <stop
              offset="100%"
              stopColor="currentColor"
              className="text-orange-50 dark:text-zinc-950"
            />
          </radialGradient>
          <radialGradient id={id("vpn-node")} cx="35%" cy="28%" r="80%">
            <stop
              offset="0%"
              stopColor="currentColor"
              className="text-orange-400"
            />
            <stop
              offset="100%"
              stopColor="currentColor"
              className="text-orange-600"
            />
          </radialGradient>
          <radialGradient id={id("fade")} cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="white" />
            <stop offset="100%" stopColor="black" />
          </radialGradient>
          <pattern
            id={id("dots")}
            width="14"
            height="14"
            patternUnits="userSpaceOnUse"
          >
            <circle
              cx="7"
              cy="7"
              r="0.9"
              className="fill-orange-900/15 dark:fill-foreground/15"
            />
          </pattern>
          <mask id={id("grid-mask")}>
            <rect width={VIEW_W} height={VIEW_H} fill={url("fade")} />
          </mask>
          <clipPath id={id("far-side")}>
            <polygon points={FAR_SIDE_POLYGON} />
          </clipPath>
          {/* Hides whatever passes behind the globe. */}
          <mask
            id={id("occlude")}
            maskUnits="userSpaceOnUse"
            x="0"
            y="0"
            width={VIEW_W}
            height={VIEW_H}
          >
            <rect width={VIEW_W} height={VIEW_H} fill="white" />
            <circle
              cx={CENTER.x}
              cy={CENTER.y}
              r={GLOBE_R + 0.75}
              fill="black"
              clipPath={url("far-side")}
            />
          </mask>
          <mask
            id={id("draw-mask")}
            maskUnits="userSpaceOnUse"
            x="0"
            y="0"
            width={VIEW_W}
            height={VIEW_H}
          >
            <path
              d={ORBIT_PATH}
              pathLength={100}
              stroke="white"
              strokeWidth="12"
              className={styles.draw}
            />
          </mask>
          <clipPath id={id("globe-clip")}>
            <circle cx={CENTER.x} cy={CENTER.y} r={GLOBE_R} />
          </clipPath>
          <filter id={id("soft")} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" />
          </filter>
          <filter id={id("lift")} x="-50%" y="-50%" width="200%" height="200%">
            <feDropShadow
              dx="0"
              dy="3"
              stdDeviation="2.5"
              floodColor="currentColor"
              floodOpacity="0.25"
              className="text-orange-900 dark:text-black"
            />
          </filter>
        </defs>

        {/* Backdrop */}
        <rect
          width={VIEW_W}
          height={VIEW_H}
          fill={url("dots")}
          mask={url("grid-mask")}
        />

        {/* Ground shadow */}
        <ellipse
          cx={CENTER.x}
          cy={CENTER.y + GLOBE_R + 30}
          rx="70"
          ry="6"
          filter={url("soft")}
          className={cn(styles.fadeIn, "fill-orange-900/10 dark:fill-black/40")}
        />

        {/* VPN node: on the far side, so it sits behind the orbit and the globe */}
        <g mask={url("occlude")}>
          <g className={styles.pop} style={vars({ "--delay": "650ms" })}>
            <circle
              cx={VPN.x}
              cy={VPN.y}
              r={vpnR + 6}
              className={cn(styles.halo, "fill-orange-400/30")}
            />
            <circle
              cx={VPN.x}
              cy={VPN.y}
              r={vpnR + 4.5}
              strokeWidth="2"
              strokeLinecap="round"
              strokeDasharray="14 60"
              className="stroke-orange-500 dark:stroke-orange-400"
              opacity="0"
            >
              <animateTransform
                attributeName="transform"
                type="rotate"
                from={`0 ${f(VPN.x)} ${f(VPN.y)}`}
                to={`360 ${f(VPN.x)} ${f(VPN.y)}`}
                dur="1.1s"
                repeatCount="indefinite"
              />
              <animate
                attributeName="opacity"
                dur={CYCLE}
                begin={begin()}
                repeatCount="indefinite"
                keyTimes={SPINNER.keyTimes}
                values={SPINNER.opacity}
              />
            </circle>
            <circle
              cx={VPN.x}
              cy={VPN.y}
              r={vpnR}
              fill={url("vpn-node")}
              filter={url("lift")}
              strokeWidth="1"
              className="stroke-white/60 dark:stroke-orange-300/40"
            />
            <VpnGlyph cx={VPN.x} cy={VPN.y} size={22 * (vpnR / NODE_R)} />
          </g>
        </g>

        {/* Globe */}
        <g className={styles.fadeIn}>
          <circle
            cx={CENTER.x}
            cy={CENTER.y}
            r={GLOBE_R}
            fill={url("globe")}
            className="stroke-orange-200 dark:stroke-zinc-600"
            strokeWidth="1"
          />
          <g
            clipPath={url("globe-clip")}
            className="stroke-orange-400/35 dark:stroke-zinc-400/25"
            strokeWidth="0.9"
          >
            {LATITUDES.map((lat) => (
              <ellipse
                key={lat.cy}
                cx={CENTER.x}
                cy={lat.cy}
                rx={lat.rx}
                ry={lat.ry}
              />
            ))}
            {MERIDIANS.map((meridian) => (
              <path
                key={meridian.delay}
                d={`M${CENTER.x} ${CENTER.y - GLOBE_R} A${GLOBE_R} ${GLOBE_R} 0 0 1 ${CENTER.x} ${CENTER.y + GLOBE_R}`}
                className={styles.meridian}
                style={vars({ "--s": meridian.s, "--delay": meridian.delay })}
              />
            ))}
          </g>
          <circle cx={CENTER.x} cy={CENTER.y} r={GLOBE_R} fill={url("shade")} />
          <ellipse
            cx={CENTER.x - 14}
            cy={CENTER.y - 19}
            rx="12"
            ry="6.5"
            transform={`rotate(-30 ${CENTER.x - 14} ${CENTER.y - 19})`}
            filter={url("soft")}
            className="fill-white/80 dark:fill-white/15"
          />
        </g>

        {/* Orbit: glow, line and slow-moving dust, all hidden behind the globe */}
        <g mask={url("occlude")}>
          <g mask={url("draw-mask")}>
            <path
              d={ORBIT_PATH}
              stroke={url("orbit")}
              strokeWidth="6"
              opacity="0.18"
            />
            <path d={ORBIT_PATH} stroke={url("orbit")} strokeWidth="1.5" />
            <path
              d={ORBIT_PATH}
              stroke={url("orbit")}
              strokeWidth="1.5"
              strokeDasharray="0.1 9"
              strokeLinecap="round"
              className={styles.drift}
            />
          </g>
        </g>

        {/* Traffic */}
        <Packet
          timeline={SEND}
          mask={url("occlude")}
          coreClassName="fill-orange-500 dark:fill-orange-400"
          glowClassName="fill-orange-400/30 dark:fill-orange-400/25"
        />
        <Packet
          timeline={RECEIVE}
          mask={url("occlude")}
          coreClassName="fill-orange-300 dark:fill-orange-200"
          glowClassName="fill-orange-300/30 dark:fill-orange-200/25"
        />

        {/* Phone */}
        <g className={styles.pop} style={vars({ "--delay": "150ms" })}>
          <ArrivalPing point={PHONE} at={0.92} className="stroke-orange-400" />
          <circle
            cx={PHONE.x}
            cy={PHONE.y}
            r={phoneR}
            fill={url("node")}
            filter={url("lift")}
            strokeWidth="1.25"
            className="stroke-orange-200 dark:stroke-zinc-700"
          />
          <g className={UPRIGHT}>
            <Smartphone
              x={PHONE.x - 9}
              y={PHONE.y - 9}
              width={18}
              height={18}
              strokeWidth={1.75}
              className="text-zinc-700 dark:text-foreground/80"
            />
          </g>
        </g>

        {/* Narbit server */}
        <g className={styles.pop} style={vars({ "--delay": "1000ms" })}>
          <ArrivalPing point={SERVER} at={0.56} className="stroke-orange-500" />
          <circle
            cx={SERVER.x}
            cy={SERVER.y}
            r={serverR}
            fill={url("node")}
            filter={url("lift")}
            strokeWidth="1.25"
            className="stroke-orange-200 dark:stroke-zinc-700"
          />
          <g className={UPRIGHT}>
            <Server
              x={SERVER.x - 9}
              y={SERVER.y - 9}
              width={18}
              height={18}
              strokeWidth={1.75}
              className="text-zinc-700 dark:text-foreground/80"
            />
          </g>
          <g className={UPRIGHT}>
            <circle
              cx={SERVER.x + 12}
              cy={SERVER.y - 12}
              r="6.5"
              strokeWidth="2"
              className="fill-orange-500 stroke-background"
            />
            <rect
              x={SERVER.x + 11}
              y={SERVER.y - 15.6}
              width="2"
              height="4.6"
              rx="1"
              fill="white"
            />
            <circle
              cx={SERVER.x + 12}
              cy={SERVER.y - 9.3}
              r="1.05"
              fill="white"
            />
          </g>
        </g>

        {/* Stars */}
        {STARS.map((star) => (
          <g key={star.delay} transform={`translate(${star.x} ${star.y})`}>
            <path
              d={STAR_PATH}
              className={cn(
                styles.twinkle,
                "fill-orange-400 dark:fill-orange-300"
              )}
              style={vars({ "--delay": star.delay })}
            />
          </g>
        ))}
      </svg>
    </div>
  );
}
