import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { ACCENT, INTER_TIGHT, SERIF } from "../Capitaliano/brand";
import { ITALY_PATH, ITALY_VIEWBOX } from "../Voices/italy";
import { WORDS } from "./v4-words";

// «12-й год», v4: the user's own narration (Gemini Notebook video) with a new
// picture in the Capitaliano story identity: cream with mint swooshes, beige
// pill tags, black Inter Tight headlines with a red Disruptors Script word,
// green pill buttons, the wordmark and the 3D mascot Marco.
// 1080×1920, safe zone: content y 250–1420, x 70–1010.

const G = "rgb(47,141,79)";
const DG = "#1B5E34";
const R = "#D9434B";
const P = "#FDE6E6";
const M = "#A3D9B1";
const INK = "#161616";
const CREAM = "#FFFCF9";
const BEIGE = "#F1E7D8";
const NIGHT = "#123321";

export const V4_DURATION = 2247; // 74.9 s at 30 fps
const FPS = 30;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const OUT = Easing.bezier(0.16, 1, 0.3, 1);
const BACK = Easing.out(Easing.back(1.7));

const ease = (t: number, s: number, d = 0.6) => interpolate(t, [s, s + d], [0, 1], { ...clamp, easing: OUT });
const bounce = (t: number, s: number, d = 0.55) => interpolate(t, [s, s + d], [0, 1], { ...clamp, easing: BACK });

// ---------- scenes ----------
type Theme = "mint" | "pink" | "grid" | "fresh" | "cream" | "night" | "fest";
type Scene = { s: number; e: number; theme: Theme };
const SC: Record<string, Scene> = {
  dream: { s: 0, e: 7.3, theme: "mint" },
  catch: { s: 7.3, e: 12.7, theme: "pink" },
  need: { s: 12.7, e: 18.4, theme: "grid" },
  gap: { s: 18.4, e: 26.2, theme: "grid" },
  bridge: { s: 26.2, e: 34.3, theme: "fresh" },
  gives: { s: 34.3, e: 43.1, theme: "cream" },
  academy: { s: 43.1, e: 50.4, theme: "night" },
  value: { s: 50.4, e: 62.1, theme: "night" },
  chance: { s: 62.1, e: 75, theme: "fest" },
};
const ORDER = Object.keys(SC);

// local visibility of a scene: fade in over 0.35 s, out over 0.3 s
const vis = (t: number, sc: Scene) =>
  Math.min(interpolate(t, [sc.s - 0.05, sc.s + 0.3], [0, 1], clamp), interpolate(t, [sc.e - 0.3, sc.e], [1, 0], clamp));

// ---------- primitives ----------
const Pill: React.FC<{ k: number; bg?: string; c?: string; s?: number; children: React.ReactNode }> = ({ k, bg = BEIGE, c = INK, s = 40, children }) => (
  <div
    style={{
      alignSelf: "flex-start",
      display: "inline-flex",
      alignItems: "center",
      gap: 14,
      padding: `${s * 0.42}px ${s * 0.9}px`,
      borderRadius: 999,
      background: bg,
      color: c,
      fontFamily: INTER_TIGHT,
      fontWeight: 500,
      fontSize: s,
      letterSpacing: "-0.01em",
      opacity: k,
      transform: `translateY(${(1 - k) * 24}px)`,
    }}
  >
    {children}
  </div>
);

const Big: React.FC<{ k: number; s?: number; c?: string; w?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ k, s = 128, c = INK, w = 800, children, style }) => (
  <div style={{ overflow: "hidden", padding: "0.04em 0.06em 0.08em" }}>
    <div
      style={{
        fontFamily: INTER_TIGHT,
        fontWeight: w,
        fontSize: s,
        lineHeight: 1.0,
        letterSpacing: "-0.045em",
        color: c,
        transform: `translateY(${(1 - k) * 105}%)`,
        ...style,
      }}
    >
      {children}
    </div>
  </div>
);

// red Disruptors Script accent, revealed left to right like handwriting
const Script: React.FC<{ k: number; s?: number; c?: string; rot?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ k, s = 150, c = R, rot = -4, style, children }) => (
  <div
    style={{
      fontFamily: ACCENT,
      fontSize: s,
      lineHeight: 1.15,
      color: c,
      whiteSpace: "nowrap",
      transform: `rotate(${rot}deg)`,
      clipPath: `inset(-30% ${100 - k * 100}% -40% -10%)`,
      padding: "0 0.12em",
      ...style,
    }}
  >
    {children}
  </div>
);

const Body: React.FC<{ k: number; s?: number; c?: string; children: React.ReactNode; style?: React.CSSProperties }> = ({ k, s = 48, c = INK, children, style }) => (
  <div style={{ fontFamily: INTER_TIGHT, fontWeight: 400, fontSize: s, lineHeight: 1.25, letterSpacing: "-0.02em", color: c, opacity: k, transform: `translateY(${(1 - k) * 20}px)`, ...style }}>{children}</div>
);

