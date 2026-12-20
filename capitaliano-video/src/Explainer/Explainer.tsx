import { Audio } from "@remotion/media";
import React, { createContext, useContext } from "react";
import { AbsoluteFill, Easing, Img, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ACCENT, CURSIVE, INTER_TIGHT, SERIF } from "../Capitaliano/brand";
import { BooksIcon, DiplomaIcon, ItalyIcon, UniIcon } from "../Ads/Icons12";
import { chunks, END, REEL_CUTS } from "./script";

// «12-й год для вузов Италии», v2. One idea per screen, big type in the brand
// fonts, and one through-line: the route to Italy with three stations.
// Scenes are keyed to source-audio seconds; the Reels cut stitches REEL_CUTS.

const G = "rgb(47,141,79)";
const DG = "#1B5E34";
const R = "#D9434B";
const P = "#FDE6E6";
const M = "#A3D9B1";
const INK = "#1E1E1E";
const MUTED = "#8A857C";
const CREAM = "#FFFCF9";
const LINE = "#E8E1D6";

export type Mode = "yt" | "reel";
export type ExplainerProps = { mode: Mode; tg?: string };

const FPS = 30;
const reelLen = REEL_CUTS.reduce((a, [s, e]) => a + (e - s), 0);
export const explainerFrames = (mode: Mode) => Math.ceil((mode === "yt" ? END : reelLen) * FPS);

const mapTime = (mode: Mode, sec: number) => {
  if (mode === "yt") return { t: sec, piece: -1, lastCut: -10 };
  let acc = 0;
  let lastCut = -10;
  for (const [s, e] of REEL_CUTS) {
    const d = e - s;
    if (sec < acc + d) return { t: s + (sec - acc), piece: s, lastCut };
    acc += d;
    lastCut = acc;
  }
  const [s, e] = REEL_CUTS[REEL_CUTS.length - 1];
  return { t: e, piece: s, lastCut };
};

const Ctx = createContext({ t: 0, piece: -1, v: false, tg: "" });
const useT = () => useContext(Ctx);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const OUT = Easing.bezier(0.16, 1, 0.3, 1);

// eased progress of something that starts at source second `at`; in the Reels
// cut anything that started before the current piece animates in at its start
const useP = (at: number, d = 0.6) => {
  const { t, piece } = useT();
  const s = Math.max(at, piece);
  return interpolate(t, [s, s + d], [0, 1], { ...clamp, easing: OUT });
};
const useBack = (at: number, d = 0.5) => {
  const { t, piece } = useT();
  const s = Math.max(at, piece);
  return interpolate(t, [s, s + d], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.8)) });
};

// masked line reveal: text slides up out of an invisible slot
const Reveal: React.FC<{ at: number; children: React.ReactNode; style?: React.CSSProperties; d?: number }> = ({ at, children, style, d = 0.7 }) => {
  const k = useP(at, d);
  return (
    <div style={{ overflow: "hidden", paddingBottom: "0.08em", ...style }}>
      <div style={{ transform: `translateY(${(1 - k) * 105}%)`, opacity: k > 0 ? 1 : 0 }}>{children}</div>
    </div>
  );
};

const Fade: React.FC<{ at: number; y?: number; x?: number; d?: number; style?: React.CSSProperties; children?: React.ReactNode }> = ({ at, y = 30, x = 0, d = 0.6, style, children }) => {
  const k = useP(at, d);
  return <div style={{ opacity: k, transform: `translate(${(1 - k) * x}px, ${(1 - k) * y}px)`, ...style }}>{children}</div>;
};

const Pop: React.FC<{ at: number; style?: React.CSSProperties; children?: React.ReactNode }> = ({ at, style, children }) => {
  const k = useBack(at);
  return <div style={{ opacity: Math.min(1, k * 2.5), transform: `scale(${0.3 + 0.7 * k})`, ...style }}>{children}</div>;
};

// ---------- type ----------

const Sans: React.FC<{ s: number; c?: string; w?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ s, c = INK, w = 700, style, children }) => (
  <div style={{ fontFamily: INTER_TIGHT, fontWeight: w, fontSize: s, lineHeight: 1.02, letterSpacing: "-0.035em", color: c, ...style }}>{children}</div>
);
const Num: React.FC<{ s: number; c?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ s, c = G, style, children }) => (
  <div style={{ fontFamily: SERIF, fontWeight: 800, fontSize: s, lineHeight: 0.9, letterSpacing: "-0.02em", color: c, ...style }}>{children}</div>
);
const Script: React.FC<{ s: number; c?: string; rot?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ s, c = R, rot = -4, style, children }) => (
  <div style={{ fontFamily: ACCENT, fontSize: s * 1.45, lineHeight: 1.05, color: c, transform: `rotate(${rot}deg)`, whiteSpace: "nowrap", ...style }}>{children}</div>
);
const Hand: React.FC<{ s: number; c?: string; rot?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ s, c = R, rot = -3, style, children }) => (
  <div style={{ fontFamily: CURSIVE, fontWeight: 700, fontSize: s, lineHeight: 1, color: c, transform: `rotate(${rot}deg)`, whiteSpace: "nowrap", ...style }}>{children}</div>
);

const Swash: React.FC<{ at: number; w: number; c?: string; style?: React.CSSProperties }> = ({ at, w, c = R, style }) => {
  const k = useP(at, 0.6);
  return (
    <svg width={w} height={30} viewBox="0 0 300 30" preserveAspectRatio="none" style={{ display: "block", overflow: "visible", ...style }}>
      <path d="M4 20 C 80 6, 180 4, 296 14" fill="none" stroke={c} strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} />
    </svg>
  );
};

const StrikeThrough: React.FC<{ at: number; c?: string }> = ({ at, c = R }) => {
  const k = useP(at, 0.4);
  return <div style={{ position: "absolute", left: -10, right: -10, top: "50%", height: 8, background: c, borderRadius: 6, transformOrigin: "left", transform: `scaleX(${k}) rotate(-3deg)` }} />;
};

