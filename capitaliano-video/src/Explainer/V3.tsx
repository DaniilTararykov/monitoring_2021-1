import { Audio } from "@remotion/media";
import React, { createContext, useContext } from "react";
import { AbsoluteFill, Easing, Img, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ACCENT, CURSIVE, INTER_TIGHT, SERIF } from "../Capitaliano/brand";
import { BooksIcon, DiplomaIcon, ItalyIcon, TestIcon, UniIcon } from "../Ads/Icons12";
import { ITALY_PATH, ITALY_VIEWBOX } from "../Voices/italy";
import { VO, ORDER, TEXT } from "./v3-vo";

// «12-й год», v3: Foundation first, new narration, no client statistics.
// Every chapter has its own atmosphere (background, palette, texture) and
// at least one real infographic. Headings are set in Disruptors Script.

const G = "rgb(47,141,79)";
const DG = "#1B5E34";
const R = "#D9434B";
const P = "#FDE6E6";
const M = "#A3D9B1";
const INK = "#1E1E1E";
const MUTED = "#8A857C";
const CREAM = "#FFFCF9";
const LINE = "#E8E1D6";
const NIGHT = "#13251B";

export type V3Mode = "yt" | "reel";
export type V3Props = { mode: V3Mode };

const FPS = 30;
const GAP = 0.32;
const BREATH = 0.7; // extra pause before a new chapter
const CH_START = new Set(["p1", "f0", "c0", "y0", "s0", "e1", "r3", "r5", "r6", "r7"]);

// start time of every line in seconds
const timeline = (mode: V3Mode) => {
  const ids = ORDER[mode];
  const T: Record<string, number> = {};
  let t = 0.4;
  for (const id of ids) {
    if (CH_START.has(id)) t += BREATH;
    T[id] = t;
    t += VO[id] + GAP;
  }
  return { T, end: t + 1.2 };
};
export const v3Frames = (mode: V3Mode) => Math.ceil(timeline(mode).end * FPS);

const Ctx = createContext({ t: 0, v: false, T: {} as Record<string, number>, end: 1 });
const useT = () => useContext(Ctx);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const OUT = Easing.bezier(0.16, 1, 0.3, 1);

// `at` may be a line id, a line id + offset ("f6+1.2") or seconds
const useAt = (at: string | number) => {
  const { T } = useT();
  if (typeof at === "number") return at;
  const [id, off] = at.split("+");
  return (T[id] ?? 0) + (off ? parseFloat(off) : 0);
};
const useP = (at: string | number, d = 0.6) => {
  const { t } = useT();
  const s = useAt(at);
  return interpolate(t, [s, s + d], [0, 1], { ...clamp, easing: OUT });
};
const useBack = (at: string | number, d = 0.5) => {
  const { t } = useT();
  const s = useAt(at);
  return interpolate(t, [s, s + d], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.8)) });
};

type At = string | number;

const Reveal: React.FC<{ at: At; children: React.ReactNode; style?: React.CSSProperties }> = ({ at, children, style }) => {
  const k = useP(at, 0.7);
  return (
    <div style={{ overflow: "hidden", padding: "0.06em 0.1em", ...style }}>
      <div style={{ transform: `translateY(${(1 - k) * 110}%)`, opacity: k > 0 ? 1 : 0 }}>{children}</div>
    </div>
  );
};
const Fade: React.FC<{ at: At; y?: number; x?: number; style?: React.CSSProperties; children?: React.ReactNode }> = ({ at, y = 30, x = 0, style, children }) => {
  const k = useP(at);
  return <div style={{ opacity: k, transform: `translate(${(1 - k) * x}px, ${(1 - k) * y}px)`, ...style }}>{children}</div>;
};
const Pop: React.FC<{ at: At; style?: React.CSSProperties; children?: React.ReactNode }> = ({ at, style, children }) => {
  const k = useBack(at);
  return <div style={{ opacity: Math.min(1, k * 2.5), transform: `scale(${0.3 + 0.7 * k})`, ...style }}>{children}</div>;
};

const Sans: React.FC<{ s: number; c?: string; w?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ s, c = INK, w = 700, style, children }) => (
  <div style={{ fontFamily: INTER_TIGHT, fontWeight: w, fontSize: s, lineHeight: 1.04, letterSpacing: "-0.03em", color: c, ...style }}>{children}</div>
);
const Num: React.FC<{ s: number; c?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ s, c = G, style, children }) => (
  <div style={{ fontFamily: SERIF, fontWeight: 800, fontSize: s, lineHeight: 0.92, color: c, ...style }}>{children}</div>
);
// the brand script: headings and labels
const Script: React.FC<{ s: number; c?: string; rot?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ s, c = DG, rot = -3, style, children }) => (
  <div style={{ fontFamily: ACCENT, fontSize: s * 1.25, lineHeight: 1.05, color: c, transform: `rotate(${rot}deg)`, whiteSpace: "nowrap", ...style }}>{children}</div>
);
const Hand: React.FC<{ s: number; c?: string; rot?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ s, c = R, rot = -3, style, children }) => (
  <div style={{ fontFamily: CURSIVE, fontWeight: 700, fontSize: s, lineHeight: 1, color: c, transform: `rotate(${rot}deg)`, whiteSpace: "nowrap", ...style }}>{children}</div>
);

// scene heading in script with a drawn swash under it
const Head: React.FC<{ at: At; children: React.ReactNode; c?: string; s?: number; swash?: string }> = ({ at, children, c = DG, s, swash = R }) => {
  const { v } = useT();
  const k = useP(at, 0.9);
  const size = s ?? (v ? 118 : 120);
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ opacity: Math.min(1, k * 1.6), transform: `translateY(${(1 - k) * 24}px)`, clipPath: `inset(-20% ${100 - k * 100}% -30% -5%)` }}>
        <Script s={size} c={c}>{children}</Script>
      </div>
      <svg width={size * 3.2} height={24} viewBox="0 0 300 24" preserveAspectRatio="none" style={{ marginTop: -size * 0.12 }}>
        <path d="M6 16 C 90 4, 200 4, 294 12" fill="none" stroke={swash} strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - interpolate(k, [0.4, 1], [0, 1], clamp)} />
      </svg>
    </div>
  );
};

const Tick: React.FC<{ at: At; size: number; ok?: boolean }> = ({ at, size, ok = true }) => {
  const k = useP(at, 0.5);
  const b = useBack(at, 0.5);
  const c = ok ? G : R;
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" style={{ flexShrink: 0, opacity: Math.min(1, b * 3), transform: `scale(${0.5 + 0.5 * b})` }}>
      <circle cx={24} cy={24} r={22} fill={c} />
      {ok ? (
        <path d="M13 25 l7 7 l15 -16" fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} />
      ) : (
        <path d="M16 16 L32 32 M32 16 L16 32" fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} />
      )}
    </svg>
  );
};