const GreenButton: React.FC<{ k: number; children: React.ReactNode }> = ({ k, children }) => (
  <div
    style={{
      alignSelf: "flex-start",
      padding: "30px 56px",
      borderRadius: 999,
      background: G,
      color: "#fff",
      fontFamily: INTER_TIGHT,
      fontWeight: 700,
      fontSize: 50,
      letterSpacing: "-0.02em",
      boxShadow: "0 18px 40px rgba(47,141,79,0.35)",
      opacity: Math.min(1, k * 2),
      transform: `scale(${0.6 + 0.4 * k})`,
      transformOrigin: "left center",
    }}
  >
    {children}
  </div>
);

const Marco: React.FC<{ pose: string; h: number; k: number; style?: React.CSSProperties; float?: number; t: number }> = ({ pose, h, k, style, float = 10, t }) => (
  <Img
    src={staticFile(`marco/${pose}.png`)}
    style={{
      position: "absolute",
      height: h,
      opacity: Math.min(1, k * 2),
      transform: `translateY(${(1 - k) * 120 + Math.sin(t * 2.2) * float}px) scale(${0.85 + 0.15 * k})`,
      transformOrigin: "bottom center",
      filter: "drop-shadow(0 30px 30px rgba(30,30,30,0.18))",
      ...style,
    }}
  />
);

// soft 3D-ish sparkle rays, as around the envelope in the story slides
const Rays: React.FC<{ k: number; size: number; c?: string; style?: React.CSSProperties }> = ({ k, size, c = "#F5C33B", style }) => (
  <svg width={size} height={size} viewBox="-50 -50 100 100" style={{ position: "absolute", overflow: "visible", ...style }}>
    {[-60, -30, 0, 30, 60].map((a, i) => {
      const kk = interpolate(k, [i * 0.08, i * 0.08 + 0.5], [0, 1], clamp);
      return (
        <line
          key={a}
          x1={0}
          y1={-30}
          x2={0}
          y2={-30 - 16 * kk}
          stroke={c}
          strokeWidth={6}
          strokeLinecap="round"
          transform={`rotate(${a})`}
          opacity={kk}
        />
      );
    })}
  </svg>
);

// ---------- background ----------
const THEME: Record<Theme, { bg: string; swoosh: string; dots: string; grid?: boolean }> = {
  mint: { bg: CREAM, swoosh: M, dots: "rgba(30,30,30,0.07)" },
  pink: { bg: "#FFF7F5", swoosh: "#F6C9C9", dots: "rgba(217,67,75,0.08)" },
  grid: { bg: "#FFFDF8", swoosh: BEIGE, dots: "rgba(30,30,30,0.06)", grid: true },
  fresh: { bg: "#F3FAF4", swoosh: M, dots: "rgba(47,141,79,0.09)" },
  cream: { bg: CREAM, swoosh: "#F3D9C2", dots: "rgba(30,30,30,0.07)" },
  night: { bg: NIGHT, swoosh: "rgba(163,217,177,0.22)", dots: "rgba(163,217,177,0.10)" },
  fest: { bg: CREAM, swoosh: M, dots: "rgba(30,30,30,0.07)" },
};

const Swooshes: React.FC<{ c: string; t: number; seed: number }> = ({ c, t, seed }) => {
  const d = Math.sin(t * 0.5 + seed) * 30;
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
      <path d={`M-120 ${420 + d} C 260 ${250 - d}, 620 ${620 + d}, 1220 ${330 - d}`} fill="none" stroke={c} strokeWidth={70} strokeLinecap="round" opacity={0.55} />
      <path d={`M-160 ${1560 - d} C 220 ${1320 + d}, 760 ${1780 - d}, 1240 ${1460 + d}`} fill="none" stroke={c} strokeWidth={46} strokeLinecap="round" opacity={0.45} />
      <path d={`M780 ${-60 + d} C 900 ${300 - d}, 1180 ${480 + d}, 1160 ${820}`} fill="none" stroke={c} strokeWidth={26} strokeLinecap="round" opacity={0.4} />
    </svg>
  );
};

const Backdrop: React.FC<{ theme: Theme; t: number; seed: number }> = ({ theme, t, seed }) => {
  const th = THEME[theme];
  return (
    <AbsoluteFill style={{ background: th.bg }}>
      <AbsoluteFill
        style={{
          backgroundImage: th.grid
            ? `linear-gradient(${th.dots} 2px, transparent 2px), linear-gradient(90deg, ${th.dots} 2px, transparent 2px)`
            : `radial-gradient(${th.dots} 2.6px, transparent 2.8px)`,
          backgroundSize: th.grid ? "60px 60px" : "36px 36px",
        }}
      />
      <Swooshes c={th.swoosh} t={t} seed={seed} />
      {theme === "night" && (
        <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 40%, rgba(47,141,79,0.45), transparent 60%)" }} />
      )}
    </AbsoluteFill>
  );
};