const Tick: React.FC<{ at: number; size: number; ok?: boolean }> = ({ at, size, ok = true }) => {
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

const Center: React.FC<{ children: React.ReactNode; gap?: number; style?: React.CSSProperties }> = ({ children, gap = 30, style }) => (
  <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", gap, ...style }}>{children}</div>
);

// ---------- the route: the through-line of the whole video ----------

const STATIONS = [
  { name: "Колледж", icon: (w: number) => <DiplomaIcon w={w} /> },
  { name: "Первый курс", icon: (w: number) => <BooksIcon w={w} /> },
  { name: "Foundation", icon: (w: number) => <UniIcon w={w} /> },
];

const Station: React.FC<{ at: number; x: number; top: number; iw: number; name: string; icon: React.ReactNode; big: boolean; dim: boolean }> = ({ at, x, top, iw, name, icon, big, dim }) => {
  const k = useBack(at, 0.55);
  return (
    <div style={{ position: "absolute", left: x, top: 0, height: "100%", opacity: dim ? 0.28 : 1 }}>
      <div style={{ position: "absolute", left: -iw / 2, top: top - iw - 34, width: iw, opacity: Math.min(1, k * 2), transform: `translateY(${(1 - k) * 30}px) scale(${0.6 + 0.4 * k})` }}>{icon}</div>
      <div style={{ position: "absolute", left: -22, top: top - 22, width: 44, height: 44, borderRadius: 22, background: k > 0.4 ? G : "#fff", border: `7px solid ${k > 0.4 ? DG : LINE}`, boxSizing: "border-box", transform: `scale(${1 + 0.35 * Math.sin(Math.min(1, k) * Math.PI)})` }} />
      <div style={{ position: "absolute", left: -160, width: 320, top: top + 42, opacity: k, textAlign: "center" }}>
        <Sans s={big ? 36 : 30}>{name}</Sans>
      </div>
    </div>
  );
};

const Route: React.FC<{ at: number; on: number[]; width: number; big?: boolean; pick?: number }> = ({ at, on, width, big = true, pick = -1 }) => {
  const line = useP(at, 1.4);
  const iw = big ? 130 : 96;
  const xs = [0.22, 0.49, 0.76];
  const top = big ? 190 : 150;
  return (
    <div style={{ position: "relative", width, height: big ? 300 : 250 }}>
      <svg width={width} height={40} viewBox={`0 0 ${width} 40`} style={{ position: "absolute", left: 0, top: top - 20, overflow: "visible" }}>
        <line x1={20} y1={20} x2={width - 40} y2={20} stroke={LINE} strokeWidth={10} strokeLinecap="round" />
        <line x1={20} y1={20} x2={20 + (width - 60) * line} y2={20} stroke={G} strokeWidth={10} strokeLinecap="round" />
        <circle cx={20} cy={20} r={16} fill={INK} />
      </svg>
      <div style={{ position: "absolute", left: 0, top: top + 34, width: 150 }}>
        <Sans s={big ? 26 : 24} c={MUTED} w={500} style={{ letterSpacing: "-0.01em", textAlign: "left" }}>11 классов</Sans>
      </div>
      {xs.map((x, i) => (
        <Station key={i} at={on[i]} x={x * width} top={top} iw={iw} name={STATIONS[i].name} icon={STATIONS[i].icon(iw)} big={big} dim={pick >= 0 && pick !== i} />
      ))}
      <div style={{ position: "absolute", left: width - 96, top: top - (big ? 110 : 90) }}>
        <Pop at={at + 1.2}><ItalyIcon w={big ? 92 : 74} /></Pop>
      </div>
    </div>
  );
};

// ---------- scenes ----------

const S_Hook: React.FC = () => {
  const { t, v } = useT();
  const count = Math.round(interpolate(t, [0.3, 3.6], [1, 11], { ...clamp, easing: Easing.out(Easing.cubic) }));
  const twelve = useBack(6.0);
  const dots = useP(9.5, 0.8);
  const bridge = useP(11.0, 1.4);
  return (
    <Center gap={v ? 40 : 26}>
      <Reveal at={0.1}><Sans s={v ? 56 : 52} c={MUTED} w={500}>Поступление в Италию</Sans></Reveal>
      <div style={{ display: "flex", alignItems: "flex-end", gap: v ? 20 : 30 }}>
        <Num s={v ? 290 : 300} c={G}>{count}</Num>
        <div style={{ opacity: twelve, transform: `scale(${0.4 + 0.6 * twelve})`, transformOrigin: "left bottom" }}>
          <Num s={v ? 290 : 300} c="transparent" style={{ WebkitTextStroke: `6px ${R}` }}>≠12</Num>
        </div>
      </div>
      <div style={{ display: "flex", gap: v ? 60 : 160 }}>
        <Fade at={2.0}><Sans s={v ? 38 : 34} c={G} w={500}>классов школы</Sans></Fade>
        <Fade at={6.3}><Sans s={v ? 38 : 34} c={R} w={500}>лет ждут вузы</Sans></Fade>
      </div>
      <div style={{ display: "flex", gap: v ? 12 : 18, marginTop: 20, opacity: dots, transform: `translateY(${(1 - dots) * 30}px)` }}>
        {Array.from({ length: 12 }, (_, i) => (
          <div key={i} style={{ width: v ? 58 : 46, height: v ? 58 : 46, borderRadius: 999, background: i < 11 ? G : bridge > 0.95 ? M : "transparent", border: i < 11 ? "none" : `5px dashed ${bridge > 0.95 ? DG : R}`, boxSizing: "border-box", transform: i === 11 ? `scale(${1 + 0.25 * Math.sin(bridge * Math.PI)})` : undefined }} />
        ))}
      </div>
      <Fade at={10.0} y={20}><Script s={v ? 92 : 84} c={R}>как закрыть этот год</Script></Fade>
    </Center>
  );
};

const S_Plan: React.FC = () => {
  const { v } = useT();
  return (
    <Center gap={v ? 50 : 30}>
      <Reveal at={18.0}><Sans s={v ? 84 : 76}>Три рабочих пути</Sans></Reveal>
      <Route at={19.3} on={[23.7, 24.9, 26.0]} width={v ? 920 : 1400} big={!v} />
      <Fade at={28.3}><Hand s={v ? 56 : 52} c={DG}>+ реальная статистика в конце</Hand></Fade>
    </Center>
  );
};

const Arch: React.FC<{ at: number; size: number; locked: number }> = ({ at, size, locked }) => {
  const k = useP(at, 1.2);
  return (
    <svg width={size} height={size * 1.3} viewBox="0 0 200 260" style={{ overflow: "visible" }}>
      <path d="M20 255 V100 A80 80 0 0 1 180 100 V255" fill={P} stroke={R} strokeWidth={8} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} />
      <path d="M100 22 V255" stroke={R} strokeWidth={5} opacity={k} />
      <g transform={`translate(100 160) scale(${locked})`} opacity={Math.min(1, locked)}>
        <rect x={-34} y={-8} width={68} height={58} rx={10} fill={R} />
        <path d="M-20 -8 v-16 a20 20 0 0 1 40 0 v16" fill="none" stroke={R} strokeWidth={9} />
        <circle cx={0} cy={18} r={8} fill="#fff" />
      </g>
    </svg>
  );
};