const Strike: React.FC<{ at: At; c?: string }> = ({ at, c = R }) => {
  const k = useP(at, 0.4);
  return <div style={{ position: "absolute", left: -10, right: -10, top: "52%", height: 8, background: c, borderRadius: 6, transformOrigin: "left", transform: `scaleX(${k}) rotate(-3deg)` }} />;
};

const Col: React.FC<{ children: React.ReactNode; gap?: number; style?: React.CSSProperties }> = ({ children, gap = 30, style }) => (
  <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", gap, ...style }}>{children}</div>
);
const Split: React.FC<{ children: React.ReactNode; gap?: number }> = ({ children, gap }) => {
  const { v } = useT();
  return <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: v ? "column" : "row", alignItems: "center", justifyContent: "center", gap: gap ?? (v ? 40 : 100) }}>{children}</div>;
};

const Card: React.FC<{ style?: React.CSSProperties; children?: React.ReactNode; dark?: boolean }> = ({ style, children, dark }) => (
  <div style={{ background: dark ? "rgba(255,252,249,0.06)" : "#fff", border: `2px solid ${dark ? "rgba(163,217,177,0.35)" : LINE}`, borderRadius: 30, padding: 30, boxSizing: "border-box", boxShadow: dark ? "none" : "0 20px 50px rgba(27,94,52,0.10)", ...style }}>{children}</div>
);

// ---------- infographic pieces ----------

const YearBar: React.FC<{ at: At; n: number; label: string; c: string; gapAt?: At; cell: number }> = ({ at, n, label, c, gapAt, cell }) => {
  const { t } = useT();
  const s = useAt(at);
  const g = useP(gapAt ?? 9999, 0.6);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
      <Sans s={cell * 0.5} c={MUTED} w={500} style={{ width: cell * 3.4, textAlign: "right" }}>{label}</Sans>
      <div style={{ display: "flex", gap: 6 }}>
        {Array.from({ length: 12 }, (_, i) => {
          const on = i < n && t >= s + i * 0.08;
          const missing = i >= n;
          return (
            <div key={i} style={{ width: cell, height: cell * 1.2, borderRadius: 10, background: on ? c : "transparent", border: missing ? `4px dashed ${R}` : on ? "none" : `3px solid ${LINE}`, boxSizing: "border-box", opacity: missing ? g : 1, transform: missing ? `scale(${0.6 + 0.4 * g})` : undefined, display: "flex", alignItems: "center", justifyContent: "center" }}>
              {missing ? <Num s={cell * 0.6} c={R}>?</Num> : null}
            </div>
          );
        })}
      </div>
    </div>
  );
};

const STATIONS = [
  { name: "Foundation", icon: (w: number) => <UniIcon w={w} /> },
  { name: "Колледж", icon: (w: number) => <DiplomaIcon w={w} /> },
  { name: "Первый курс", icon: (w: number) => <BooksIcon w={w} /> },
];

const Station: React.FC<{ at: At; x: number; top: number; iw: number; name: string; icon: React.ReactNode; dim: boolean; star: boolean }> = ({ at, x, top, iw, name, icon, dim, star }) => {
  const k = useBack(at, 0.55);
  return (
    <div style={{ position: "absolute", left: x, top: 0, height: "100%", opacity: dim ? 0.28 : 1 }}>
      <div style={{ position: "absolute", left: -iw / 2, top: top - iw - 34, width: iw, opacity: Math.min(1, k * 2), transform: `translateY(${(1 - k) * 30}px) scale(${0.6 + 0.4 * k})` }}>{icon}</div>
      <div style={{ position: "absolute", left: -22, top: top - 22, width: 44, height: 44, borderRadius: 22, background: k > 0.4 ? G : "#fff", border: `7px solid ${k > 0.4 ? DG : LINE}`, boxSizing: "border-box" }} />
      <div style={{ position: "absolute", left: -170, width: 340, top: top + 40, opacity: k, textAlign: "center" }}>
        <Script s={58} c={star ? R : DG} rot={-2}>{name}</Script>
      </div>
    </div>
  );
};

const Route: React.FC<{ at: At; on: At[]; width: number; pick?: number }> = ({ at, on, width, pick = -1 }) => {
  const line = useP(at, 1.4);
  const iw = 120;
  const xs = [0.24, 0.5, 0.76];
  const top = 180;
  return (
    <div style={{ position: "relative", width, height: 330 }}>
      <svg width={width} height={40} viewBox={`0 0 ${width} 40`} style={{ position: "absolute", left: 0, top: top - 20, overflow: "visible" }}>
        <line x1={20} y1={20} x2={width - 40} y2={20} stroke={LINE} strokeWidth={10} strokeLinecap="round" />
        <line x1={20} y1={20} x2={20 + (width - 60) * line} y2={20} stroke={G} strokeWidth={10} strokeLinecap="round" />
        <circle cx={20} cy={20} r={16} fill={INK} />
      </svg>
      <div style={{ position: "absolute", left: 0, top: top + 34, width: 150, textAlign: "left" }}>
        <Sans s={24} c={MUTED} w={500}>11 классов</Sans>
      </div>
      {xs.map((x, i) => (
        <Station key={i} at={on[i]} x={x * width} top={top} iw={iw} name={STATIONS[i].name} icon={STATIONS[i].icon(iw)} dim={pick >= 0 && pick !== i} star={i === 0} />
      ))}
      <div style={{ position: "absolute", left: width - 96, top: top - 110 }}>
        <Pop at={at}><ItalyIcon w={90} /></Pop>
      </div>
    </div>
  );
};