// ---------- persistent plaque (top of the safe zone) ----------
const Plaque: React.FC<{ t: number; dark: boolean }> = ({ t, dark }) => {
  const k = ease(t, 0.2, 0.8);
  return (
    <div
      style={{
        position: "absolute",
        left: 70,
        right: 70,
        top: 252,
        height: 96,
        borderRadius: 999,
        background: dark ? "rgba(255,255,255,0.08)" : "#fff",
        border: dark ? "2px solid rgba(163,217,177,0.35)" : "2px solid #EFE6DA",
        boxShadow: dark ? "none" : "0 10px 30px rgba(30,30,30,0.06)",
        display: "flex",
        alignItems: "center",
        padding: "0 18px 0 30px",
        gap: 18,
        opacity: k,
        transform: `translateY(${(1 - k) * -20}px)`,
      }}
    >
      <div style={{ background: dark ? CREAM : "transparent", borderRadius: 999, padding: dark ? "8px 18px" : 0, display: "flex" }}>
        <Img src={staticFile("logo.png")} style={{ height: dark ? 34 : 40, width: "auto" }} />
      </div>
      <div style={{ flex: 1, fontFamily: INTER_TIGHT, fontWeight: 500, fontSize: 29, letterSpacing: "-0.02em", color: dark ? CREAM : INK, lineHeight: 1.1, whiteSpace: "nowrap" }}>
        Помогаем поступить в Италию
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 10, background: "#2AABEE", borderRadius: 999, padding: "14px 22px", color: "#fff", fontFamily: INTER_TIGHT, fontWeight: 700, fontSize: 28 }}>
        <svg width={30} height={30} viewBox="0 0 24 24">
          <path d="M21.5 3.5 2.8 10.7c-1 .4-1 1.6 0 1.9l4.6 1.5 1.8 5.6c.3.8 1.3 1 1.9.4l2.6-2.5 4.8 3.5c.7.5 1.7.1 1.9-.8L23 4.9c.2-1-.7-1.8-1.5-1.4Z" fill="#fff" />
        </svg>
        Telegram
      </div>
    </div>
  );
};

// ---------- captions ----------
const KEY = /^(11|12|Foundation|год|Италии|итальянский|8 500|€|портфолио|стипендию|бакалавриат|шанс|подвох|Флоренции)/i;
type Chunk = { s: number; e: number; w: [string, number, number][] };
const CHUNKS: Chunk[] = (() => {
  const out: Chunk[] = [];
  let cur: [string, number, number][] = [];
  WORDS.forEach((w, i) => {
    cur.push(w);
    const next = WORDS[i + 1];
    const len = cur.map((x) => x[0]).join(" ").length;
    const brk = !next || /[.,?!–]$/.test(w[0]) || len > 22 || next[1] - w[2] > 0.45;
    if (brk) {
      out.push({ s: cur[0][1], e: next ? Math.min(next[1], w[2] + 0.6) : w[2] + 0.8, w: cur });
      cur = [];
    }
  });
  return out;
})();

const Captions: React.FC<{ t: number; dark: boolean }> = ({ t, dark }) => {
  let cur: Chunk | null = null;
  for (const c of CHUNKS) if (t >= c.s - 0.05 && t < c.e) cur = c;
  if (!cur) return null;
  const k = ease(t, cur.s - 0.05, 0.2);
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top: 1300, height: 120, display: "flex", justifyContent: "center", alignItems: "center" }}>
      <div
        style={{
          padding: "16px 30px",
          borderRadius: 26,
          background: dark ? "rgba(0,0,0,0.35)" : "rgba(255,255,255,0.92)",
          boxShadow: dark ? "none" : "0 8px 24px rgba(30,30,30,0.07)",
          opacity: k,
          transform: `scale(${0.94 + 0.06 * k})`,
          textAlign: "center",
          maxWidth: 940,
        }}
      >
        {cur.w.map(([w, s], i) => {
          const on = t >= s;
          const key = KEY.test(w);
          return (
            <span
              key={i}
              style={{
                fontFamily: INTER_TIGHT,
                fontWeight: 700,
                fontSize: 50,
                letterSpacing: "-0.02em",
                color: key ? (dark ? M : R) : dark ? CREAM : INK,
                opacity: on ? 1 : 0.35,
                marginRight: i < cur!.w.length - 1 ? "0.24em" : 0,
              }}
            >
              {w}
            </span>
          );
        })}
      </div>
    </div>
  );
};