const S_Problem: React.FC = () => {
  const { v, t } = useT();
  const lock = useBack(47.6, 0.6);
  if (t < 45.3)
    return (
      <Center gap={10}>
        <Reveal at={31.1}><Hand s={v ? 60 : 56} c={R}>проблема 12-го года</Hand></Reveal>
        <Pop at={36.1}><Num s={v ? 420 : 380} c={G}>12</Num></Pop>
        <Reveal at={40.1}><Sans s={v ? 64 : 60}>лет учёбы. Ровно.</Sans></Reveal>
        <Fade at={42.9}><Sans s={v ? 40 : 38} c={MUTED} w={500}>для итальянского бакалавриата</Sans></Fade>
      </Center>
    );
  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: v ? "column" : "row", alignItems: "center", justifyContent: "center", gap: v ? 40 : 120 }}>
      <Arch at={45.3} size={v ? 330 : 330} locked={lock} />
      <div style={{ textAlign: v ? "center" : "left" }}>
        <Reveal at={45.6}><Sans s={v ? 72 : 76}>11 лет школы:</Sans></Reveal>
        <Reveal at={46.4}><Sans s={v ? 72 : 76} c={R}>двери закрыты</Sans></Reveal>
        <Fade at={50.8} style={{ marginTop: 30 }}><Script s={v ? 84 : 80} c={G} rot={-3}>нужно звено</Script></Fade>
      </div>
    </div>
  );
};

const S_Paths: React.FC = () => {
  const { v } = useT();
  return (
    <Center gap={v ? 50 : 30}>
      <Reveal at={54.3}><Sans s={v ? 76 : 76}>Решения есть. Их <span style={{ fontFamily: SERIF, color: G }}>три</span></Sans></Reveal>
      <Route at={54.6} on={[58.6, 60.3, 62.0]} width={v ? 920 : 1400} big={!v} />
      <Fade at={64.8}><Hand s={v ? 52 : 50} c={DG}>разбираем каждый до деталей</Hand></Fade>
    </Center>
  );
};

// full-bleed dark green chapter card
const Chapter: React.FC<{ at: number; n: string; title: string; script: string; icon: React.ReactNode }> = ({ at, n, title, script, icon }) => {
  const { v } = useT();
  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: v ? "column" : "row", alignItems: "center", justifyContent: "center", gap: v ? 40 : 90 }}>
      <Pop at={at + 0.2}><div style={{ width: v ? 300 : 340, height: v ? 300 : 340, borderRadius: 999, background: CREAM, display: "flex", alignItems: "center", justifyContent: "center" }}>{icon}</div></Pop>
      <div style={{ textAlign: v ? "center" : "left" }}>
        <Reveal at={at}><Sans s={v ? 34 : 32} c={M} style={{ letterSpacing: "0.2em" }}>ПУТЬ {n}</Sans></Reveal>
        <Reveal at={at + 0.15}><Sans s={v ? 116 : 130} c={CREAM}>{title}</Sans></Reveal>
        <Fade at={at + 0.6} style={{ marginTop: 20 }}><Script s={v ? 80 : 84} c={P} rot={-3}>{script}</Script></Fade>
      </div>
    </div>
  );
};

const S_CollegeIntro: React.FC = () => <Chapter at={68.5} n="01" title="Колледж" script="только по профилю" icon={<DiplomaIcon w={210} />} />;

const Pill: React.FC<{ label: string; value: string }> = ({ label, value }) => {
  const { v } = useT();
  return (
    <div style={{ background: "#fff", border: `3px solid ${LINE}`, borderRadius: 999, padding: v ? "20px 34px" : "24px 48px", textAlign: "center", minWidth: v ? 330 : 380, boxSizing: "border-box", boxShadow: "0 16px 40px rgba(27,94,52,0.08)" }}>
      <Sans s={24} c={MUTED} w={500} style={{ letterSpacing: "0.02em" }}>{label}</Sans>
      <Sans s={v ? 50 : 56} style={{ marginTop: 6 }}>{value}</Sans>
    </div>
  );
};

const S_CollegeRule: React.FC = () => {
  const { v } = useT();
  const row = (at: number, a: string, b: string, ok: boolean) => (
    <Fade at={at} y={40}>
      <div style={{ display: "flex", alignItems: "center", gap: v ? 16 : 30 }}>
        <Pill label="колледж" value={a} />
        <Num s={v ? 90 : 100} c={ok ? G : R}>{ok ? "=" : "≠"}</Num>
        <Pill label="Италия" value={b} />
        {v ? null : <Tick at={at + 0.6} size={84} ok={ok} />}
      </div>
    </Fade>
  );
  return (
    <Center gap={v ? 40 : 40}>
      <Reveal at={80.7}><Sans s={v ? 62 : 70}>Специальность должна быть</Sans></Reveal>
      <div style={{ marginTop: -24 }}>
        <Fade at={82.4}><Script s={v ? 120 : 130} c={G} rot={-3}>смежной</Script></Fade>
        <Swash at={83.0} w={v ? 360 : 420} c={G} style={{ margin: "-6px auto 0" }} />
      </div>
      {row(86.3, "Дизайн", "Дизайн", true)}
      {row(87.8, "Экономика", "Дизайн", false)}
    </Center>
  );
};

const UNI = [
  { at: 92.6, to: 97.4, name: "Pavia", ru: "Университет Павии", a: "соц. науки", b: "искусственный интеллект" },
  { at: 97.4, to: 99.9, name: "Siena", ru: "Университет Сиены", a: "не по профилю", b: "декоративное искусство" },
  { at: 99.9, to: 104.3, name: "Cattolica", ru: "Католический университет", a: "без совпадения", b: "общего доступа нет" },
];

