import React from "react";
import { cn } from "../../lib/utils";
import { BrandLogo } from "../brand/brand-logo";
import {
  designFor,
  designKeyFor,
  type GiftCardDesign,
  type GiftCardPattern,
} from "./gift-card-designs";
import { GiftCardSurface } from "./gift-card-surface";

/** Shared props of the 160×100 (card-ratio) SVG art layers. */
const ART = {
  className: "gcv-layer",
  viewBox: "0 0 160 100",
  preserveAspectRatio: "xMidYMid slice",
} as const;

/** Stagger for hover-only art: read by `--d` in gift-card.css. */
function delay(ms: number): React.CSSProperties {
  return { "--d": `${ms}ms` } as React.CSSProperties;
}

/**
 * Decorative art per pattern. Pure SVG/CSS, sits under the content.
 *
 * `gcv-fx*` elements are the hover signature: hidden at rest, revealed (with
 * `--d` stagger) while the card is hovered or focused. `gcv-base-out` art
 * steps aside for them. Motion lives in gift-card.css.
 */
function PatternLayer({ design }: { design: GiftCardDesign }) {
  const a = design.accent;
  const p: GiftCardPattern = design.pattern;
  switch (p) {
    case "ps-shapes":
      // Outline shapes at rest; on hover they pop back in full colour.
      return (
        <>
          <div className="gcv-layer">
            <div className="gcv-fx gcv-ps-burst" />
          </div>
          <svg {...ART}>
            <g
              className="gcv-base-out"
              fill="none"
              stroke={a}
              strokeWidth="2.2"
            >
              <path className="gcv-drift" d="M118 14 l10 17 h-20 z" />
              <circle className="gcv-drift-slow" cx="142" cy="44" r="8" />
              <path className="gcv-drift" d="M104 58 l12 12 M116 58 l-12 12" />
              <rect
                className="gcv-drift-slow"
                x="128"
                y="68"
                width="14"
                height="14"
                rx="1"
              />
            </g>
            <g
              fill="none"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              {[
                {
                  at: "translate(118 25)",
                  color: "#3ddbc0",
                  shape: <path d="M0 -11 L10 6 H-10 Z" />,
                },
                {
                  at: "translate(142 44)",
                  color: "#ff5a6e",
                  shape: <circle r="8" />,
                },
                {
                  at: "translate(110 64)",
                  color: "#9cc0ff",
                  shape: <path d="M-6 -6 L6 6 M6 -6 L-6 6" />,
                },
                {
                  at: "translate(135 75)",
                  color: "#ff9ee0",
                  shape: <rect x="-7" y="-7" width="14" height="14" rx="1.5" />,
                },
              ].map(({ at, color, shape }, i) => (
                <g key={at} transform={at} stroke={color}>
                  <g className="gcv-ps-bob" style={delay(i * 400)}>
                    <g className="gcv-fx gcv-fx-pop" style={delay(i * 70)}>
                      {shape}
                    </g>
                  </g>
                </g>
              ))}
            </g>
          </svg>
        </>
      );
    case "orb":
      // Xbox: console "power on" — a bright core and expanding rings.
      return (
        <div className="gcv-layer">
          <div
            className="gcv-pulse blur-2xl absolute -top-[30%] -right-[15%] aspect-square w-[70%] rounded-full"
            style={{
              background: `radial-gradient(circle, ${a}, transparent 70%)`,
            }}
          />
          <div className="gcv-base-out border-white/10 absolute -right-[10%] -bottom-[45%] aspect-square w-[75%] rounded-full border-[10px]" />
          <div className="gcv-fx gcv-xbox-boot">
            <span className="gcv-xbox-core" />
            {[0, 700, 1400].map((ms) => (
              <span
                key={ms}
                className="gcv-xbox-ripple"
                style={{ animationDelay: `${ms}ms` }}
              />
            ))}
          </div>
        </div>
      );
    case "streak":
      // Steam: streaks speed up and the vent lets off steam.
      return (
        <div className="gcv-layer">
          <div
            className="gcv-slide gcv-steam-streak absolute top-[18%] -right-[10%] h-[2px] w-[80%] rotate-[-14deg] blur-[1px]"
            style={{ background: `linear-gradient(90deg, transparent, ${a})` }}
          />
          <div
            className="gcv-slide gcv-steam-streak absolute top-[34%] -right-[20%] h-px w-[70%] rotate-[-14deg]"
            style={{
              background: `linear-gradient(90deg, transparent, ${a})`,
              animationDelay: "-3s",
            }}
          />
          <div className="blur-xl absolute -right-[12%] -bottom-[30%] aspect-square w-[55%] rounded-full bg-[#66c0f4]/10" />
          <div className="gcv-fx gcv-steam-vent">
            {[
              { left: "60%", width: "24%", ms: 0 },
              { left: "74%", width: "30%", ms: 550 },
              { left: "84%", width: "20%", ms: 1100 },
              { left: "66%", width: "26%", ms: 1650 },
              { left: "80%", width: "22%", ms: 2200 },
            ].map(({ left, width, ms }) => (
              <span
                key={ms}
                className="gcv-steam-puff"
                style={{ left, width, animationDelay: `${ms}ms` }}
              />
            ))}
          </div>
        </div>
      );
    case "pill":
      // Nintendo: a racetrack at rest; on hover a console snaps together.
      return (
        <>
          <div className="gcv-layer">
            <div className="bg-white/10 absolute -bottom-[18%] -left-[8%] aspect-square w-[40%] rounded-full" />
          </div>
          <svg {...ART}>
            <rect
              className="gcv-base-out gcv-float"
              x="98"
              y="35"
              width="54"
              height="26"
              rx="13"
              fill="none"
              stroke={a}
              strokeWidth="3.5"
            />
            <g className="gcv-ns-console">
              <g className="gcv-fx gcv-ns-screen">
                <rect
                  x="106"
                  y="36"
                  width="36"
                  height="24"
                  rx="1.5"
                  fill="#202124"
                />
                <g className="gcv-ns-light">
                  <rect
                    x="108"
                    y="38"
                    width="32"
                    height="20"
                    rx="1"
                    fill="#f6f6f6"
                  />
                  <path
                    d="M119.5 45 H128.5 L129.5 54 H118.5 Z"
                    fill="#e60012"
                  />
                  <path
                    d="M121.5 45 V43.6 a2.5 2.5 0 0 1 5 0 V45"
                    fill="none"
                    stroke="#e60012"
                    strokeWidth="1.2"
                  />
                </g>
              </g>
              <g className="gcv-fx gcv-ns-con-l">
                <path
                  d="M106 36 H102 a5 5 0 0 0 -5 5 V55 a5 5 0 0 0 5 5 H106 Z"
                  fill="#00c3e3"
                  stroke="#fff"
                  strokeWidth="0.8"
                />
                <circle cx="101.5" cy="43" r="1.8" fill="#1f2937" />
              </g>
              <g className="gcv-fx gcv-ns-con-r" style={delay(60)}>
                <path
                  d="M142 36 H146 a5 5 0 0 1 5 5 V55 a5 5 0 0 1 -5 5 H142 Z"
                  fill="#ff4554"
                  stroke="#fff"
                  strokeWidth="0.8"
                />
                <g fill="#1f2937">
                  <circle cx="146.5" cy="41" r="1" />
                  <circle cx="146.5" cy="45" r="1" />
                  <circle cx="144.5" cy="43" r="1" />
                  <circle cx="148.5" cy="43" r="1" />
                  <circle cx="146.5" cy="52" r="1.8" />
                </g>
              </g>
            </g>
          </svg>
        </>
      );
    case "hazard":
      // PUBG: the tape rolls and a scope swings in and locks on.
      return (
        <>
          <div className="gcv-layer">
            <div
              className="gcv-pubg-tape absolute -top-[6%] -right-[20%] h-[34%] w-[80%] rotate-[24deg]"
              style={{
                background: `repeating-linear-gradient(90deg, ${a} 0 10px, transparent 10px 20px)`,
                opacity: 0.85,
              }}
            />
            <div className="bg-black/10 absolute -bottom-[25%] -left-[10%] aspect-square w-[45%] rounded-full" />
          </div>
          <svg {...ART}>
            <g transform="translate(128 58)" stroke="#111" fill="none">
              <g className="gcv-fx gcv-pubg-scope">
                <circle r="15" strokeWidth="1.6" />
                <circle
                  r="9"
                  strokeWidth="0.8"
                  strokeDasharray="2 2"
                  opacity="0.7"
                />
                <path
                  d="M0 -21 V-11 M0 11 V21 M-21 0 H-11 M11 0 H21"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </g>
              <path
                className="gcv-fx gcv-pubg-brackets"
                style={delay(320)}
                d="M-20 -13 V-20 H-13 M13 -20 H20 V-13 M20 13 V20 H13 M-13 20 H-20 V13"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              <circle
                className="gcv-fx gcv-pubg-dot"
                style={delay(500)}
                r="1.9"
                fill="#e53935"
                stroke="none"
              />
            </g>
          </svg>
        </>
      );
    case "storm":
      // Fortnite: lightning flash, the storm circle closes in.
      return (
        <>
          <div className="gcv-layer">
            <div className="gcv-fx gcv-fn-tint" />
          </div>
          <svg {...ART}>
            <circle cx="150" cy="-10" r="60" fill="#fff" opacity="0.06" />
            <g transform="translate(129 47)">
              <circle
                className="gcv-fx gcv-fn-storm"
                r="34"
                fill="none"
                stroke="#e2a4ff"
                strokeWidth="1.8"
                strokeDasharray="5 3"
              />
            </g>
            <path
              className="gcv-float gcv-fn-bolt"
              d="M128 8 L112 46 H126 L114 86 L146 36 H130 L142 8 Z"
              fill={a}
            />
            <g fill="#fff" className="gcv-pulse">
              <circle cx="100" cy="20" r="1.4" />
              <circle cx="92" cy="58" r="1" />
              <circle cx="150" cy="70" r="1.6" />
            </g>
            <g fill="#fff">
              {[
                [104, 36, 1.2],
                [154, 24, 1],
                [98, 78, 1.4],
                [156, 88, 1],
              ].map(([x, y, r], i) => (
                <g key={i} transform={`translate(${x} ${y})`}>
                  <circle
                    className="gcv-fx gcv-fx-pop"
                    style={delay(200 + i * 90)}
                    r={r}
                  />
                </g>
              ))}
            </g>
          </svg>
          <div className="gcv-layer">
            <div className="gcv-fn-flash" />
          </div>
        </>
      );
    case "iridescent":
      // Apple: the colour field blooms and a holographic foil follows the pointer.
      return (
        <div className="gcv-layer">
          <div
            className="gcv-hue gcv-apple-blob blur-2xl absolute -top-[40%] -right-[25%] aspect-square w-[85%] rounded-full opacity-80"
            style={{
              background:
                "conic-gradient(from 90deg,#ff6ec7,#ffb86b,#fff36b,#6bffb8,#6bc7ff,#a76bff,#ff6ec7)",
            }}
          />
          <div className="gcv-fx gcv-apple-blob2" />
          <div className="inset-0 absolute bg-[radial-gradient(80%_60%_at_20%_100%,rgba(255,255,255,0.9),transparent_70%)]" />
          <div className="gcv-fx gcv-holo" />
        </div>
      );
    case "play-corner":
      // Google Play: the four pieces of the mark spring apart, confetti pops.
      return (
        <>
          <div className="gcv-layer">
            <div className="gcv-fx gcv-gp-aura" />
          </div>
          <svg {...ART}>
            <circle cx="160" cy="100" r="44" fill="#4285f4" opacity="0.06" />
            <g transform="translate(116 34)">
              <g className="gcv-float">
                <g className="gcv-gp-play">
                  <path d="M0 0 L26 15 L0 30 Z" fill="#00a0ff" opacity="0.95" />
                  <path
                    className="gcv-gp-g"
                    d="M0 0 L18 10 L0 15 Z"
                    fill="#00d26a"
                  />
                  <path
                    className="gcv-gp-r"
                    d="M0 30 L18 20 L0 15 Z"
                    fill="#ff3a44"
                  />
                  <path
                    className="gcv-gp-y"
                    d="M18 10 L26 15 L18 20 L12 15 Z"
                    fill="#ffd400"
                  />
                </g>
              </g>
            </g>
            {[
              [104, 26, 2, "#00a0ff"],
              [150, 26, 1.6, "#ff3a44"],
              [154, 58, 2.2, "#ffd400"],
              [106, 74, 1.8, "#00d26a"],
              [140, 80, 1.5, "#00a0ff"],
              [98, 50, 1.4, "#ff3a44"],
            ].map(([x, y, r, fill], i) => (
              <g key={i} transform={`translate(${x} ${y})`}>
                <circle
                  className="gcv-fx gcv-fx-pop"
                  style={delay(120 + i * 60)}
                  r={r}
                  fill={fill as string}
                />
              </g>
            ))}
          </svg>
        </>
      );
    case "ribbon":
      // Netflix: the ribbon gives way to the intro's spectrum of light bars.
      return (
        <svg {...ART}>
          <path
            className="gcv-slide gcv-nf-ribbon"
            d="M60 110 C 110 70, 120 40, 170 -10 L 182 -4 C 136 46, 124 78, 78 116 Z"
            fill={a}
          />
          <g>
            {[
              "#e50914",
              "#ff2d55",
              "#b20710",
              "#ff6b6b",
              "#c11e5c",
              "#7b2ff7",
              "#e50914",
              "#ff3d7f",
              "#4b6bff",
              "#e50914",
              "#ff9a3c",
              "#b20710",
              "#ff2d55",
            ].map((fill, i) => (
              <rect
                key={i}
                className="gcv-fx gcv-nf-bar"
                style={delay(i * 35)}
                x={96 + i * 5}
                y="0"
                width="3.2"
                height="100"
                fill={fill}
              />
            ))}
          </g>
        </svg>
      );
    case "smile":
      // Amazon: the smile redraws a→z and a parcel drops in.
      return (
        <svg {...ART}>
          <circle cx="150" cy="-6" r="40" fill={a} opacity="0.08" />
          <g transform="translate(124 42)">
            <g className="gcv-fx gcv-amz-parcel" style={delay(120)}>
              <rect
                x="-12"
                y="-9"
                width="24"
                height="18"
                rx="2"
                fill="#c48a53"
              />
              <path d="M-12 -3 H12" stroke="#a8713f" strokeWidth="1" />
              <rect x="-3" y="-9" width="6" height="6" fill="#e9c79e" />
              <path
                d="M-6 3 Q0 7 6 3"
                fill="none"
                stroke="#232f3e"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
            </g>
          </g>
          <g
            fill="none"
            stroke={a}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path
              className="gcv-amz-smile"
              pathLength={100}
              d="M84 68 C 104 82, 132 82, 150 68"
              strokeWidth="5"
            />
            <path
              className="gcv-amz-tip"
              d="M142 67.4 L150.6 67.6 L149 75.6"
              strokeWidth="4"
            />
          </g>
        </svg>
      );
    case "bloom":
      // OpenAI: an abstract six-petal bloom that turns and lights up.
      return (
        <>
          <div className="gcv-layer">
            <div className="gcv-fx gcv-ai-glow">
              <div className="gcv-ai-aurora" />
            </div>
          </div>
          <svg {...ART}>
            <g transform="translate(128 50)">
              <g className="gcv-ai-bloom" strokeWidth="1.3" fill="none">
                <g className="gcv-ai-spin">
                  {[0, 60, 120, 180, 240, 300].map((deg) => (
                    <rect
                      key={deg}
                      x="-7"
                      y="-26"
                      width="14"
                      height="26"
                      rx="7"
                      transform={`rotate(${deg})`}
                    />
                  ))}
                </g>
              </g>
              <circle
                className="gcv-fx gcv-fx-pop gcv-ai-core"
                r="3"
                fill={a}
              />
              <g className="gcv-fx gcv-ai-orbit" style={delay(250)}>
                <circle r="34" fill="none" />
                <circle cy="-34" r="1.8" fill="#fff" />
              </g>
            </g>
          </svg>
        </>
      );
    case "live":
      // Twitch: goes LIVE, chat starts scrolling.
      return (
        <svg {...ART}>
          <g className="gcv-base-out" fill="none" stroke={a} strokeWidth="1.6">
            <path d="M112 20 h24 a3 3 0 0 1 3 3 v10 a3 3 0 0 1 -3 3 h-15 l-5 5 v-5 h-4 a3 3 0 0 1 -3 -3 v-10 a3 3 0 0 1 3 -3 z" />
            <path d="M128 52 h22 a3 3 0 0 1 3 3 v9 a3 3 0 0 1 -3 3 h-4 v5 l-5 -5 h-13 a3 3 0 0 1 -3 -3 v-9 a3 3 0 0 1 3 -3 z" />
          </g>
          <g className="gcv-fx">
            {[
              { ms: 0, chip: "#00f593" },
              { ms: 1000, chip: "#ffca5f" },
              { ms: 2000, chip: "#ff6ad5" },
            ].map(({ ms, chip }) => (
              <g key={ms} transform="translate(122 0)">
                <g className="gcv-tw-msg" style={{ animationDelay: `${ms}ms` }}>
                  <rect
                    width="34"
                    height="10"
                    rx="3"
                    fill="#fff"
                    opacity="0.94"
                  />
                  <rect x="3" y="3" width="7" height="4" rx="2" fill={chip} />
                  <rect
                    x="12"
                    y="4"
                    width="18"
                    height="2"
                    rx="1"
                    fill="#18181b"
                    opacity="0.3"
                  />
                </g>
              </g>
            ))}
          </g>
          <g transform="translate(92 42)">
            <g className="gcv-fx gcv-fx-pop">
              <rect width="27" height="11" rx="2.5" fill="#eb0400" />
              <circle
                className="gcv-tw-dot"
                cx="5.5"
                cy="5.5"
                r="2"
                fill="#fff"
              />
              <text
                x="10"
                y="8.2"
                fill="#fff"
                fontSize="6.4"
                fontWeight="800"
                letterSpacing="0.4"
              >
                LIVE
              </text>
            </g>
          </g>
        </svg>
      );
    case "speed":
      // EA: the stripes lunge forward and speed lines rush past.
      return (
        <>
          <div className="gcv-layer">
            <div className="gcv-fx gcv-ea-glow" />
            <div className="gcv-fx gcv-ea-rush">
              {[
                { top: "18%", width: "34%", ms: 0 },
                { top: "30%", width: "46%", ms: 320 },
                { top: "44%", width: "28%", ms: 140 },
                { top: "57%", width: "40%", ms: 520 },
                { top: "70%", width: "32%", ms: 260 },
                { top: "82%", width: "44%", ms: 640 },
              ].map(({ top, width, ms }) => (
                <span
                  key={top}
                  className="gcv-ea-line"
                  style={{ top, width, animationDelay: `${ms}ms` }}
                />
              ))}
            </div>
          </div>
          <svg {...ART}>
            <polygon
              className="gcv-ea-bar"
              style={delay(0)}
              points="114,34 158,34 154,43 110,43"
              fill={a}
            />
            <polygon
              className="gcv-ea-bar"
              style={delay(60)}
              points="120,47 162,47 158,56 116,56"
              fill="#fff"
              opacity="0.88"
            />
            <polygon
              className="gcv-ea-bar"
              style={delay(120)}
              points="108,60 152,60 148,69 104,69"
              fill={a}
              opacity="0.6"
            />
          </svg>
        </>
      );
    case "tilted-squares":
      return (
        <svg
          className="gcv-layer"
          viewBox="0 0 160 100"
          preserveAspectRatio="xMidYMid slice"
        >
          <g transform="rotate(15 129 27)">
            <rect
              className="gcv-drift"
              x="112"
              y="10"
              width="34"
              height="34"
              fill={a}
              opacity="0.9"
            />
          </g>
          <g transform="rotate(15 134 68)">
            <rect
              className="gcv-drift-slow"
              x="124"
              y="58"
              width="20"
              height="20"
              fill="#fff"
              opacity="0.12"
            />
          </g>
          <rect
            x="96"
            y="44"
            width="12"
            height="12"
            fill="#fff"
            opacity="0.18"
            transform="rotate(15 102 50)"
          />
        </svg>
      );
    case "circuit":
      return (
        <svg
          className="gcv-layer"
          viewBox="0 0 160 100"
          preserveAspectRatio="xMidYMid slice"
        >
          <g fill="none" stroke={a} strokeWidth="1.2" opacity="0.85">
            <path className="gcv-dash" d="M160 22 H128 L118 32 H96" />
            <path
              className="gcv-dash"
              style={{ animationDelay: "600ms" }}
              d="M160 46 H136 L126 56 H104 L96 64"
            />
            <path
              className="gcv-dash"
              style={{ animationDelay: "1200ms" }}
              d="M160 74 H140 L132 82 H112"
            />
          </g>
          <g fill={a} className="gcv-pulse">
            <circle cx="96" cy="32" r="2" />
            <circle cx="96" cy="64" r="2" />
            <circle cx="112" cy="82" r="2" />
          </g>
        </svg>
      );
    case "slashes":
      return (
        <svg
          className="gcv-layer"
          viewBox="0 0 160 100"
          preserveAspectRatio="xMidYMid slice"
        >
          <polygon
            className="gcv-slide"
            points="108,0 134,0 98,100 72,100"
            fill={a}
            opacity="0.95"
          />
          <polygon
            points="140,0 150,0 114,100 104,100"
            fill={a}
            opacity="0.45"
          />
          <polygon
            points="156,0 160,0 124,100 120,100"
            fill="#ece8e1"
            opacity="0.2"
          />
        </svg>
      );
    case "rings":
      return (
        <svg
          className="gcv-layer"
          viewBox="0 0 160 100"
          preserveAspectRatio="xMidYMid slice"
        >
          <g fill="none" stroke={a} className="gcv-spin">
            <circle
              cx="132"
              cy="50"
              r="22"
              strokeWidth="1.5"
              strokeDasharray="6 5"
            />
            <circle
              cx="132"
              cy="50"
              r="36"
              strokeWidth="1"
              strokeDasharray="2 6"
            />
            <circle cx="132" cy="50" r="50" strokeWidth="0.8" />
          </g>
        </svg>
      );
    case "waves":
      return (
        <svg
          className="gcv-layer"
          viewBox="0 0 160 100"
          preserveAspectRatio="xMidYMid slice"
        >
          <g fill="none" stroke={a} strokeLinecap="round" className="gcv-pulse">
            <path d="M104 36 C 120 28, 140 28, 156 36" strokeWidth="5" />
            <path d="M108 50 C 122 44, 138 44, 152 50" strokeWidth="4" />
            <path d="M112 62 C 124 58, 136 58, 148 62" strokeWidth="3" />
          </g>
        </svg>
      );
    case "route":
      return (
        <svg
          className="gcv-layer"
          viewBox="0 0 160 100"
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            <pattern
              id="gcv-grid"
              width="10"
              height="10"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M10 0 H0 V10"
                fill="none"
                stroke="#fff"
                strokeOpacity="0.07"
                strokeWidth="0.6"
              />
            </pattern>
          </defs>
          <rect width="160" height="100" fill="url(#gcv-grid)" />
          <path
            className="gcv-dash"
            d="M96 84 V60 H124 V30 H150"
            fill="none"
            stroke={a}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <circle cx="96" cy="84" r="3" fill="#fff" />
          <rect x="146" y="26" width="8" height="8" fill={a} />
        </svg>
      );
    case "blobs":
      return (
        <div className="gcv-layer">
          <div className="gcv-drift bg-white/20 absolute -top-[30%] -right-[10%] aspect-square w-[55%] rounded-[45%_55%_60%_40%] blur-[2px]" />
          <div className="gcv-drift-slow bg-white/10 absolute right-[20%] -bottom-[35%] aspect-square w-[45%] rounded-[60%_40%_45%_55%]" />
        </div>
      );
  }
}