// content box inside the safe zone, between the plaque and the captions
const Box: React.FC<{ o: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ o, children, style }) => (
  <div style={{ position: "absolute", left: 70, right: 70, top: 400, height: 870, opacity: o, display: "flex", flexDirection: "column", ...style }}>{children}</div>
);

// ---------- scenes ----------
const Dream: React.FC<{ t: number }> = ({ t }) => {
  const sc = SC.dream;
  const o = vis(t, sc);
  if (o <= 0) return null;
  const beatB = t >= 3.7;
  const oA = interpolate(t, [3.4, 3.7], [1, 0], clamp);
  return (
    <Box o={o}>
      {!beatB ? (
        <div style={{ opacity: oA, display: "flex", flexDirection: "column", gap: 8 }}>
          <Pill k={ease(t, 0.1)}>Поступление в Италию</Pill>
          <div style={{ height: 30 }} />
          <Big k={ease(t, 0.0)}>Окончили</Big>
          <div style={{ display: "flex", alignItems: "baseline", gap: 24 }}>
            <div style={{ fontFamily: SERIF, fontWeight: 800, fontSize: 300, lineHeight: 0.9, color: G, opacity: ease(t, 0.6), transform: `scale(${0.6 + 0.4 * bounce(t, 0.6)})`, transformOrigin: "left bottom" }}>11</div>
            <Script k={ease(t, 0.95, 0.7)} s={170}>классов</Script>
          </div>
          <Marco pose="open" h={450} k={bounce(t, 1.6, 0.7)} t={t} style={{ right: 0, top: 420 }} />
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
          <Big k={ease(t, 3.8)} s={112}>Академия</Big>
          <Script k={ease(t, 4.5, 0.7)} s={160}>дизайна</Script>
          <div style={{ display: "flex", alignItems: "center", marginTop: 30, gap: 40 }}>
            <svg width={360} height={410} viewBox={`-10 -10 ${ITALY_VIEWBOX.width + 20} ${ITALY_VIEWBOX.height + 30}`} style={{ overflow: "visible", flexShrink: 0 }}>
              <path d={ITALY_PATH} fill={M} stroke={DG} strokeWidth={2.5} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(t, 4.2, 1.6)} fillOpacity={ease(t, 5.0, 0.8)} />
              {/* Florence */}
              <g transform={`translate(128 ${128 - (1 - bounce(t, 6.1)) * 40})`} opacity={ease(t, 6.1, 0.3)}>
                <circle r={26} fill={R} opacity={0.2 + 0.15 * Math.sin(t * 5)} />
                <circle r={12} fill={R} stroke="#fff" strokeWidth={4} />
              </g>
            </svg>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <Body k={ease(t, 5.4)} s={46}>где-нибудь</Body>
              <Body k={ease(t, 6.0)} s={70} style={{ fontWeight: 800, letterSpacing: "-0.04em" }}>во Флоренции</Body>
            </div>
          </div>
        </div>
      )}
    </Box>
  );
};

const Envelope: React.FC<{ t: number; at: number }> = ({ t, at }) => {
  const k = bounce(t, at, 0.7);
  const stamp = bounce(t, at + 1.5, 0.45);
  return (
    <div style={{ position: "relative", width: 560, height: 400, opacity: Math.min(1, k * 2), transform: `translateY(${(1 - k) * -200}px) rotate(${-6 + 3 * Math.sin(t * 1.4)}deg)` }}>
      <svg width={560} height={400} viewBox="0 0 560 400" style={{ position: "absolute", inset: 0, overflow: "visible", filter: "drop-shadow(0 30px 30px rgba(120,30,30,0.25))" }}>
        <defs>
          <linearGradient id="env" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#E8575F" />
            <stop offset="1" stopColor="#B8323A" />
          </linearGradient>
          <linearGradient id="letter" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#5DBB7B" />
            <stop offset="1" stopColor={G} />
          </linearGradient>
        </defs>
        <rect x={70} y={-10} width={420} height={260} rx={22} fill="url(#letter)" />
        <rect x={120} y={40} width={250} height={22} rx={11} fill="rgba(255,255,255,0.7)" />
        <rect x={120} y={84} width={320} height={18} rx={9} fill="rgba(255,255,255,0.45)" />
        <rect x={0} y={110} width={560} height={290} rx={34} fill="url(#env)" />
        <path d="M0 140 L280 300 L560 140 L560 370 Q560 400 530 400 L30 400 Q0 400 0 370 Z" fill="#C93C44" />
        <path d="M0 400 L230 260 M560 400 L330 260" stroke="rgba(0,0,0,0.12)" strokeWidth={6} />
      </svg>
      <div style={{ position: "absolute", left: 120, top: 150, fontFamily: INTER_TIGHT, fontWeight: 800, fontSize: 56, color: "#fff", letterSpacing: "-0.03em" }}>Заявка</div>
      <div
        style={{
          position: "absolute",
          right: -40,
          top: 210,
          padding: "14px 34px",
          border: `8px solid ${R}`,
          borderRadius: 22,
          background: "rgba(255,255,255,0.92)",
          color: R,
          fontFamily: INTER_TIGHT,
          fontWeight: 800,
          fontSize: 64,
          letterSpacing: "0.04em",
          opacity: Math.min(1, stamp * 2),
          transform: `rotate(${-14}deg) scale(${2.2 - 1.2 * stamp})`,
        }}
      >
        ОТКАЗ
      </div>
    </div>
  );
};