const S_Unis: React.FC = () => {
  const { v, t } = useT();
  if (t >= 104.3)
    return (
      <Center gap={20}>
        <Reveal at={104.3}><Sans s={v ? 72 : 80}>Сменить профессию</Sans></Reveal>
        <Reveal at={104.6}><Sans s={v ? 72 : 80}>после колледжа</Sans></Reveal>
        <Fade at={105.4}><Script s={v ? 120 : 130} c={R}>не выйдет</Script></Fade>
      </Center>
    );
  const cur = UNI.findIndex((u) => t >= u.at && t < u.to);
  const u = UNI[cur];
  return (
    <>
      <Center gap={v ? 26 : 20}>
        <Reveal at={90.9}><Hand s={v ? 56 : 52} c={DG} rot={0}>реальная практика: ответы вузов</Hand></Reveal>
        {u ? (
          <div key={cur} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: v ? 24 : 18, marginTop: 20 }}>
            <Reveal at={u.at}><Num s={v ? 170 : 190} c={INK}>{u.name}</Num></Reveal>
            <Fade at={u.at + 0.3}><Sans s={34} c={MUTED} w={500}>{u.ru}</Sans></Fade>
            <Fade at={u.at + 0.7}>
              <div style={{ display: "flex", alignItems: "center", gap: 24, marginTop: 20, flexDirection: v ? "column" : "row" }}>
                <Sans s={v ? 52 : 56}>{u.a}</Sans>
                <Num s={70} c={R}>{v ? "↓" : "→"}</Num>
                <Sans s={v ? 52 : 56} c={R}>{u.b}</Sans>
                <Tick at={u.at + 1.1} size={80} ok={false} />
              </div>
            </Fade>
          </div>
        ) : (
          <div style={{ height: v ? 520 : 400 }} />
        )}
      </Center>
    </>
  );
};

const S_Reject: React.FC = () => {
  const { v, t, piece } = useT();
  const s0 = Math.max(108.4, piece);
  const st = interpolate(t, [s0, s0 + 0.28], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  const shake = t > s0 + 0.28 && t < s0 + 0.55 ? Math.sin(t * 120) * 7 : 0;
  if (t < 113.4)
    return (
      <Center gap={50} style={{ transform: `translateX(${shake}px)` }}>
        <div style={{ opacity: st, transform: `rotate(-7deg) scale(${2.2 - 1.2 * st})`, border: `12px solid ${R}`, borderRadius: 28, padding: "10px 60px" }}>
          <Sans s={v ? 170 : 200} c={R} style={{ letterSpacing: "0.04em" }}>ОТКАЗ</Sans>
        </div>
        <Reveal at={109.6}><Sans s={v ? 50 : 56} c={MUTED} w={500}>причина: несовпадение профиля</Sans></Reveal>
      </Center>
    );
  return (
    <Center gap={v ? 50 : 50}>
      <Reveal at={113.4}><Sans s={v ? 52 : 54} c={MUTED} w={500}>в заявку нужен</Sans></Reveal>
      <div style={{ display: "flex", flexDirection: v ? "column" : "row", alignItems: "center", gap: v ? 40 : 110 }}>
        <Fade at={113.8}>
          <div style={{ position: "relative" }}>
            <Sans s={v ? 84 : 96} c={MUTED}>справка</Sans>
            <StrikeThrough at={115.0} />
          </div>
        </Fade>
        <Fade at={116.0}>
          <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
            <Sans s={v ? 84 : 96} c={G}>полный диплом</Sans>
            <Tick at={117.5} size={v ? 80 : 90} />
          </div>
        </Fade>
      </div>
      <Fade at={120.2}><Hand s={v ? 62 : 64} c={R}>шаг влево, шаг вправо = отказ</Hand></Fade>
    </Center>
  );
};

const S_YearIntro: React.FC = () => {
  const { t, v } = useT();
  if (t < 128.5) return <Chapter at={124.1} n="02" title="Первый курс" script="и система кредитов" icon={<BooksIcon w={210} />} />;
  return (
    <Center gap={30}>
      <div style={{ display: "flex", alignItems: "center", gap: v ? 24 : 40 }}>
        <Pop at={128.5}><Num s={v ? 150 : 200} c={CREAM}>ECTS</Num></Pop>
        <Fade at={130.9}><Num s={v ? 100 : 120} c={M}>=</Num></Fade>
        <Pop at={131.6}><Num s={v ? 150 : 200} c={CREAM}>CFU</Num></Pop>
      </div>
      <Fade at={133.3}><Script s={v ? 96 : 110} c={P} rot={-3}>зачётные единицы</Script></Fade>
    </Center>
  );
};

const Ring: React.FC<{ value: number; size: number; color: string; stroke?: number }> = ({ value, size, color, stroke = 30 }) => {
  const r = 100 - stroke / 2;
  const c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" style={{ transform: "rotate(-90deg)" }}>
      <circle cx={100} cy={100} r={r} fill="none" stroke={LINE} strokeWidth={stroke} />
      <circle cx={100} cy={100} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={`${c * value} ${c}`} />
    </svg>
  );
};

const S_Credits: React.FC = () => {
  const { v, t } = useT();
  const fill = useP(142.9, 2.2);
  const mine = useP(148.5, 1.6);
  const short = useP(155.1, 0.9);
  const ring = v ? 430 : 470;
  if (t < 142.7)
    return (
      <Center gap={24}>
        <Reveal at={137.5}><Sans s={64} c={MUTED} w={500}>кредиты считают всё:</Sans></Reveal>
        {["лекции", "домашние задания", "экзамены"].map((w, i) => (
          <Reveal key={w} at={137.8 + i * 0.7}><Sans s={v ? 92 : 100} c={i === 2 ? G : INK}>{w}</Sans></Reveal>
        ))}
      </Center>
    );
  const val = interpolate(short, [0, 1], [1, 52 / 60]);
  const bad = short > 0.3;
  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: v ? "column" : "row", alignItems: "center", justifyContent: "center", gap: v ? 40 : 120 }}>
      <div style={{ position: "relative", width: ring, height: ring }}>
        <Ring value={fill} size={ring} color={G} />
        <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
          <Num s={ring * 0.4} c={G}>{Math.round(60 * fill)}</Num>
          <Sans s={30} c={MUTED} w={500}>кредитов = год</Sans>
        </div>
      </div>
      <div style={{ textAlign: v ? "center" : "left", opacity: mine, transform: `translateY(${(1 - mine) * 30}px)` }}>
        <Sans s={40} c={MUTED} w={500}>ваш первый курс</Sans>
        <div style={{ display: "flex", alignItems: "center", gap: 30, marginTop: 16, justifyContent: v ? "center" : "flex-start" }}>
          <div style={{ width: v ? 560 : 560, height: 60, borderRadius: 30, background: LINE, overflow: "hidden" }}>
            <div style={{ width: `${val * mine * 100}%`, height: "100%", borderRadius: 30, background: bad ? R : G }} />
          </div>
          <Num s={80} c={bad ? R : G}>{Math.round(60 * val * mine)}</Num>
        </div>
        <div style={{ height: 120, marginTop: 20 }}>
          {t >= 155.1 ? <Fade at={155.4}><Script s={v ? 92 : 100} c={R}>год не зачтут</Script></Fade> : <Fade at={149.5}><Hand s={54} c={DG}>нужно доказать равенство</Hand></Fade>}
        </div>
      </div>
    </div>
  );
};