/** `US` → 🇺🇸 (regional indicator symbols). */
export function regionFlag(code: string): string {
  if (!/^[A-Za-z]{2}$/.test(code)) return "";
  return String.fromCodePoint(
    ...code
      .toUpperCase()
      .split("")
      .map((c) => 0x1f1e6 + c.charCodeAt(0) - 65)
  );
}

export interface GiftCardVisualProps {
  brandId: string;
  /** Fallback label when the brand has no design entry. */
  brandName?: string;
  /** Emoji flag; derived from `regionCode` when omitted. */
  flag?: string;
  /**
   * Flag artwork, drawn in place of the emoji when given: emoji flags differ
   * between systems and are missing on Windows.
   */
  flagSrc?: string;
  regionCode?: string;
  /** Formatted amount (e.g. `₺500`) or range (`$10 – $100`). */
  amount?: string;
  size?: "sm" | "md" | "lg";
  /**
   * Hover lift, sheen, mouse-follow tilt and the brand's hover signature
   * (see gift-card.css). Without it the art stays calm.
   */
  interactive?: boolean;
  /** Hold the hovered state (selected tile, demos). */
  active?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Branded gift card face: surface + pattern + logo/wordmark, region flag and
 * the amount. `sm` is a 44px badge (logo only) for lists.
 */
export function GiftCardVisual({
  brandId,
  brandName,
  flag,
  flagSrc,
  regionCode,
  amount,
  size = "md",
  interactive = false,
  active = false,
  className,
  style,
}: GiftCardVisualProps) {
  const d = designFor(brandId);
  const brandKey = designKeyFor(brandId) ?? "fallback";
  const ink = d.ink === "light" ? "text-white" : "text-neutral-900";
  const vars = { "--gcv-glow": d.glow } as React.CSSProperties;
  const wordmark =
    d.wordmark === "Gift Card" && brandName ? brandName : d.wordmark;

  if (size === "sm") {
    return (
      <div
        aria-hidden
        className={cn(
          "gcv size-11 max-h-11 max-w-11 rounded-xl flex shrink-0 items-center justify-center",
          ink,
          className
        )}
        data-size="sm"
        data-brand={brandKey}
        style={{ ...style, background: d.surface, aspectRatio: "1" }}
      >
        <PatternLayer design={d} />
        {d.logo ? (
          <BrandLogo brand={d.logo} className="gcv-badge-logo relative z-1" />
        ) : (
          <span
            className={cn(
              "relative z-1 text-[9px] leading-none",
              d.wordmarkClassName
            )}
            dir="ltr"
          >
            {wordmark.slice(0, 4)}
          </span>
        )}
      </div>
    );
  }

  return (
    <GiftCardSurface
      tilt={interactive}
      aria-hidden
      className={cn("gcv", ink, className)}
      data-size={size}
      data-brand={brandKey}
      data-interactive={interactive ? "true" : undefined}
      data-active={active ? "true" : undefined}
      data-hero={size === "lg" ? "true" : undefined}
      style={{ ...vars, ...style, background: d.surface }}
      dir="ltr"
    >
      <PatternLayer design={d} />
      {/* Padding lives here: `.gcv` is the size container, so its own cqw
          units would resolve against the page, not the card. */}
      <div className="gcv-content relative z-1 flex h-full flex-col justify-between p-[6cqw]">
        <div className="gap-2 relative z-1 flex items-start justify-between">
          <div className="min-w-0 flex items-center gap-[2.5cqw]">
            {d.logo && <BrandLogo brand={d.logo} className="gcv-logo" />}
            {(!d.logo || size === "lg") && (
              <span
                className={cn("gcv-wordmark truncate", d.wordmarkClassName)}
              >
                {wordmark}
              </span>
            )}
          </div>
          {regionCode && (
            <span
              className={cn(
                "gcv-flag gap-1 font-bold backdrop-blur-sm flex shrink-0 items-center rounded-full px-[2.4cqw] py-[0.8cqw]",
                d.ink === "light" ? "bg-black/25" : "bg-white/70"
              )}
            >
              {flagSrc ? (
                // eslint-disable-next-line @next/next/no-img-element -- a small static SVG: nothing for the image optimizer to do
                <img
                  src={flagSrc}
                  alt=""
                  decoding="async"
                  draggable={false}
                  className="gcv-flag-art"
                />
              ) : (
                <span className="leading-none">
                  {flag ?? regionFlag(regionCode)}
                </span>
              )}
              {regionCode}
            </span>
          )}
        </div>

        <div className="gap-2 relative z-[1] flex items-end justify-between">
          {amount ? (
            <span
              key={amount}
              className="gcv-amount gcv-pop font-black"
              data-size={amount.includes("–") ? "sm" : undefined}
            >
              {amount}
            </span>
          ) : (
            <span />
          )}
          <span className="gcv-caption font-semibold tracking-[0.18em] uppercase opacity-70">
            Gift card
          </span>
        </div>
      </div>
    </GiftCardSurface>
  );
}