const Catch: React.FC<{ t: number }> = ({ t }) => {
  const sc = SC.catch;
  const o = vis(t, sc);
  if (o <= 0) return null;
  return (
    <Box o={o} style={{ alignItems: "center" }}>
      <Big k={ease(t, 7.5)} s={120}>но есть один</Big>
      <Script k={ease(t, 9.2, 0.8)} s={230} rot={-6} style={{ marginTop: -20 }}>подвох</Script>
      <div style={{ height: 40 }} />
      <Envelope t={t} at={10.1} />
    </Box>
  );
};

// ring of 12 years
const Ring12: React.FC<{ t: number; at: number }> = ({ t, at }) => {
  const R0 = 250;
  return (
    <svg width={620} height={620} viewBox="-310 -310 620 620" style={{ overflow: "visible" }}>
      {Array.from({ length: 12 }).map((_, i) => {
        const k = bounce(t, at + i * 0.12, 0.4);
        const a0 = (i / 12) * Math.PI * 2 - Math.PI / 2 + 0.05;
        const a1 = ((i + 1) / 12) * Math.PI * 2 - Math.PI / 2 - 0.05;
        const p = (a: number, r: number) => `${Math.cos(a) * r} ${Math.sin(a) * r}`;
        const r1 = R0;
        const r2 = R0 - 70;
        return (
          <path
            key={i}
            d={`M ${p(a0, r1)} A ${r1} ${r1} 0 0 1 ${p(a1, r1)} L ${p(a1, r2)} A ${r2} ${r2} 0 0 0 ${p(a0, r2)} Z`}
            fill={i === 11 ? R : G}
            opacity={k}
            transform={`scale(${0.7 + 0.3 * k})`}
          />
        );
      })}
      <text x={0} y={60} textAnchor="middle" fontFamily={SERIF} fontWeight={800} fontSize={210} fill={INK} opacity={ease(t, at - 0.3)}>
        12
      </text>
      <text x={0} y={120} textAnchor="middle" fontFamily={INTER_TIGHT} fontWeight={500} fontSize={44} fill={INK} opacity={ease(t, at + 0.3)}>
        лет учёбы
      </text>
    </svg>
  );
};

const Need: React.FC<{ t: number }> = ({ t }) => {
  const sc = SC.need;
  const o = vis(t, sc);
  if (o <= 0) return null;
  return (
    <Box o={o} style={{ alignItems: "center" }}>
      <Pill k={ease(t, 12.8)} s={38}>
        Правило итальянских вузов
      </Pill>
      <div style={{ alignSelf: "flex-start", marginTop: 26 }}>
        <Big k={ease(t, 13.4)} s={104}>Нужно</Big>
        <Script k={ease(t, 14.9, 0.7)} s={150}>строго 12 лет</Script>
      </div>
      <div style={{ marginTop: -10 }}>
        <Ring12 t={t} at={15.6} />
      </div>
    </Box>
  );
};

const Bar: React.FC<{ t: number; at: number; n: number; label: string; gapAt?: number }> = ({ t, at, n, label, gapAt }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
    <div style={{ fontFamily: INTER_TIGHT, fontWeight: 700, fontSize: 46, letterSpacing: "-0.03em", color: INK, opacity: ease(t, at) }}>{label}</div>
    <div style={{ display: "flex", gap: 8 }}>
      {Array.from({ length: 12 }).map((_, i) => {
        const missing = i >= n;
        const k = bounce(t, missing ? (gapAt ?? at) : at + i * 0.06, 0.4);
        return (
          <div
            key={i}
            style={{
              width: 70,
              height: 110,
              borderRadius: 16,
              background: missing ? "transparent" : i % 2 ? G : "#3FA463",
              border: missing ? `5px dashed ${R}` : "none",
              opacity: k,
              transform: `translateY(${(1 - k) * 40}px)`,
              boxSizing: "border-box",
            }}
          />
        );
      })}
    </div>
  </div>
);