const S_Ahead: React.FC = () => {
  const { v } = useT();
  const steps = [
    { at: 162.8, t: "учебный план" },
    { at: 164.8, t: "деканат" },
    { at: 166.2, t: "учебный отдел" },
  ];
  return (
    <Center gap={v ? 34 : 40}>
      <Reveal at={158.9}><Sans s={v ? 64 : 72}>Действуйте</Sans></Reveal>
      <Fade at={159.6} style={{ marginTop: -24 }}><Script s={v ? 104 : 116} c={G}>на опережение</Script></Fade>
      <div style={{ display: "flex", flexDirection: v ? "column" : "row", gap: v ? 26 : 70, alignItems: v ? "flex-start" : "center", marginTop: 16 }}>
        {steps.map((s, i) => (
          <Fade key={i} at={s.at} y={30}>
            <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
              <Num s={v ? 90 : 96} c={M}>{i + 1}</Num>
              <Sans s={v ? 56 : 52}>{s.t}</Sans>
              <Tick at={s.at + 0.7} size={v ? 60 : 56} />
            </div>
          </Fade>
        ))}
      </div>
    </Center>
  );
};

const S_NoDebts: React.FC = () => {
  const { v } = useT();
  return (
    <Center gap={v ? 30 : 26}>
      <Reveal at={171.4}><Hand s={56} c={DG} rot={0}>главное условие министерства</Hand></Reveal>
      <Reveal at={173.6}><Sans s={v ? 72 : 80}>Все экзамены закрыты</Sans></Reveal>
      <Fade at={174.4} style={{ marginTop: -10 }}><Script s={v ? 150 : 170} c={G}>без долгов</Script></Fade>
      <div style={{ display: "flex", gap: v ? 50 : 80, marginTop: 30 }}>
        <Fade at={177.4}><div style={{ position: "relative" }}><Sans s={v ? 56 : 60} c={MUTED}>хвосты</Sans><StrikeThrough at={177.8} /></div></Fade>
        <Fade at={178.3}><div style={{ position: "relative" }}><Sans s={v ? 56 : 60} c={MUTED}>пересдачи</Sans><StrikeThrough at={178.7} /></div></Fade>
      </div>
    </Center>
  );
};

const S_FoundIntro: React.FC = () => <Chapter at={183.4} n="03" title="Foundation" script="год прямо в Италии" icon={<UniIcon w={210} />} />;

const S_Permit: React.FC = () => {
  const { v } = useT();
  const flip = useP(193.2, 0.9);
  const arrow = useP(196.0, 0.8);
  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: v ? "column" : "row", alignItems: "center", justifyContent: "center", gap: v ? 30 : 60 }}>
      <div style={{ perspective: 1400 }}>
        <div style={{ width: 620, height: 390, borderRadius: 34, background: `linear-gradient(135deg, ${DG} 0%, ${G} 100%)`, padding: 40, boxSizing: "border-box", transform: `rotateY(${(1 - flip) * 70}deg) rotateZ(${-4 + 4 * flip}deg)`, opacity: flip, boxShadow: "0 40px 80px rgba(27,94,52,0.25)", position: "relative", overflow: "hidden" }}>
          <Sans s={22} c={M} w={500} style={{ letterSpacing: "0.18em" }}>PERMESSO DI SOGGIORNO</Sans>
          <Sans s={58} c={CREAM} style={{ marginTop: 16 }}>Студенческий ВНЖ</Sans>
          <div style={{ position: "absolute", right: -30, bottom: -70, opacity: 0.95 }}><ItalyIcon w={230} /></div>
          <div style={{ position: "absolute", left: 40, bottom: 40, display: "flex", gap: 10 }}>
            {[110, 70, 90].map((w, i) => <div key={i} style={{ width: w, height: 14, borderRadius: 7, background: "rgba(255,252,249,0.35)" }} />)}
          </div>
        </div>
      </div>
      <svg width={v ? 60 : 160} height={v ? 90 : 60} viewBox="0 0 160 60" style={{ transform: v ? "rotate(90deg)" : undefined, overflow: "visible" }}>
        <path d="M5 30 H140 M118 8 L145 30 L118 52" fill="none" stroke={G} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - arrow} />
      </svg>
      <div style={{ textAlign: v ? "center" : "left" }}>
        <Reveal at={196.5}><Sans s={v ? 76 : 80}>продлевается</Sans></Reveal>
        <Fade at={197.0}><Script s={v ? 100 : 104} c={G}>на бакалавриат</Script></Fade>
      </div>
    </div>
  );
};

const S_Lanes: React.FC = () => {
  const { v, t, piece } = useT();
  const s0 = Math.max(201.3, piece);
  const go = interpolate(t, [s0, s0 + 2.6], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const W = v ? 900 : 1300;
  const lane = (at: number, label: string, h: number, active: boolean) => (
    <Fade at={at} y={30}>
      <div style={{ width: W, textAlign: "left" }}>
        <Sans s={v ? 44 : 46} c={active ? DG : MUTED} style={{ marginBottom: 14 }}>{label}</Sans>
        <div style={{ position: "relative", height: h, borderRadius: h / 2, background: active ? "#E3F2E8" : "transparent", border: `5px ${active ? "solid" : "dashed"} ${active ? G : "#D6CEC1"}`, boxSizing: "border-box" }}>
          {active ? <div style={{ position: "absolute", top: "50%", left: `${3 + go * 86}%`, width: h * 0.55, height: h * 0.55, marginTop: -h * 0.275, borderRadius: 999, background: G, boxShadow: "0 0 0 14px rgba(47,141,79,0.18)" }} /> : null}
        </div>
      </div>
    </Fade>
  );
  return (
    <Center gap={50}>
      {lane(199.3, "квоты для иностранцев", 50, false)}
      {lane(200.6, "общий конкурс", 140, true)}
      <Fade at={203.3}><Hand s={v ? 56 : 64} c={DG}>во многих вузах отбор заметно проще</Hand></Fade>
    </Center>
  );
};

const S_Life: React.FC = () => {
  const { v } = useT();
  const items = [
    { at: 205.6, t: "12-й год закрыт", c: G },
    { at: 208.4, t: "год жизни в Италии", c: INK },
    { at: 209.8, t: "итальянский язык", c: INK },
    { at: 211.0, t: "спокойная адаптация", c: INK },
  ];
  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: v ? "column" : "row", alignItems: "center", justifyContent: "center", gap: v ? 50 : 110 }}>
      <Pop at={205.3}><div style={{ width: v ? 300 : 380, height: v ? 300 : 380, borderRadius: 999, background: P, display: "flex", alignItems: "center", justifyContent: "center" }}><ItalyIcon w={v ? 180 : 230} /></div></Pop>
      <div style={{ display: "flex", flexDirection: "column", gap: v ? 20 : 24 }}>
        {items.map((it, i) => (
          <Fade key={i} at={it.at} x={-40} y={0}>
            <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
              <Tick at={it.at + 0.2} size={v ? 56 : 60} />
              <Sans s={v ? 56 : 64} c={it.c}>{it.t}</Sans>
            </div>
          </Fade>
        ))}
      </div>
    </div>
  );
};