const MONTHS = ["сен", "окт", "ноя", "дек", "янв", "фев", "мар", "апр", "май", "июн"];
const Months: React.FC<{ at: At; width: number }> = ({ at, width }) => {
  const k = useP(at, 2.2);
  const w = width / MONTHS.length;
  return (
    <div style={{ width }}>
      <div style={{ position: "relative", height: 70, borderRadius: 35, background: LINE, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${k * 100}%`, background: `linear-gradient(90deg, ${M}, ${G})`, borderRadius: 35 }} />
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "flex-end", paddingRight: 26 }}>
          <Sans s={30} c={k > 0.9 ? CREAM : MUTED}>≈ 9 месяцев</Sans>
        </div>
      </div>
      <div style={{ display: "flex", marginTop: 14 }}>
        {MONTHS.map((m, i) => (
          <div key={m} style={{ width: w, textAlign: "center", opacity: k * MONTHS.length > i ? 1 : 0.3 }}>
            <Sans s={24} c={MUTED} w={500}>{m}</Sans>
          </div>
        ))}
      </div>
    </div>
  );
};

// price bars (official sites, fees for one Foundation year)
const PRICES = [
  { at: "f8", name: "Турин, онлайн", lo: 1300, hi: 2000, c: M, note: "на итальянском" },
  { at: "f6", name: "Павия", lo: 5000, hi: 5000, c: G },
  { at: "f6+1.6", name: "Ca' Foscari, Венеция", lo: 5000, hi: 5000, c: G },
  { at: "f6+3.4", name: "Падуя", lo: 6000, hi: 6000, c: G },
  { at: "f7", name: "частные академии", lo: 8500, hi: 8500, c: R, note: "≈" },
];
const PriceChart: React.FC<{ width: number; rows?: number[] }> = ({ width, rows = [0, 1, 2, 3, 4] }) => {
  const max = 9000;
  const labelW = width * 0.36;
  const barW = width - labelW - 30;
  return (
    <div style={{ width, display: "flex", flexDirection: "column", gap: 18 }}>
      {rows.map((ri) => {
        const p = PRICES[ri];
        return <PriceRow key={ri} p={p} labelW={labelW} barW={barW} max={max} />;
      })}
    </div>
  );
};
const PriceRow: React.FC<{ p: (typeof PRICES)[number]; labelW: number; barW: number; max: number }> = ({ p, labelW, barW, max }) => {
  const k = useP(p.at, 1.0);
  const val = p.hi * k;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 30, opacity: Math.min(1, k * 3) }}>
      <Sans s={34} w={500} style={{ width: labelW, textAlign: "right" }}>{p.name}</Sans>
      <div style={{ width: barW, position: "relative", height: 60 }}>
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: (barW * val) / max, background: p.c, borderRadius: 14 }} />
        {p.lo !== p.hi ? <div style={{ position: "absolute", left: (barW * p.lo * k) / max, top: 0, bottom: 0, width: 4, background: DG, opacity: 0.6 }} /> : null}
        <div style={{ position: "absolute", left: (barW * val) / max + 16, top: 0, bottom: 0, display: "flex", alignItems: "center", whiteSpace: "nowrap" }}>
          <Num s={44} c={INK}>{p.lo !== p.hi ? `${p.lo.toLocaleString("ru-RU")}–${Math.round(val).toLocaleString("ru-RU")} €` : `${p.note === "≈" ? "≈ " : ""}${(Math.round(val / 100) * 100).toLocaleString("ru-RU")} €`}</Num>
        </div>
      </div>
    </div>
  );
};

const Tile: React.FC<{ at: At; icon: React.ReactNode; label: string; w: number; dark?: boolean }> = ({ at, icon, label, w, dark }) => {
  const k = useBack(at, 0.55);
  return (
    <div style={{ opacity: Math.min(1, k * 2), transform: `translateY(${(1 - k) * 40}px) scale(${0.8 + 0.2 * k})` }}>
      <Card dark={dark} style={{ width: w, height: w * 1.05, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "space-between", padding: 26 }}>
        <div style={{ flex: 1, display: "flex", alignItems: "center" }}>{icon}</div>
        <Script s={50} c={dark ? CREAM : DG} rot={-2} style={{ whiteSpace: "normal", textAlign: "center", lineHeight: 0.9 }}>{label}</Script>
      </Card>
    </div>
  );
};

const Ring: React.FC<{ value: number; size: number; color: string; track: string }> = ({ value, size, color, track }) => {
  const r = 85;
  const c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" style={{ transform: "rotate(-90deg)" }}>
      <circle cx={100} cy={100} r={r} fill="none" stroke={track} strokeWidth={30} />
      <circle cx={100} cy={100} r={r} fill="none" stroke={color} strokeWidth={30} strokeLinecap="round" strokeDasharray={`${c * value} ${c}`} />
    </svg>
  );
};

const Pill: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div style={{ background: "#fff", border: `3px solid ${LINE}`, borderRadius: 999, padding: "20px 40px", textAlign: "center", minWidth: 320, boxSizing: "border-box", boxShadow: "0 16px 40px rgba(27,94,52,0.08)" }}>
    <Sans s={24} c={MUTED} w={500}>{label}</Sans>
    <Sans s={50} style={{ marginTop: 4 }}>{value}</Sans>
  </div>
);

// ---------- scenes ----------

const Hook: React.FC<{ a: string; b: string; c: string }> = ({ a, b, c }) => {
  const { v, t } = useT();
  const s = useAt(a);
  const count = Math.round(interpolate(t, [s, s + 2.2], [1, 11], { ...clamp, easing: Easing.out(Easing.cubic) }));
  const twelve = useBack(b);
  return (
    <Col gap={v ? 36 : 24}>
      <Head at={a} s={v ? 110 : 104}>Поступление в Италию</Head>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 24 }}>
        <Num s={v ? 280 : 300} c={G}>{count}</Num>
        <div style={{ opacity: twelve, transform: `scale(${0.4 + 0.6 * twelve})`, transformOrigin: "left bottom" }}>
          <Num s={v ? 280 : 300} c="transparent" style={{ WebkitTextStroke: `6px ${R}` }}>≠12</Num>
        </div>
      </div>
      <div style={{ display: "flex", gap: v ? 70 : 160 }}>
        <Fade at={`${a}+1`}><Sans s={36} c={G} w={500}>классов школы</Sans></Fade>
        <Fade at={`${b}+0.4`}><Sans s={36} c={R} w={500}>лет ждут вузы</Sans></Fade>
      </div>
      <Fade at={c}><Hand s={v ? 64 : 60} c={R}>как закрыть недостающий год →</Hand></Fade>
    </Col>
  );
};

const Problem: React.FC = () => {
  const { v } = useT();
  const cell = v ? 58 : 74;
  return (
    <Col gap={v ? 50 : 50}>
      <Head at="p1">Проблема 12 лет</Head>
      <div style={{ display: "flex", flexDirection: "column", gap: 26, alignItems: "flex-start" }}>
        <YearBar at="p2" n={11} label="Россия, СНГ" c={G} gapAt="p3" cell={cell} />
        <YearBar at="p3" n={12} label="Италия" c={DG} cell={cell} />
      </div>
      <Fade at="p3+2.2"><Sans s={v ? 48 : 52}>один год нужно <span style={{ color: R }}>добрать</span></Sans></Fade>
    </Col>
  );
};

const Paths: React.FC<{ at: string; on: At[]; pick?: number; title?: string }> = ({ at, on, pick, title = "Три пути" }) => {
  const { v } = useT();
  return (
    <Col gap={v ? 30 : 20}>
      <Head at={at}>{title}</Head>
      <Route at={at} on={on} width={v ? 930 : 1400} pick={pick} />
    </Col>
  );
};

const Chapter: React.FC<{ at: string; n: string; title: string; sub: string; icon: React.ReactNode }> = ({ at, n, title, sub, icon }) => {
  const { v } = useT();
  return (
    <Split gap={v ? 40 : 90}>
      <Pop at={`${at}+0.15`}><div style={{ width: v ? 300 : 340, height: v ? 300 : 340, borderRadius: 999, background: CREAM, display: "flex", alignItems: "center", justifyContent: "center" }}>{icon}</div></Pop>
      <div style={{ textAlign: v ? "center" : "left" }}>
        <Reveal at={at}><Sans s={34} c={M} style={{ letterSpacing: "0.2em" }}>ПУТЬ {n}</Sans></Reveal>
        <Fade at={`${at}+0.1`}><Script s={v ? 170 : 190} c={CREAM} rot={-3}>{title}</Script></Fade>
        <Fade at={`${at}+0.6`}><Sans s={v ? 40 : 42} c={M} w={500} style={{ marginTop: 10 }}>{sub}</Sans></Fade>
      </div>
    </Split>
  );
};

const F_What: React.FC = () => {
  const { v, t, T } = useT();
  const inside = t >= T.f3;
  if (!inside)
    return (
      <Col gap={v ? 50 : 46}>
        <Head at="f1">подготовительный год</Head>
        <Fade at="f1+0.6"><Sans s={v ? 54 : 56}>прямо в Италии</Sans></Fade>
        <Fade at="f1+1.6"><Months at="f1+1.8" width={v ? 900 : 1300} /></Fade>
        <Fade at="f2" style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <Tick at="f2+0.2" size={64} />
          <Sans s={v ? 46 : 48}>для тех, у кого 11 лет школы</Sans>
        </Fade>
      </Col>
    );
  const w = v ? 290 : 330;
  return (
    <Col gap={v ? 50 : 50}>
      <Head at="f3">что внутри</Head>
      <div style={{ display: "flex", gap: v ? 20 : 40 }}>
        <Tile at="f3+0.3" w={w} label="итальянский" icon={<Num s={110} c={G}>Ciao</Num>} />
        <Tile at="f3+1.6" w={w} label="база по профилю" icon={<BooksIcon w={150} />} />
        <Tile at="f3+3.6" w={w} label="подготовка к тестам" icon={<TestIcon w={120} />} />
      </div>
    </Col>
  );
};

const F_Price: React.FC = () => {
  const { v, t, T } = useT();
  const stamp = useBack("f4", 0.5);
  if (t < T.f5)
    return (
      <Col gap={30}>
        <div style={{ position: "relative" }}>
          <svg width={v ? 360 : 400} height={v ? 360 : 400} viewBox="0 0 200 200" style={{ transform: `rotate(${-12 + 12 * stamp}deg) scale(${0.5 + 0.5 * stamp})`, opacity: Math.min(1, stamp * 2) }}>
            <path d="M40 20 H140 L185 100 L140 180 H40 a20 20 0 0 1 -20 -20 V40 a20 20 0 0 1 20 -20Z" fill={R} />
            <circle cx={150} cy={100} r={12} fill={P} />
            <text x={82} y={128} textAnchor="middle" fontFamily={SERIF} fontWeight={800} fontSize={96} fill={CREAM}>€</text>
          </svg>
        </div>
        <Fade at="f4+0.5"><Script s={v ? 130 : 140} c={R}>почти всегда платный</Script></Fade>
      </Col>
    );
  return (
    <Col gap={v ? 40 : 34}>
      <Head at="f5" s={v ? 100 : 104}>сколько стоит год</Head>
      <Fade at="f5+0.4"><Sans s={v ? 40 : 40} c={MUTED} w={500}>госвузы: обычно 5 000–6 000 €</Sans></Fade>
      <PriceChart width={v ? 940 : 1450} />
      <Fade at="f9"><Hand s={v ? 50 : 52} c={R}>Турин: всё на итальянском, онлайн без визы</Hand></Fade>
      <Fade at="f9+3.5"><Sans s={22} c={MUTED} w={500}>по сайтам вузов; цены меняются, сверяйте на текущий год</Sans></Fade>
    </Col>
  );
};

const F_Gives: React.FC = () => {
  const { v } = useT();
  const w = v ? 400 : 330;
  const items = [
    { at: "f10+1.2", label: "закрытый 12-й год", icon: <Num s={120} c={G}>12</Num> },
    { at: "f10+2.4", label: "виза и ВНЖ", icon: <ItalyIcon w={110} /> },
    { at: "f10+4.4", label: "язык", icon: <Num s={110} c={G}>Ciao</Num> },
    { at: "f10+5.2", label: "год адаптации", icon: <UniIcon w={140} /> },
  ];
  return (
    <Col gap={v ? 40 : 46}>
      <Head at="f10">что даёт очный Foundation</Head>
      <div style={{ display: "grid", gridTemplateColumns: v ? "1fr 1fr" : "repeat(4, 1fr)", gap: v ? 20 : 30 }}>
        {items.map((it, i) => <Tile key={i} at={it.at} w={w} label={it.label} icon={it.icon} />)}
      </div>
    </Col>
  );
};

const F_Honest: React.FC = () => {
  const { v } = useT();
  const W = v ? 900 : 1200;
  const lane = (at: At, label: string, gate: boolean) => (
    <Fade at={at} y={30}>
      <div style={{ width: W, display: "flex", alignItems: "center", gap: 26, textAlign: "left" }}>
        <Sans s={v ? 40 : 44} c={INK} style={{ width: v ? 330 : 440 }}>{label}</Sans>
        <div style={{ flex: 1, position: "relative", height: 60, borderRadius: 30, background: "#E3F2E8", border: `4px solid ${G}`, boxSizing: "border-box" }}>
          {gate ? <div style={{ position: "absolute", left: "48%", top: -26, bottom: -26, width: 14, borderRadius: 7, background: R }} /> : null}
        </div>
        {gate ? <Script s={70} c={R} rot={-2}>тест</Script> : <Tick at={`${at}+0.5`} size={56} />}
      </div>
    </Fade>
  );
  return (
    <Col gap={v ? 44 : 44}>
      <Head at="f11" swash={R}>честно</Head>
      <Fade at="f11+0.6"><Sans s={v ? 56 : 62}>Foundation <span style={{ color: R }}>не гарантирует</span> поступление</Sans></Fade>
      {lane("f12", "свободный набор", false)}
      {lane("f12+0.8", "ограниченный набор", true)}
    </Col>
  );
};

const C_Rule: React.FC = () => {
  const { v, t, T } = useT();
  const row = (at: At, a: string, b: string, ok: boolean) => (
    <Fade at={at} y={40}>
      <div style={{ display: "flex", alignItems: "center", gap: v ? 14 : 30 }}>
        <Pill label="колледж" value={a} />
        <Num s={v ? 90 : 100} c={ok ? G : R}>{ok ? "=" : "≠"}</Num>
        <Pill label="Италия" value={b} />
        {v ? null : <Tick at={`${at}+0.6`} size={80} ok={ok} />}
      </div>
    </Fade>
  );
  if (t < T.c3)
    return (
      <Col gap={v ? 40 : 40}>
        <Head at="c1">смежный профиль</Head>
        {row("c2", "Дизайн", "Дизайн", true)}
        {row("c2+1.7", "Экономика", "Дизайн", false)}
      </Col>
    );
  return (
    <Col gap={v ? 50 : 50}>
      <Head at="c3">нужен полный диплом</Head>
      <div style={{ display: "flex", flexDirection: v ? "column" : "row", alignItems: "center", gap: v ? 40 : 110 }}>
        <Fade at="c3+1.6"><div style={{ position: "relative" }}><Sans s={v ? 84 : 96} c={MUTED}>справка</Sans><Strike at="c3+3.6" /></div></Fade>
        <Fade at="c3+2.6"><div style={{ display: "flex", alignItems: "center", gap: 24 }}><Sans s={v ? 84 : 96} c={G}>диплом</Sans><Tick at="c3+3.4" size={84} /></div></Fade>
      </div>
    </Col>
  );
};

const Y_Credits: React.FC = () => {
  const { v, t, T } = useT();
  const fill = useP("y2", 2.0);
  const mine = useP("y3", 1.4);
  const ring = v ? 420 : 460;
  if (t < T.y2)
    return (
      <Col gap={30}>
        <Head at="y1" c={M} swash={M}>кредиты</Head>
        <div style={{ display: "flex", alignItems: "center", gap: v ? 24 : 40 }}>
          <Pop at="y1+1.0"><Num s={v ? 150 : 190} c={CREAM}>ECTS</Num></Pop>
          <Fade at="y1+1.8"><Num s={v ? 100 : 120} c={M}>=</Num></Fade>
          <Pop at="y1+2.8"><Num s={v ? 150 : 190} c={CREAM}>CFU</Num></Pop>
        </div>
      </Col>
    );
  return (
    <Split gap={v ? 40 : 120}>
      <div style={{ position: "relative", width: ring, height: ring }}>
        <Ring value={fill} size={ring} color={M} track="rgba(255,252,249,0.12)" />
        <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
          <Num s={ring * 0.4} c={CREAM}>{Math.round(60 * fill)}</Num>
          <Script s={56} c={M} rot={-2}>кредитов = год</Script>
        </div>
      </div>
      <div style={{ textAlign: v ? "center" : "left", opacity: mine }}>
        <Script s={v ? 80 : 84} c={CREAM}>ваш первый курс</Script>
        {[
          { at: "y3+0.4", t: "≥ 60 кредитов" },
          { at: "y3+2.2", t: "все экзамены сданы" },
          { at: "y4", t: "сверка с деканатом" },
        ].map((r, i) => (
          <Fade key={i} at={r.at} x={-30} y={0} style={{ display: "flex", alignItems: "center", gap: 20, marginTop: 22, justifyContent: v ? "center" : "flex-start" }}>
            <Tick at={`${r.at}+0.3`} size={54} />
            <Sans s={v ? 48 : 50} c={CREAM}>{r.t}</Sans>
          </Fade>
        ))}
      </div>
    </Split>
  );
};

const COMPARE = [
  { at: "s1", name: "Foundation", where: "в Италии", cost: "2 000–8 500 €", cond: "11 лет школы" },
  { at: "s2", name: "Колледж", where: "дома", cost: "по месту учёбы", cond: "только по профилю" },
  { at: "s3", name: "Первый курс", where: "дома", cost: "по месту учёбы", cond: "60 кредитов, без долгов" },
];
const Compare: React.FC = () => {
  const { v } = useT();
  if (v)
    return (
      <Col gap={22}>
        <Head at="s0">что выбрать</Head>
        {COMPARE.map((c, i) => (
          <Fade key={i} at={c.at} y={30}>
            <Card style={{ width: 920, padding: "22px 30px", textAlign: "left", borderColor: i === 0 ? G : LINE, borderWidth: 3 }}>
              <Script s={64} c={i === 0 ? R : DG} rot={-1}>{c.name}</Script>
              <Sans s={34} w={500} style={{ marginTop: 6 }}>{c.where} · {c.cost}</Sans>
              <Sans s={30} c={MUTED} w={500} style={{ marginTop: 4 }}>{c.cond}</Sans>
            </Card>
          </Fade>
        ))}
      </Col>
    );
  const cols = ["", "где", "стоимость", "условие"];
  return (
    <Col gap={34}>
      <Head at="s0">что выбрать</Head>
      <div style={{ width: 1500, background: "#fff", borderRadius: 34, border: `2px solid ${LINE}`, overflow: "hidden", boxShadow: "0 30px 70px rgba(217,67,75,0.12)" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1.1fr 0.8fr 1fr 1.3fr", padding: "18px 36px", background: P }}>
          {cols.map((c) => <Sans key={c} s={26} c={MUTED} w={500} style={{ textAlign: "left", letterSpacing: "0.08em" }}>{c.toUpperCase()}</Sans>)}
        </div>
        {COMPARE.map((c, i) => (
          <Fade key={i} at={c.at} y={20}>
            <div style={{ display: "grid", gridTemplateColumns: "1.1fr 0.8fr 1fr 1.3fr", padding: "26px 36px", borderTop: `2px solid ${LINE}`, alignItems: "center", textAlign: "left" }}>
              <Script s={70} c={i === 0 ? R : DG} rot={-2}>{c.name}</Script>
              <Sans s={38}>{c.where}</Sans>
              <Sans s={38}>{c.cost}</Sans>
              <Sans s={34} w={500}>{c.cond}</Sans>
            </div>
          </Fade>
        ))}
      </div>
    </Col>
  );
};

const Depends: React.FC = () => {
  const { v } = useT();
  return (
    <Col gap={v ? 40 : 40}>
      <Head at="e1" c={CREAM} swash={M}>ваш путь зависит от</Head>
      <div style={{ display: "flex", flexDirection: v ? "column" : "row", gap: v ? 24 : 60 }}>
        {["документов", "бюджета", "сроков"].map((w, i) => (
          <Pop key={w} at={`e1+${1.4 + i * 0.7}`}>
            <div style={{ background: CREAM, borderRadius: 999, padding: "18px 50px" }}><Script s={v ? 72 : 76} c={DG} rot={-2}>{w}</Script></div>
          </Pop>
        ))}
      </div>
    </Col>
  );
};

const CTA: React.FC<{ at: string; tgAt: string; label: string }> = ({ at, tgAt, label }) => {
  const { v } = useT();
  const card = useBack(`${at}+0.6`, 0.7);
  const btn = useBack(tgAt, 0.5);
  return (
    <Col gap={v ? 44 : 34}>
      <Head at={at} c={CREAM} swash={M} s={v ? 100 : 104}>сопровождаем до зачисления</Head>
      <div style={{ opacity: Math.min(1, card * 2), transform: `translateY(${(1 - card) * 60}px) scale(${0.85 + 0.15 * card})`, width: v ? 900 : 920, borderRadius: 44, background: CREAM, padding: 40, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 34, textAlign: "left", boxShadow: "0 40px 90px rgba(0,0,0,0.25)" }}>
        <div style={{ width: 150, height: 150, borderRadius: 75, background: "#fff", border: `5px solid ${M}`, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center" }}><Img src={staticFile("laurel.png")} style={{ width: 100 }} /></div>
        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <svg width={38} height={38} viewBox="0 0 24 24"><circle cx={12} cy={12} r={12} fill={G} /><path d="M17.6 7.2 5.9 11.7c-.6.2-.6 1 0 1.2l2.9.9 1.1 3.5c.2.5.8.6 1.2.3l1.6-1.5 3 2.2c.5.3 1 .1 1.2-.5l1.9-9.6c.1-.6-.5-1.2-1.2-1Z" fill="#fff" /></svg>
            <Sans s={26} c={MUTED} w={500} style={{ letterSpacing: "0.12em" }}>TELEGRAM-КАНАЛ</Sans>
          </div>
          <Img src={staticFile("logo.png")} style={{ height: 60, marginTop: 14, display: "block" }} />
          <Script s={48} c={DG} rot={-1} style={{ marginTop: 8 }}>поступление в Италию по шагам</Script>
        </div>
      </div>
      <div style={{ opacity: Math.min(1, btn * 2), transform: `scale(${0.6 + 0.4 * btn})`, background: M, borderRadius: 999, padding: "24px 64px" }}>
        <Sans s={42} c={DG}>{label}</Sans>
      </div>
    </Col>
  );
};

// ---------- atmospheres ----------

type Atmo = "cream" | "pink" | "green" | "mint" | "paper" | "night";
const isDark = (a: Atmo) => a === "green" || a === "night";

const ItalyGhost: React.FC<{ w: number; c: string; style?: React.CSSProperties }> = ({ w, c, style }) => (
  <svg width={w} viewBox={`0 0 ${ITALY_VIEWBOX.width} ${ITALY_VIEWBOX.height}`} style={{ position: "absolute", ...style }}>
    <path d={ITALY_PATH} fill={c} />
  </svg>
);

const Backdrop: React.FC<{ a: Atmo; w: number; h: number }> = ({ a, w, h }) => {
  const { t, v } = useT();
  const drift = Math.sin(t * 0.35) * 12;
  if (a === "cream" || a === "pink")
    return (
      <AbsoluteFill style={{ background: a === "pink" ? P : CREAM }}>
        <AbsoluteFill style={{ backgroundImage: `radial-gradient(${a === "pink" ? "rgba(217,67,75,0.16)" : "rgba(27,94,52,0.13)"} 2px, transparent 2.4px)`, backgroundSize: "40px 40px" }} />
        <Img src={staticFile("shapes/pentagon-mint.png")} style={{ position: "absolute", width: v ? 520 : 470, left: w * (a === "pink" ? -0.14 : 0.78), top: h * (a === "pink" ? 0.66 : -0.12) + drift, rotate: `${18 + t * 2}deg`, opacity: 0.85 }} />
        <Img src={staticFile("shapes/pentagon-pink.png")} style={{ position: "absolute", width: v ? 520 : 470, left: w * (a === "pink" ? 0.8 : -0.15), top: h * (a === "pink" ? -0.1 : 0.72) - drift, rotate: `${-14 - t * 1.6}deg`, opacity: a === "pink" ? 0.55 : 0.85 }} />
      </AbsoluteFill>
    );
  if (a === "mint")
    return (
      <AbsoluteFill style={{ background: "#EEF7F1" }}>
        <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(27,94,52,0.07) 2px, transparent 2px), linear-gradient(90deg, rgba(27,94,52,0.07) 2px, transparent 2px)", backgroundSize: "80px 80px" }} />
        <ItalyGhost w={v ? 900 : 760} c="rgba(47,141,79,0.08)" style={{ right: v ? -260 : -80, top: v ? 520 : 40 + drift, rotate: "-8deg" }} />
        {[0, 1, 2].map((i) => <div key={i} style={{ position: "absolute", left: v ? -240 : -200, top: v ? 120 : 640, width: 520 + i * 180, height: 520 + i * 180, marginLeft: -i * 90, marginTop: -i * 90, borderRadius: 999, border: "3px solid rgba(47,141,79,0.10)" }} />)}
      </AbsoluteFill>
    );
  if (a === "paper")
    return (
      <AbsoluteFill style={{ background: "#FFF8EE" }}>
        <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(30,30,30,0.07) 2px, transparent 2px)", backgroundSize: "100% 64px", backgroundPosition: "0 22px" }} />
        <div style={{ position: "absolute", top: 0, bottom: 0, left: v ? 50 : 90, width: 3, background: "rgba(217,67,75,0.45)" }} />
        <div style={{ position: "absolute", right: v ? -120 : 80, bottom: v ? 160 : -60, transform: `rotate(${-10 + drift * 0.2}deg)`, opacity: 0.12 }}><DiplomaIcon w={v ? 520 : 520} /></div>
      </AbsoluteFill>
    );
  if (a === "night")
    return (
      <AbsoluteFill style={{ background: `radial-gradient(circle at 70% 30%, #1E3A2A 0%, ${NIGHT} 60%)` }}>
        <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(163,217,177,0.06) 2px, transparent 2px), linear-gradient(90deg, rgba(163,217,177,0.06) 2px, transparent 2px)", backgroundSize: "60px 60px" }} />
        <div style={{ position: "absolute", left: w * 0.08, top: h * 0.62 + drift, fontFamily: SERIF, fontWeight: 800, fontSize: v ? 420 : 520, color: "rgba(163,217,177,0.05)" }}>60</div>
      </AbsoluteFill>
    );
  return (
    <AbsoluteFill style={{ background: DG }}>
      <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(163,217,177,0.14) 2px, transparent 2.4px)", backgroundSize: "40px 40px" }} />
      <ItalyGhost w={v ? 820 : 700} c="rgba(163,217,177,0.07)" style={{ right: v ? -200 : 40, top: v ? 700 : 60 - drift, rotate: "8deg" }} />
    </AbsoluteFill>
  );
};

type Scene = { from: string; C: React.FC; a: Atmo; ch: number };

const YT_SCENES: Scene[] = [
  { from: "h1", C: () => <Hook a="h1" b="h2" c="h3" />, a: "cream", ch: 0 },
  { from: "p1", C: Problem, a: "pink", ch: 0 },
  { from: "p4", C: () => <Paths at="p4" on={["p4+1.6", "p4+2.6", "p4+3.8"]} />, a: "cream", ch: 0 },
  { from: "f0", C: () => <Chapter at="f0" n="01" title="Foundation" sub="подготовительный год в Италии" icon={<UniIcon w={210} />} />, a: "green", ch: 1 },
  { from: "f1", C: F_What, a: "mint", ch: 1 },
  { from: "f4", C: F_Price, a: "mint", ch: 1 },
  { from: "f10", C: F_Gives, a: "mint", ch: 1 },
  { from: "f11", C: F_Honest, a: "cream", ch: 1 },
  { from: "c0", C: () => <Chapter at="c0" n="02" title="Колледж" sub="диплом по профилю" icon={<DiplomaIcon w={210} />} />, a: "green", ch: 2 },
  { from: "c1", C: C_Rule, a: "paper", ch: 2 },
  { from: "y0", C: () => <Chapter at="y0" n="03" title="Первый курс" sub="в вузе своей страны" icon={<BooksIcon w={210} />} />, a: "green", ch: 3 },
  { from: "y1", C: Y_Credits, a: "night", ch: 3 },
  { from: "s0", C: Compare, a: "pink", ch: 4 },
  { from: "e1", C: Depends, a: "green", ch: 4 },
  { from: "e2", C: () => <CTA at="e2" tgAt="e3" label="Ссылка в описании" />, a: "green", ch: 4 },
];

const ReelPrice: React.FC = () => (
  <Col gap={36}>
    <Head at="r4" s={100}>почти всегда платный</Head>
    <PriceChartReel />
  </Col>
);
const PriceChartReel: React.FC = () => {
  const { T } = useT();
  const base = T.r4;
  const rows = [
    { at: base + 1.6, name: "Турин, онлайн", lo: 1300, hi: 2000, c: M },
    { at: base + 2.4, name: "Павия", lo: 5000, hi: 5000, c: G },
    { at: base + 2.9, name: "Падуя", lo: 6000, hi: 6000, c: G },
  ];
  return (
    <div style={{ width: 940, display: "flex", flexDirection: "column", gap: 18 }}>
      {rows.map((r, i) => <PriceRow key={i} p={{ ...r, at: r.at as unknown as string }} labelW={300} barW={430} max={6500} />)}
    </div>
  );
};

const ReelYear: React.FC = () => {
  const fill = useP("r6+1.2", 1.8);
  return (
    <Col gap={30}>
      <Head at="r6" c={M} swash={M}>первый курс</Head>
      <div style={{ position: "relative", width: 420, height: 420 }}>
        <Ring value={fill} size={420} color={M} track="rgba(255,252,249,0.12)" />
        <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
          <Num s={170} c={CREAM}>{Math.round(60 * fill)}</Num>
          <Script s={54} c={M} rot={-2}>кредитов</Script>
        </div>
      </div>
      <Fade at="r6+2.6" style={{ display: "flex", alignItems: "center", gap: 18 }}><Tick at="r6+2.8" size={54} /><Sans s={48} c={CREAM}>без долгов</Sans></Fade>
    </Col>
  );
};

const ReelCollege: React.FC = () => (
  <Col gap={36}>
    <Head at="r5">колледж</Head>
    <Fade at="r5+1.4"><div style={{ display: "flex", alignItems: "center", gap: 14 }}><Pill label="колледж" value="Дизайн" /><Num s={90} c={G}>=</Num><Pill label="Италия" value="Дизайн" /></div></Fade>
    <Fade at="r5+2.2"><Hand s={60} c={R}>только по профилю</Hand></Fade>
  </Col>
);

const ReelFound: React.FC = () => (
  <Col gap={44}>
    <Fade at="r3"><Sans s={34} c={M} style={{ letterSpacing: "0.2em" }}>ПУТЬ 01 · САМЫЙ ПОПУЛЯРНЫЙ</Sans></Fade>
    <Fade at="r3+0.3"><Script s={180} c={CREAM}>Foundation</Script></Fade>
    <Pop at="r3+1.6"><div style={{ width: 260, height: 260, borderRadius: 999, background: CREAM, display: "flex", alignItems: "center", justifyContent: "center" }}><UniIcon w={170} /></div></Pop>
    <Fade at="r3+2.6"><Sans s={46} c={M} w={500}>подготовительный год в Италии</Sans></Fade>
  </Col>
);

const REEL_SCENES: Scene[] = [
  { from: "r1", C: () => <Hook a="r1" b="r1+2.2" c="r1+3.2" />, a: "cream", ch: 0 },
  { from: "r2", C: () => <Paths at="r2" on={["r2+0.9", "r2+1.4", "r2+1.9"]} title="три пути" />, a: "cream", ch: 0 },
  { from: "r3", C: ReelFound, a: "green", ch: 1 },
  { from: "r4", C: ReelPrice, a: "mint", ch: 1 },
  { from: "r5", C: ReelCollege, a: "paper", ch: 2 },
  { from: "r6", C: ReelYear, a: "night", ch: 3 },
  { from: "r7", C: () => <CTA at="r7" tgAt="r7+2.4" label="Ссылка в профиле" />, a: "green", ch: 4 },
];

// ---------- chrome ----------

const TopBar: React.FC<{ width: number; dark: boolean; ch: number }> = ({ width, dark, ch }) => (
  <div style={{ width, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
    <div style={{ background: "#fff", borderRadius: 14, padding: "8px 14px" }}>
      <Img src={staticFile("logo.png")} style={{ height: 40, display: "block" }} />
    </div>
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      {[1, 2, 3].map((n) => {
        const on = ch === n;
        const done = ch > n;
        return <div key={n} style={{ width: on ? 46 : 16, height: 16, borderRadius: 8, background: on || done ? (dark ? M : G) : dark ? "rgba(255,252,249,0.3)" : LINE, opacity: done ? 0.55 : 1 }} />;
      })}
      <div style={{ display: "flex", width: 42, height: 10, borderRadius: 5, overflow: "hidden", marginLeft: 10 }}>
        <div style={{ flex: 1, background: "#009246" }} /><div style={{ flex: 1, background: "#fff" }} /><div style={{ flex: 1, background: "#CE2B37" }} />
      </div>
    </div>
  </div>
);

const KEY = /\d|Foundation|Италии|Италию|колледж|курс|кредит|евро|виз|профил|долг|Telegram|платн/i;

const Captions: React.FC<{ ids: string[]; dark: boolean }> = ({ ids, dark }) => {
  const { t, T } = useT();
  const id = [...ids].reverse().find((i) => t >= T[i]);
  if (!id || t > T[id] + VO[id] + 0.15) return null;
  const words = TEXT[id].split(/\s+/);
  const groups: string[][] = [];
  let g: string[] = [];
  for (const w of words) {
    g.push(w);
    if (g.length === 3 || g.join(" ").length > 18 || /[.,:?!]$/.test(w)) { groups.push(g); g = []; }
  }
  if (g.length) groups.push(g);
  const total = groups.reduce((a, x) => a + x.join(" ").length + 1, 0);
  let acc = 0;
  let cur = groups[0];
  let c0 = T[id];
  for (const gr of groups) {
    const s = T[id] + (acc / total) * VO[id];
    if (t >= s) { cur = gr; c0 = s; }
    acc += gr.join(" ").length + 1;
  }
  const pop = interpolate(t, [c0, c0 + 0.15], [0.9, 1], clamp);
  return (
    <div style={{ textAlign: "center", transform: `scale(${pop})` }}>
      <span style={{ display: "inline-block", background: dark ? CREAM : INK, borderRadius: 18, padding: "10px 26px" }}>
        {cur.map((w, i) => (
          <span key={i} style={{ fontFamily: INTER_TIGHT, fontWeight: 700, fontSize: 50, letterSpacing: "-0.02em", color: KEY.test(w) ? (dark ? G : M) : dark ? INK : CREAM, marginRight: i < cur.length - 1 ? "0.25em" : 0 }}>{w}</span>
        ))}
      </span>
    </div>
  );
};

export const ExplainerV3: React.FC<V3Props> = ({ mode }) => {
  const frame = useCurrentFrame();
  const { durationInFrames, width, height } = useVideoConfig();
  const t = frame / FPS;
  const v = mode === "reel";
  const { T, end } = timeline(mode);
  const scenes = v ? REEL_SCENES : YT_SCENES;
  const starts = scenes.map((s) => T[s.from]);
  let idx = 0;
  starts.forEach((s, i) => {
    if (t >= s - 0.05) idx = i;
  });
  const cur = scenes[idx];
  const prev = scenes[Math.max(0, idx - 1)];
  const curStart = starts[idx];
  const bgK = idx === 0 ? 1 : interpolate(t, [curStart - 0.1, curStart + 0.55], [0, 1], { ...clamp, easing: OUT });
  const dark = isDark(cur.a);
  const box = v ? { x: 70, y: 350, w: 940, h: 920 } : { x: 110, y: 140, w: 1700, h: 870 };

  return (
    <Ctx.Provider value={{ t, v, T, end }}>
      <AbsoluteFill style={{ overflow: "hidden", backgroundColor: CREAM }}>
        <Backdrop a={prev.a} w={width} h={height} />
        {prev.a !== cur.a || idx === 0 ? (
          <AbsoluteFill style={{ clipPath: `circle(${bgK * 150}% at ${v ? "50% 45%" : "50% 50%"})` }}>
            <Backdrop a={cur.a} w={width} h={height} />
          </AbsoluteFill>
        ) : null}
        <div style={{ position: "absolute", left: v ? 70 : 110, top: v ? 250 : 50 }}>
          <TopBar width={v ? 940 : 1700} dark={dark} ch={cur.ch} />
        </div>
        <div style={{ position: "absolute", left: box.x, top: box.y, width: box.w, height: box.h }}>
          {scenes.map((sc, i) => {
            const s = starts[i];
            const e = i + 1 < scenes.length ? starts[i + 1] : end + 5;
            if (t < s - 0.05 || t > e + 0.3) return null;
            const kin = interpolate(t, [s - 0.05, s + 0.45], [0, 1], { ...clamp, easing: OUT });
            const kout = interpolate(t, [e - 0.05, e + 0.3], [1, 0], clamp);
            return (
              <div key={i} style={{ position: "absolute", inset: 0, opacity: Math.min(kin, kout), transform: `translateY(${(1 - kin) * 40 - (1 - kout) * 40}px)` }}>
                <sc.C />
              </div>
            );
          })}
        </div>
        {v ? (
          <div style={{ position: "absolute", left: 70, top: 1310, width: 940 }}>
            <Captions ids={ORDER.reel} dark={dark} />
          </div>
        ) : null}
        <div style={{ position: "absolute", left: 0, bottom: 0, height: 8, width: `${(frame / durationInFrames) * 100}%`, background: dark ? M : G }} />
      </AbsoluteFill>

      {ORDER[mode].map((id) => (
        <Sequence key={id} from={Math.round(T[id] * FPS)} durationInFrames={Math.ceil((VO[id] + 0.5) * FPS)} layout="none">
          <Audio src={staticFile(`explainer/v3/${id}.mp3`)} />
        </Sequence>
      ))}
      <Audio src={staticFile("music/lo-fi-02.mp3")} loop volume={(f) => interpolate(f, [0, 30, durationInFrames - 45, durationInFrames], [0, 0.07, 0.07, 0], clamp)} />
      {starts.slice(1).map((s, i) => (
        <Sequence key={`w${i}`} from={Math.max(0, Math.round(s * FPS) - 4)} durationInFrames={30} layout="none">
          <Audio src={staticFile("sfx/gx/whoosh-cine.wav")} volume={0.07} />
        </Sequence>
      ))}
    </Ctx.Provider>
  );
};