const Gap: React.FC<{ t: number }> = ({ t }) => {
  const sc = SC.gap;
  const o = vis(t, sc);
  if (o <= 0) return null;
  return (
    <Box o={o}>
      <Big k={ease(t, 18.5)} s={100}>Аттестат даёт 11</Big>
      <div style={{ display: "flex", alignItems: "baseline", gap: 20 }}>
        <Big k={ease(t, 20.4)} s={100}>разрыв</Big>
        <Script k={ease(t, 21.2, 0.6)} s={150}>в один год</Script>
      </div>
      <div style={{ height: 60 }} />
      <Bar t={t} at={19.2} n={11} label="Школа: 11 лет" gapAt={21.2} />
      <div style={{ height: 40 }} />
      <Bar t={t} at={15.0} n={12} label="Вуз Италии: 12 лет" />
      <div style={{ position: "relative", height: 200 }}>
        <div style={{ position: "absolute", right: 0, top: 30, opacity: ease(t, 23.8) }}>
          <Script k={ease(t, 23.8, 0.8)} s={110} c={DG} rot={-3}>
            перекрыть легально
          </Script>
        </div>
      </div>
    </Box>
  );
};

const MONTHS = ["сен", "окт", "ноя", "дек", "янв", "фев", "мар", "апр", "май", "июн"];
const Bridge: React.FC<{ t: number }> = ({ t }) => {
  const sc = SC.bridge;
  const o = vis(t, sc);
  if (o <= 0) return null;
  const fill = ease(t, 33.0, 1.2);
  return (
    <Box o={o}>
      <Pill k={ease(t, 26.3)} bg={M} c={DG}>
        Самый надёжный мост
      </Pill>
      <div style={{ height: 20 }} />
      <Big k={ease(t, 27.4)} s={110}>Программа</Big>
      <Script k={ease(t, 28.9, 0.8)} s={200} rot={-5} style={{ marginTop: -10 }}>
        Foundation
      </Script>
      <div style={{ height: 40 }} />
      <div style={{ display: "flex", gap: 20, alignItems: "center" }}>
        <Body k={ease(t, 29.7)} s={52} style={{ fontWeight: 800, letterSpacing: "-0.03em" }}>Очно в Италии</Body>
        <div style={{ opacity: ease(t, 31.6), transform: `scale(${0.6 + 0.4 * bounce(t, 31.6)})`, display: "flex", height: 50, width: 78, borderRadius: 8, overflow: "hidden", boxShadow: "0 6px 16px rgba(0,0,0,0.12)" }}>
          <div style={{ flex: 1, background: "#2E9E57" }} />
          <div style={{ flex: 1, background: "#fff" }} />
          <div style={{ flex: 1, background: R }} />
        </div>
      </div>
      <div style={{ height: 50 }} />
      {/* months timeline */}
      <div style={{ position: "relative", height: 220 }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 46, height: 14, borderRadius: 7, background: "rgba(47,141,79,0.15)" }} />
        <div style={{ position: "absolute", left: 0, top: 46, height: 14, borderRadius: 7, background: G, width: `${fill * 100}%` }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, display: "flex", justifyContent: "space-between" }}>
          {MONTHS.map((m, i) => {
            const k = bounce(t, 32.2 + i * 0.12, 0.4);
            const edge = i === 0 || i === MONTHS.length - 1;
            return (
              <div key={m} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18, opacity: k, transform: `translateY(${(1 - k) * 30}px)` }}>
                <div style={{ width: edge ? 106 : 70, height: edge ? 106 : 70, marginTop: edge ? -18 : 0, borderRadius: 999, background: edge ? R : "#fff", border: `6px solid ${edge ? R : G}`, boxSizing: "border-box" }} />
                <div style={{ fontFamily: INTER_TIGHT, fontWeight: edge ? 800 : 500, fontSize: edge ? 44 : 32, color: edge ? R : INK }}>{m}</div>
              </div>
            );
          })}
        </div>
      </div>
    </Box>
  );
};

const GIVES = [
  { at: 35.2, n: "01", a: "Закрывает", b: "недостающий год", c: P },
  { at: 38.3, n: "02", a: "Итальянский", b: "прямо на месте", c: "#E3F3E7" },
  { at: 40.7, n: "03", a: "Студенческий", b: "вид на жительство", c: BEIGE },
];
const Gives: React.FC<{ t: number }> = ({ t }) => {
  const sc = SC.gives;
  const o = vis(t, sc);
  if (o <= 0) return null;
  return (
    <Box o={o}>
      <div style={{ display: "flex", alignItems: "baseline", gap: 18 }}>
        <Big k={ease(t, 34.4)} s={96}>Что даёт</Big>
        <Script k={ease(t, 34.8, 0.7)} s={130}>Foundation</Script>
      </div>
      <div style={{ height: 50 }} />
      <div style={{ display: "flex", flexDirection: "column", gap: 30 }}>
        {GIVES.map((g) => {
          const k = bounce(t, g.at, 0.6);
          return (
            <div
              key={g.n}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 34,
                padding: "34px 40px",
                borderRadius: 40,
                background: g.c,
                opacity: Math.min(1, k * 2),
                transform: `translateX(${(1 - k) * 200}px) rotate(${(1 - k) * 4}deg)`,
              }}
            >
              <div style={{ fontFamily: SERIF, fontWeight: 800, fontSize: 96, color: R, lineHeight: 1, width: 130 }}>{g.n}</div>
              <div>
                <div style={{ fontFamily: INTER_TIGHT, fontWeight: 800, fontSize: 60, letterSpacing: "-0.04em", color: INK, lineHeight: 1.05 }}>{g.a}</div>
                <div style={{ fontFamily: INTER_TIGHT, fontWeight: 400, fontSize: 46, letterSpacing: "-0.02em", color: INK, lineHeight: 1.2 }}>{g.b}</div>
              </div>
            </div>
          );
        })}
      </div>
    </Box>
  );
};