const S_OFA: React.FC = () => {
  const { v } = useT();
  const score = useP(214.2, 1.8);
  const ofa = useBack(217.6, 0.6);
  const W = v ? 900 : 1200;
  return (
    <Center gap={v ? 46 : 36}>
      <Reveal at={213.1}><Sans s={v ? 58 : 66}>Не добрали баллов на тесте?</Sans></Reveal>
      <div style={{ position: "relative", width: W, height: 160 }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 70, height: 56, borderRadius: 28, background: LINE }} />
        <div style={{ position: "absolute", left: 0, top: 70, height: 56, borderRadius: 28, width: W * 0.62 * score, background: ofa > 0.5 ? G : "#E9A23B" }} />
        <div style={{ position: "absolute", left: W * 0.7, top: 44, width: 6, height: 108, borderRadius: 3, background: INK }} />
        <div style={{ position: "absolute", left: W * 0.7, top: 0, transform: "translateX(-50%)" }}><Sans s={30} w={500} c={MUTED}>проходной</Sans></div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 30, opacity: Math.min(1, ofa * 2), transform: `scale(${0.6 + 0.4 * ofa})` }}>
        <div style={{ background: DG, borderRadius: 24, padding: "14px 34px 4px" }}><Num s={v ? 110 : 120} c={CREAM}>OFA</Num></div>
        <Sans s={v ? 44 : 48} style={{ textAlign: "left" }}>зачисление<br />+ доп. задание</Sans>
      </div>
      <Fade at={220.9}><Script s={v ? 84 : 90} c={R}>мягкий буфер</Script></Fade>
    </Center>
  );
};

const S_Stats: React.FC = () => {
  const { v } = useT();
  const stats = [
    { at: 229.4, n: 3, t: "зачислены\nна Foundation", c: G },
    { at: 238.3, n: 1, t: "уже сдал тест\nна бакалавриат", c: DG },
    { at: 249.4, n: 8, t: "готовятся\nк экзаменам", c: R },
  ];
  return (
    <Center gap={v ? 40 : 60}>
      <Reveal at={224.5}><Hand s={v ? 58 : 60} c={DG} rot={0}>наши студенты прямо сейчас</Hand></Reveal>
      <div style={{ display: "flex", flexDirection: v ? "column" : "row", gap: v ? 34 : 120, alignItems: v ? "flex-start" : "flex-end" }}>
        {stats.map((s, i) => (
          <div key={i} style={{ display: "flex", flexDirection: v ? "row" : "column", alignItems: "center", gap: v ? 30 : 40 }}>
            <Pop at={s.at}><Num s={v ? 200 : 280} c={s.c} style={{ width: v ? 150 : undefined, textAlign: "center" }}>{s.n}</Num></Pop>
            <Fade at={s.at + 0.3}><Sans s={v ? 46 : 42} w={500} style={{ whiteSpace: "pre-line", textAlign: v ? "left" : "center", lineHeight: 1.1 }}>{s.t}</Sans></Fade>
          </div>
        ))}
      </div>
    </Center>
  );
};

const S_Early: React.FC = () => {
  const { v } = useT();
  const curve = useP(263.8, 2.4);
  const W = v ? 900 : 1200;
  const H = v ? 460 : 420;
  return (
    <Center gap={v ? 30 : 20}>
      <Reveal at={257.4}><Sans s={v ? 66 : 70}>Места <span style={{ color: R }}>ограничены</span></Sans></Reveal>
      <Fade at={263.8}>
        <div style={{ position: "relative", width: W, height: H }}>
          <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ overflow: "visible" }}>
            <path d={`M20 ${H - 40} C ${W * 0.35} ${H - 50}, ${W * 0.55} ${H * 0.55}, ${W - 30} 40`} fill="none" stroke={G} strokeWidth={14} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - curve} />
            <circle cx={W - 30} cy={40} r={22} fill={G} opacity={curve > 0.95 ? 1 : 0} />
          </svg>
          <div style={{ position: "absolute", left: W * 0.08, top: H * 0.08, textAlign: "left" }}>
            <Fade at={264.4}><Sans s={v ? 54 : 58}>чем раньше старт,</Sans></Fade>
            <Fade at={265.6}><Script s={v ? 100 : 110} c={G}>тем выше шансы</Script></Fade>
          </div>
        </div>
      </Fade>
    </Center>
  );
};

const S_Choose: React.FC = () => {
  const { v, t } = useT();
  const pick = t > 276 ? Math.floor((t - 276) / 0.9) % 3 : -1;
  return (
    <Center gap={v ? 40 : 24}>
      <Reveal at={270.6}><Sans s={v ? 80 : 84}>Какой путь</Sans></Reveal>
      <Fade at={271.4} style={{ marginTop: -20 }}><Script s={v ? 120 : 130} c={G}>выберете вы?</Script></Fade>
      <Route at={272.0} on={[273.0, 273.6, 274.2]} width={v ? 920 : 1400} big={!v} pick={pick} />
    </Center>
  );
};