const Academy: React.FC<{ t: number }> = ({ t }) => {
  const sc = SC.academy;
  const o = vis(t, sc);
  if (o <= 0) return null;
  const n = Math.round(interpolate(t, [49.1, 50.1], [0, 8500], { ...clamp, easing: OUT }) / 100) * 100;
  return (
    <Box o={o}>
      <Pill k={ease(t, 43.3)} bg="rgba(163,217,177,0.18)" c={M}>
        Частная творческая академия
      </Pill>
      <div style={{ height: 30 }} />
      <Big k={ease(t, 46.1)} s={120} c={CREAM}>Accademia</Big>
      <Script k={ease(t, 46.6, 0.8)} s={190} c={M} rot={-5} style={{ marginTop: -16 }}>
        Italiana
      </Script>
      <div style={{ height: 60 }} />
      <Body k={ease(t, 47.4)} s={48} c={CREAM}>Foundation там стоит примерно</Body>
      <div style={{ position: "relative", marginTop: 10 }}>
        <div style={{ fontFamily: SERIF, fontWeight: 800, fontSize: 230, lineHeight: 1, color: "#fff", opacity: ease(t, 49.0, 0.3), letterSpacing: "-0.02em" }}>
          {n.toLocaleString("ru-RU").replace(/\u00a0/g, " ")}
          <span style={{ color: M }}> €</span>
        </div>
        <Rays k={ease(t, 49.9, 0.8)} size={160} style={{ right: 40, top: -60 }} />
      </div>
    </Box>
  );
};

const VALUE = [
  { at: 54.7, a: "Мощное", b: "портфолио" },
  { at: 56.2, a: "Полное", b: "погружение в среду" },
  { at: 58.4, a: "Шанс", b: "на стипендию" },
];
const Value: React.FC<{ t: number }> = ({ t }) => {
  const sc = SC.value;
  const o = vis(t, sc);
  if (o <= 0) return null;
  return (
    <Box o={o}>
      <div style={{ display: "flex", alignItems: "baseline", gap: 24 }}>
        <Big k={ease(t, 50.6)} s={110} c={CREAM}>Взамен</Big>
        <Script k={ease(t, 51.4, 0.8)} s={140} c={M}>вы получаете</Script>
      </div>
      <div style={{ height: 60 }} />
      <div style={{ display: "flex", flexDirection: "column", gap: 44 }}>
        {VALUE.map((v, i) => {
          const k = bounce(t, v.at, 0.6);
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 34, opacity: Math.min(1, k * 2), transform: `translateY(${(1 - k) * 50}px)` }}>
              <div style={{ width: 110, height: 110, borderRadius: 999, background: i === 2 ? R : G, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, transform: `scale(${k})` }}>
                <svg width={56} height={56} viewBox="0 0 48 48">
                  <path d="M11 25 l9 9 l17 -19" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(t, v.at + 0.2, 0.5)} />
                </svg>
              </div>
              <div>
                <div style={{ fontFamily: INTER_TIGHT, fontWeight: 800, fontSize: 62, letterSpacing: "-0.04em", color: CREAM, lineHeight: 1.05 }}>{v.a}</div>
                <div style={{ fontFamily: INTER_TIGHT, fontWeight: 400, fontSize: 48, letterSpacing: "-0.02em", color: M, lineHeight: 1.2 }}>{v.b}</div>
              </div>
            </div>
          );
        })}
      </div>
      <div style={{ height: 60 }} />
      <div style={{ display: "flex", alignItems: "center", gap: 20, opacity: ease(t, 60.1), transform: `translateY(${(1 - ease(t, 60.1)) * 20}px)` }}>
        <div style={{ height: 6, width: 90, background: M, borderRadius: 3 }} />
        <div style={{ fontFamily: INTER_TIGHT, fontWeight: 500, fontSize: 44, color: CREAM, letterSpacing: "-0.02em" }}>при переходе на бакалавриат</div>
      </div>
    </Box>
  );
};

// Italian-colour confetti for the finale
const Confetti: React.FC<{ t: number; at: number }> = ({ t, at }) => {
  if (t < at) return null;
  const dt = t - at;
  const cols = ["#2E9E57", "#FFFFFF", R, M, "#F5C33B"];
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {Array.from({ length: 46 }).map((_, i) => {
        const r1 = Math.sin(i * 12.9898) * 43758.5453;
        const r = r1 - Math.floor(r1);
        const r2 = Math.sin(i * 78.233) * 12345.678;
        const q = r2 - Math.floor(r2);
        const x = 90 + r * 900 + Math.sin(dt * 2 + i) * 30;
        const y = 380 + (q * 300 - 200) + dt * (160 + q * 120);
        if (y > 1260) return null;
        return <rect key={i} x={x} y={y} width={18} height={30} rx={4} fill={cols[i % cols.length]} stroke={i % 5 === 1 ? "#E6DCCB" : "none"} transform={`rotate(${dt * 180 * (q - 0.5) + i * 30} ${x + 9} ${y + 15})`} />;
      })}
    </svg>
  );
};

const Chance: React.FC<{ t: number }> = ({ t }) => {
  const sc = SC.chance;
  const o = vis(t, sc);
  if (o <= 0) return null;
  const beatB = t >= 65.8;
  const oA = interpolate(t, [65.5, 65.8], [1, 0], clamp);
  return (
    <>
      {beatB && <Confetti t={t} at={66.4} />}
      <Box o={o}>
        {!beatB ? (
          <div style={{ opacity: oA, display: "flex", flexDirection: "column" }}>
            <Pill k={ease(t, 62.2)}>Итог</Pill>
            <div style={{ height: 40 }} />
            <Big k={ease(t, 62.5)} s={110}>Недостающий</Big>
            <Big k={ease(t, 63.1)} s={110}>школьный год</Big>
            <div style={{ height: 30 }} />
            <div style={{ position: "relative", alignSelf: "flex-start" }}>
              <Script k={ease(t, 64.4, 0.8)} s={170} c={DG}>
                не преграда
              </Script>
            </div>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
            <Big k={ease(t, 66.0)} s={120}>Это ваш</Big>
            <Script k={ease(t, 66.4, 0.7)} s={240} rot={-6} style={{ marginTop: -20 }}>
              шанс
            </Script>
            <Body k={ease(t, 68.6)} s={50} style={{ marginTop: 20, maxWidth: 520 }}>
              открыть двери
              <br />в европейский дизайн
            </Body>
            <div style={{ flex: 1 }} />
            <GreenButton k={bounce(t, 70.6, 0.6)}>Пишите нам в Telegram →</GreenButton>
            <Marco pose="peace" h={440} k={bounce(t, 66.6, 0.8)} t={t} float={12} style={{ right: 0, top: 150 }} />
          </div>
        )}
      </Box>
    </>
  );
};

// ---------- root ----------
const WHOOSH = ORDER.map((k) => SC[k].s).filter((s) => s > 0.5);

export const ExplainerV4: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  let idx = 0;
  ORDER.forEach((k, i) => {
    if (t >= SC[k].s) idx = i;
  });
  const cur = SC[ORDER[idx]];
  const prev = SC[ORDER[Math.max(0, idx - 1)]];
  const bgK = idx === 0 ? 1 : interpolate(t, [cur.s - 0.1, cur.s + 0.6], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const dark = cur.theme === "night" ? bgK > 0.5 : prev.theme === "night" && bgK < 0.5;
  return (
    <AbsoluteFill style={{ background: CREAM }}>
      <Backdrop theme={prev.theme} t={t} seed={idx - 1} />
      {cur.theme !== prev.theme || idx === 0 ? (
        <AbsoluteFill style={{ clipPath: `circle(${bgK * 120}% at 50% 48%)` }}>
          <Backdrop theme={cur.theme} t={t} seed={idx} />
        </AbsoluteFill>
      ) : null}
      <Dream t={t} />
      <Catch t={t} />
      <Need t={t} />
      <Gap t={t} />
      <Bridge t={t} />
      <Gives t={t} />
      <Academy t={t} />
      <Value t={t} />
      <Chance t={t} />
      <Plaque t={t} dark={dark} />
      <Captions t={t} dark={dark} />
      <Audio src={staticFile("explainer/v4/voice.m4a")} />
      <Audio src={staticFile("music/lo-fi-02.mp3")} loop volume={(f) => interpolate(f, [0, 20, V4_DURATION - 60, V4_DURATION], [0, 0.06, 0.06, 0], clamp)} />
      {WHOOSH.map((s) => (
        <Sequence key={s} from={Math.round((s - 0.15) * FPS)} durationInFrames={30}>
          <Audio src={staticFile("sfx/whoosh.wav")} volume={0.18} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