// Telegram channel card in the Capitaliano identity
const S_CTA: React.FC = () => {
  const { v, tg, t } = useT();
  const card = useBack(280.0, 0.7);
  const btn = useBack(285.6, 0.5);
  const press = t > 286.6 && t < 286.9 ? 0.94 : 1;
  return (
    <Center gap={v ? 46 : 34}>
      <Reveal at={279.4}><Sans s={v ? 58 : 62}>Сопровождаем на всех этапах</Sans></Reveal>
      <Fade at={279.8} style={{ marginTop: -16 }}><Script s={v ? 90 : 100} c={G}>поступления в Италию</Script></Fade>
      <div style={{ opacity: Math.min(1, card * 2), transform: `translateY(${(1 - card) * 60}px) scale(${0.85 + 0.15 * card})`, width: v ? 880 : 900, borderRadius: 44, background: "#fff", border: `3px solid ${LINE}`, boxShadow: "0 40px 90px rgba(27,94,52,0.16)", padding: 40, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 34, textAlign: "left" }}>
        <div style={{ width: 150, height: 150, borderRadius: 75, background: CREAM, border: `5px solid ${M}`, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center" }}><Img src={staticFile("laurel.png")} style={{ width: 100 }} /></div>
        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <svg width={38} height={38} viewBox="0 0 24 24"><circle cx={12} cy={12} r={12} fill={G} /><path d="M17.6 7.2 5.9 11.7c-.6.2-.6 1 0 1.2l2.9.9 1.1 3.5c.2.5.8.6 1.2.3l1.6-1.5 3 2.2c.5.3 1 .1 1.2-.5l1.9-9.6c.1-.6-.5-1.2-1.2-1Z" fill="#fff" /></svg>
            <Sans s={26} c={MUTED} w={500} style={{ letterSpacing: "0.12em" }}>TELEGRAM-КАНАЛ</Sans>
          </div>
          <Img src={staticFile("logo.png")} style={{ height: v ? 58 : 60, marginTop: 14, display: "block" }} />
          <Sans s={30} c={MUTED} w={500} style={{ marginTop: 6 }}>{tg || "поступление в Италию по шагам"}</Sans>
        </div>
      </div>
      <div style={{ opacity: Math.min(1, btn * 2), transform: `scale(${(0.6 + 0.4 * btn) * press})`, background: G, borderRadius: 999, padding: v ? "26px 60px" : "24px 64px" }}>
        <Sans s={v ? 44 : 42} c={CREAM}>{v ? "Ссылка в профиле" : "Ссылка в описании"}</Sans>
      </div>
    </Center>
  );
};

type Scene = { s: number; e: number; C: React.FC; dark?: boolean; ch: number };
const SCENES: Scene[] = [
  { s: 0, e: 18.0, C: S_Hook, ch: 0 },
  { s: 18.0, e: 31.1, C: S_Plan, ch: 0 },
  { s: 31.1, e: 54.3, C: S_Problem, ch: 0 },
  { s: 54.3, e: 68.5, C: S_Paths, ch: 0 },
  { s: 68.5, e: 80.7, C: S_CollegeIntro, dark: true, ch: 1 },
  { s: 80.7, e: 90.9, C: S_CollegeRule, ch: 1 },
  { s: 90.9, e: 107.8, C: S_Unis, ch: 1 },
  { s: 107.8, e: 122.8, C: S_Reject, ch: 1 },
  { s: 122.8, e: 137.5, C: S_YearIntro, dark: true, ch: 2 },
  { s: 137.5, e: 158.9, C: S_Credits, ch: 2 },
  { s: 158.9, e: 171.4, C: S_Ahead, ch: 2 },
  { s: 171.4, e: 183.4, C: S_NoDebts, ch: 2 },
  { s: 183.4, e: 193.0, C: S_FoundIntro, dark: true, ch: 3 },
  { s: 193.0, e: 199.0, C: S_Permit, ch: 3 },
  { s: 199.0, e: 205.3, C: S_Lanes, ch: 3 },
  { s: 205.3, e: 213.1, C: S_Life, ch: 3 },
  { s: 213.1, e: 224.5, C: S_OFA, ch: 3 },
  { s: 224.5, e: 257.4, C: S_Stats, ch: 4 },
  { s: 257.4, e: 270.6, C: S_Early, ch: 4 },
  { s: 270.6, e: 279.4, C: S_Choose, ch: 4 },
  { s: 279.4, e: 999, C: S_CTA, ch: 4 },
];
const sceneAt = (t: number) => SCENES.find((s) => t >= s.s && t < s.e) ?? SCENES[SCENES.length - 1];

const Stage: React.FC = () => {
  const { t, piece } = useT();
  const FADE = 0.3;
  return (
    <>
      {SCENES.map((sc, i) => {
        if (t < sc.s || t > sc.e + FADE || sc.e <= piece) return null;
        const kin = interpolate(t, [sc.s, sc.s + 0.45], [0, 1], { ...clamp, easing: OUT });
        const kout = interpolate(t, [sc.e, sc.e + FADE], [1, 0], clamp);
        return (
          <div key={i} style={{ position: "absolute", inset: 0, opacity: Math.min(kin, kout), transform: `translateY(${(1 - kin) * 40 - (1 - kout) * 40}px) scale(${0.98 + 0.02 * kin})` }}>
            <sc.C />
          </div>
        );
      })}
    </>
  );
};

// ---------- background & chrome ----------

// dark green panel that opens as a circle for chapter cards
const DarkPanel: React.FC = () => {
  const { t, piece } = useT();
  let k = 0;
  for (const sc of SCENES) {
    if (!sc.dark || sc.e <= piece) continue;
    const a = interpolate(t, [sc.s - 0.05, sc.s + 0.55], [0, 1], { ...clamp, easing: OUT });
    const b = interpolate(t, [sc.e - 0.25, sc.e + 0.35], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
    k = Math.max(k, a - b);
  }
  if (k <= 0) return null;
  return <AbsoluteFill style={{ background: DG, clipPath: `circle(${k * 120}% at 50% 50%)` }} />;
};

// pentagons glide to a new pose every chapter
const POSES = [
  { mint: [76, -10, 18, 1], pink: [-16, 74, -14, 1] },
  { mint: [80, 64, 40, 0.8], pink: [-12, -12, 10, 0.9] },
  { mint: [-14, 70, -20, 0.9], pink: [80, -14, 30, 1] },
  { mint: [78, -12, 60, 1.1], pink: [-16, 62, -40, 0.8] },
  { mint: [-16, -10, 0, 0.9], pink: [80, 68, 20, 1.1] },
];

const Shapes: React.FC<{ w: number; h: number; base: number }> = ({ w, h, base }) => {
  const { t } = useT();
  const sc = sceneAt(t);
  const chStart = SCENES.find((s) => s.ch === sc.ch)!.s;
  const prev = POSES[Math.max(0, sc.ch - 1)];
  const cur = POSES[sc.ch];
  const k = interpolate(t, [chStart, chStart + 1.6], [sc.ch === 0 ? 1 : 0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const lerp = (a: number[], b: number[]) => a.map((x, i) => x + (b[i] - x) * k);
  const m = lerp(prev.mint, cur.mint);
  const p = lerp(prev.pink, cur.pink);
  const drift = Math.sin(t * 0.4) * 10;
  return (
    <>
      <Img src={staticFile("shapes/pentagon-mint.png")} style={{ position: "absolute", width: base * m[3], left: (w * m[0]) / 100, top: (h * m[1]) / 100 + drift, rotate: `${m[2] + t * 2}deg`, opacity: 0.85 }} />
      <Img src={staticFile("shapes/pentagon-pink.png")} style={{ position: "absolute", width: base * p[3], left: (w * p[0]) / 100, top: (h * p[1]) / 100 - drift, rotate: `${p[2] - t * 1.6}deg`, opacity: 0.85 }} />
    </>
  );
};

const TopBar: React.FC<{ width: number }> = ({ width }) => {
  const { t, v } = useT();
  const sc = sceneAt(t);
  const dark = !!sc.dark;
  return (
    <div style={{ width, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <div style={{ background: "#fff", borderRadius: 14, padding: "8px 14px", boxShadow: dark ? "none" : "0 6px 18px rgba(27,94,52,0.08)" }}>
          <Img src={staticFile("logo.png")} style={{ height: v ? 46 : 38, display: "block" }} />
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        {[1, 2, 3].map((n) => {
          const on = sc.ch === n;
          const done = sc.ch > n;
          return <div key={n} style={{ width: on ? 46 : 16, height: 16, borderRadius: 8, background: on || done ? (dark ? M : G) : dark ? "rgba(255,252,249,0.3)" : LINE, opacity: done ? 0.55 : 1 }} />;
        })}
        <div style={{ display: "flex", width: 42, height: 10, borderRadius: 5, overflow: "hidden", marginLeft: 10 }}>
          <div style={{ flex: 1, background: "#009246" }} /><div style={{ flex: 1, background: "#fff" }} /><div style={{ flex: 1, background: "#CE2B37" }} />
        </div>
      </div>
    </div>
  );
};

const CHUNKS = chunks();

const Captions: React.FC<{ size: number; width: number }> = ({ size, width }) => {
  const { t } = useT();
  const dark = !!sceneAt(t).dark;
  const c = CHUNKS.find((x) => t >= x.t0 && t < x.t1 + 0.1);
  if (!c) return null;
  const pop = interpolate(t, [c.t0, c.t0 + 0.15], [0.9, 1], clamp);
  return (
    <div style={{ width, textAlign: "center", transform: `scale(${pop})` }}>
      <span style={{ display: "inline-block", background: dark ? CREAM : INK, borderRadius: 18, padding: "10px 26px" }}>
        {c.words.map((w, i) => (
          <span key={i} style={{ fontFamily: INTER_TIGHT, fontWeight: 700, fontSize: size, letterSpacing: "-0.02em", color: w.key ? (dark ? G : M) : dark ? INK : CREAM, marginRight: i < c.words.length - 1 ? "0.25em" : 0 }}>{w.w}</span>
        ))}
      </span>
    </div>
  );
};

const WHOOSH_AT = SCENES.slice(1).map((s) => s.s);

export const Explainer: React.FC<ExplainerProps> = ({ mode, tg = "" }) => {
  const frame = useCurrentFrame();
  const { durationInFrames, width, height } = useVideoConfig();
  const sec = frame / FPS;
  const { t, piece, lastCut } = mapTime(mode, sec);
  const v = mode === "reel";
  const wipe = interpolate(sec - lastCut, [0, 0.4], [0, 1], { ...clamp, easing: OUT });

  const box = v ? { x: 70, y: 340, w: 940, h: 920 } : { x: 110, y: 130, w: 1700, h: 880 };

  const whooshFrames: number[] = [];
  if (!v) WHOOSH_AT.forEach((s) => whooshFrames.push(Math.round(s * FPS)));
  else {
    let acc = 0;
    REEL_CUTS.forEach(([s, e], i) => {
      if (i > 0) whooshFrames.push(Math.round(acc * FPS));
      WHOOSH_AT.filter((w) => w > s + 0.2 && w < e).forEach((w) => whooshFrames.push(Math.round((acc + w - s) * FPS)));
      acc += e - s;
    });
  }

  return (
    <Ctx.Provider value={{ t, piece, v, tg }}>
      <AbsoluteFill style={{ overflow: "hidden", backgroundColor: CREAM }}>
        <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(27,94,52,0.13) 2px, transparent 2.4px)", backgroundSize: "40px 40px" }} />
        <Shapes w={width} h={height} base={v ? 520 : 480} />
        <DarkPanel />
        <div style={{ position: "absolute", left: v ? 70 : 110, top: v ? 250 : 50 }}>
          <TopBar width={v ? 940 : 1700} />
        </div>
        <div style={{ position: "absolute", left: box.x, top: box.y, width: box.w, height: box.h }}>
          <Stage />
        </div>
        {v ? (
          <div style={{ position: "absolute", left: 70, top: 1300, width: 940, display: "flex", justifyContent: "center" }}>
            <Captions size={50} width={940} />
          </div>
        ) : null}
        {v && wipe < 1 ? <AbsoluteFill style={{ background: M, clipPath: `inset(0 0 0 ${wipe * 100}%)` }} /> : null}
        <div style={{ position: "absolute", left: 0, bottom: 0, height: 8, width: `${(frame / durationInFrames) * 100}%`, background: G }} />
      </AbsoluteFill>

      <Audio src={staticFile(v ? "explainer/reel.m4a" : "explainer/full.m4a")} />
      <Audio src={staticFile("music/lo-fi-02.mp3")} loop volume={(f) => interpolate(f, [0, 30, durationInFrames - 45, durationInFrames], [0, 0.05, 0.05, 0], clamp)} />
      {whooshFrames.map((wf, i) => (
        <Sequence key={i} from={Math.max(0, wf - 4)} durationInFrames={30} layout="none">
          <Audio src={staticFile("sfx/gx/whoosh-cine.wav")} volume={0.07} />
        </Sequence>
      ))}
    </Ctx.Provider>
  );
};
