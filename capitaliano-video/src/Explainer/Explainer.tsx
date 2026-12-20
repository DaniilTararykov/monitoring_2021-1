import { Audio } from "@remotion/media";
import React, { createContext, useContext } from "react";
import { AbsoluteFill, Easing, Img, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { INTER_TIGHT, SERIF, CURSIVE, TELEGRAM_BLUE } from "../Capitaliano/brand";
import { BooksIcon, DiplomaIcon, ItalyIcon, TestIcon, UniIcon } from "../Ads/Icons12";
import { chunks, END, REEL_CUTS } from "./script";

// «12-й год для вузов Италии»: the user's narration, redrawn as a Capitaliano
// explainer. One scene system keyed to source-audio seconds drives both the
// YouTube cut (whole track) and the Reels cut (REEL_CUTS stitched together).

const G = "rgb(47,141,79)";
const DG = "#1B5E34";
const R = "#D9434B";
const P = "#FDE6E6";
const M = "#A3D9B1";
const INK = "#1E1E1E";
const MUTED = "#7A7A72";
const CREAM = "#FFFCF9";
const LINE = "#ECE6DD";

export type Mode = "yt" | "reel";
export type ExplainerProps = { mode: Mode };

const FPS = 30;
const reelLen = REEL_CUTS.reduce((a, [s, e]) => a + (e - s), 0);
export const explainerFrames = (mode: Mode) => Math.ceil((mode === "yt" ? END : reelLen) * FPS);

// output seconds -> { source seconds, start of the continuous piece }
const mapTime = (mode: Mode, sec: number) => {
  if (mode === "yt") return { t: sec, piece: -1, cutAt: [] as number[] };
  let acc = 0;
  const cutAt: number[] = [];
  for (const [s, e] of REEL_CUTS) {
    const d = e - s;
    if (sec < acc + d) return { t: s + (sec - acc), piece: s, cutAt };
    acc += d;
    cutAt.push(acc);
  }
  const [s, e] = REEL_CUTS[REEL_CUTS.length - 1];
  return { t: e, piece: s, cutAt };
};

const Ctx = createContext({ t: 0, piece: -1, mode: "yt" as Mode });
const useT = () => useContext(Ctx);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const OUT = Easing.bezier(0.22, 1, 0.36, 1);

// eased 0..1 progress of something that starts at source second `at`.
// In the Reels cut, anything that started before the current piece animates in
// at the piece start instead of popping in fully built.
const useP = (at: number, d = 0.55, stagger = 0) => {
  const { t, piece } = useT();
  const s = Math.max(at, piece + stagger);
  return interpolate(t, [s, s + d], [0, 1], { ...clamp, easing: OUT });
};

const In: React.FC<{ at: number; d?: number; y?: number; x?: number; s?: number; i?: number; style?: React.CSSProperties; children?: React.ReactNode }> = ({ at, d = 0.55, y = 26, x = 0, s = 0.96, i = 0, style, children }) => {
  const k = useP(at, d, i * 0.12);
  return (
    <div style={{ opacity: k, transform: `translate(${(1 - k) * x}px, ${(1 - k) * y}px) scale(${s + (1 - s) * k})`, ...style }}>{children}</div>
  );
};

const Pop: React.FC<{ at: number; i?: number; style?: React.CSSProperties; children?: React.ReactNode }> = ({ at, i = 0, style, children }) => {
  const { t, piece } = useT();
  const s0 = Math.max(at, piece + i * 0.12);
  const k = interpolate(t, [s0, s0 + 0.45], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2)) });
  return <div style={{ opacity: Math.min(1, k * 2), transform: `scale(${0.4 + 0.6 * k})`, ...style }}>{children}</div>;
};

const Check: React.FC<{ at: number; size?: number; ok?: boolean }> = ({ at, size = 46, ok = true }) => {
  const k = useP(at, 0.45);
  const c = ok ? G : R;
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" style={{ flexShrink: 0, opacity: Math.min(1, k * 3) }}>
      <circle cx={24} cy={24} r={21} fill={ok ? "#E7F4EB" : P} stroke={c} strokeWidth={3} />
      {ok ? (
        <path d="M14 25 l7 7 l13 -15" fill="none" stroke={c} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} />
      ) : (
        <path d="M16 16 L32 32 M32 16 L16 32" fill="none" stroke={c} strokeWidth={4.5} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} />
      )}
    </svg>
  );
};

const Stamp: React.FC<{ at: number; text: string; color?: string; rot?: number; size?: number; style?: React.CSSProperties }> = ({ at, text, color = R, rot = -8, size = 64, style }) => {
  const { t, piece } = useT();
  const s0 = Math.max(at, piece);
  const k = interpolate(t, [s0, s0 + 0.3], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  return (
    <div style={{ position: "absolute", opacity: k, transform: `rotate(${rot}deg) scale(${1.8 - 0.8 * k})`, border: `6px solid ${color}`, color, borderRadius: 14, padding: "6px 26px", fontFamily: INTER_TIGHT, fontWeight: 700, fontSize: size, letterSpacing: "0.04em", background: "rgba(255,255,255,0.85)", ...style }}>
      {text}
    </div>
  );
};

const Strike: React.FC<{ at: number; color?: string }> = ({ at, color = R }) => {
  const k = useP(at, 0.35);
  return <div style={{ position: "absolute", left: -6, right: -6, top: "52%", height: 6, borderRadius: 3, background: color, transformOrigin: "left", transform: `scaleX(${k})` }} />;
};

const Mark: React.FC<{ at: number; children: React.ReactNode; color?: string }> = ({ at, children, color = M }) => {
  const k = useP(at, 0.5);
  return (
    <span style={{ position: "relative", whiteSpace: "nowrap" }}>
      <span style={{ position: "absolute", left: -6, right: -6, bottom: 2, height: "45%", background: color, opacity: 0.8, borderRadius: 6, transformOrigin: "left", transform: `scaleX(${k})` }} />
      <span style={{ position: "relative" }}>{children}</span>
    </span>
  );
};

const Count: React.FC<{ at: number; to: number; d?: number; style?: React.CSSProperties; suffix?: string }> = ({ at, to, d = 1.2, style, suffix = "" }) => {
  const k = useP(at, d);
  return <span style={style}>{Math.round(to * k)}{suffix}</span>;
};

// ---------- building blocks of the stage ----------

const W = 1100; // stage design size
const H = 700;

const Tag: React.FC<{ children: React.ReactNode; color?: string; bg?: string; style?: React.CSSProperties }> = ({ children, color = DG, bg = "#E7F4EB", style }) => (
  <div style={{ display: "inline-block", fontFamily: INTER_TIGHT, fontWeight: 700, fontSize: 22, letterSpacing: "0.12em", textTransform: "uppercase", color, background: bg, padding: "8px 16px", borderRadius: 999, ...style }}>{children}</div>
);

const Card: React.FC<{ style?: React.CSSProperties; children?: React.ReactNode; tint?: string }> = ({ style, children, tint = "#fff" }) => (
  <div style={{ background: tint, borderRadius: 26, border: `2px solid ${LINE}`, boxShadow: "0 10px 30px rgba(27,94,52,0.08)", padding: 28, boxSizing: "border-box", ...style }}>{children}</div>
);

const H1: React.FC<{ children: React.ReactNode; size?: number; style?: React.CSSProperties }> = ({ children, size = 66, style }) => (
  <div style={{ fontFamily: INTER_TIGHT, fontWeight: 700, fontSize: size, lineHeight: 1.05, letterSpacing: "-0.03em", color: INK, ...style }}>{children}</div>
);

const Body: React.FC<{ children: React.ReactNode; size?: number; style?: React.CSSProperties }> = ({ children, size = 34, style }) => (
  <div style={{ fontFamily: INTER_TIGHT, fontWeight: 500, fontSize: size, lineHeight: 1.2, letterSpacing: "-0.01em", color: INK, ...style }}>{children}</div>
);

const Row: React.FC<{ style?: React.CSSProperties; children?: React.ReactNode }> = ({ style, children }) => <div style={{ display: "flex", alignItems: "center", gap: 20, ...style }}>{children}</div>;

const ChapterTitle: React.FC<{ at: number; n: string; title: string; sub?: string; icon: React.ReactNode }> = ({ at, n, title, sub, icon }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 44 }}>
    <Pop at={at}>{icon}</Pop>
    <div>
      <In at={at + 0.1}><Tag>{n}</Tag></In>
      <In at={at + 0.25}><H1 size={84} style={{ marginTop: 16 }}>{title}</H1></In>
      {sub ? <In at={at + 0.45}><Body size={34} style={{ color: MUTED, marginTop: 12, maxWidth: 560 }}>{sub}</Body></In> : null}
    </div>
  </div>
);

// ---------- scenes (all times are source seconds) ----------

const S_Hook: React.FC = () => {
  const { t } = useT();
  return (
    <div style={{ position: "absolute", inset: 0, padding: 56, display: "flex", flexDirection: "column", justifyContent: "center", gap: 40 }}>
      <Row style={{ justifyContent: "space-between" }}>
        <In at={0.2}><H1 size={60}>Поступление в Италию<br /><span style={{ color: G }}>после 11 классов</span></H1></In>
        <Pop at={0.6}><ItalyIcon w={150} /></Pop>
      </Row>
      <div style={{ display: "flex", gap: 10 }}>
        {Array.from({ length: 12 }, (_, i) => {
          const last = i === 11;
          const fill = useP(0.6 + i * 0.22, 0.3);
          const bridge = useP(10.2, 0.8);
          const pulse = last && t > 6 && t < 10.2 ? 0.5 + 0.5 * Math.sin((t - 6) * 7) : 0;
          return (
            <div key={i} style={{ flex: 1, height: 120, borderRadius: 16, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SERIF, fontWeight: 800, fontSize: 46, boxSizing: "border-box",
              background: last ? interpolate(bridge, [0, 1], [0, 1]) > 0.5 ? M : "#fff" : interpolate(fill, [0, 1], [0, 1]) > 0.5 ? G : "#fff",
              color: last ? (bridge > 0.5 ? DG : R) : fill > 0.5 ? "#fff" : MUTED,
              border: last ? `4px dashed ${bridge > 0.5 ? DG : R}` : `3px solid ${fill > 0.5 ? G : LINE}`,
              transform: `scale(${last ? 1 + pulse * 0.06 : 0.9 + 0.1 * fill})` }}>
              {last && bridge < 0.5 ? "?" : i + 1}
            </div>
          );
        })}
      </div>
      <Row style={{ justifyContent: "space-between", alignItems: "flex-start" }}>
        <In at={2.4}><Body size={32} style={{ color: MUTED }}>школа: <b style={{ color: G }}>11 лет</b></Body></In>
        <In at={6.0}><Body size={32} style={{ color: MUTED, textAlign: "right" }}>вузы Италии ждут: <b style={{ color: R }}>12 лет</b></Body></In>
      </Row>
      <In at={9.8} style={{ alignSelf: "flex-end" }}>
        <Tag color={DG} bg={M} style={{ fontSize: 26 }}>как закрыть недостающий год →</Tag>
      </In>
    </div>
  );
};

const PLAN = [
  { at: 19.3, n: "1", t: "Проблема 12 лет", icon: <ItalyIcon w={70} /> },
  { at: 23.7, n: "2", t: "Колледж", icon: <DiplomaIcon w={86} /> },
  { at: 24.9, n: "3", t: "Первый курс", icon: <BooksIcon w={86} /> },
  { at: 26.0, n: "4", t: "Foundation", icon: <UniIcon w={86} /> },
  { at: 28.3, n: "5", t: "Статистика", icon: <TestIcon w={70} /> },
];

const S_Plan: React.FC = () => (
  <div style={{ position: "absolute", inset: 0, padding: 56, display: "flex", flexDirection: "column", justifyContent: "center", gap: 36 }}>
    <In at={18.0}><Tag>план видео</Tag></In>
    <div style={{ display: "flex", gap: 18 }}>
      {PLAN.map((p, i) => (
        <In key={i} at={p.at} y={40} style={{ flex: 1 }}>
          <Card style={{ height: 330, padding: 22, display: "flex", flexDirection: "column", justifyContent: "space-between", borderColor: i >= 1 && i <= 3 ? M : LINE }}>
            <div style={{ fontFamily: SERIF, fontWeight: 800, fontSize: 56, color: i >= 1 && i <= 3 ? G : MUTED }}>{p.n}</div>
            <div style={{ height: 110, display: "flex", alignItems: "center" }}>{p.icon}</div>
            <Body size={28} style={{ fontWeight: 700 }}>{p.t}</Body>
          </Card>
        </In>
      ))}
    </div>
    <In at={23.7}>
      <Body size={30} style={{ color: MUTED }}><Mark at={23.9}>3 рабочих пути</Mark> + реальные цифры поступлений</Body>
    </In>
  </div>
);

const Door: React.FC<{ at: number }> = ({ at }) => {
  const k = useP(at, 0.8);
  return (
    <svg width={230} height={300} viewBox="0 0 230 300">
      <rect x={20} y={10} width={190} height={285} rx={10} fill="#F5EFE6" stroke={INK} strokeWidth={5} />
      <rect x={42} y={34} width={146} height={261} rx={6} fill="#fff" stroke={DG} strokeWidth={5} />
      <rect x={66} y={60} width={98} height={90} rx={6} fill="none" stroke={LINE} strokeWidth={4} />
      <rect x={66} y={175} width={98} height={90} rx={6} fill="none" stroke={LINE} strokeWidth={4} />
      <g transform={`translate(150 170) scale(${0.6 + 0.4 * k})`} opacity={k}>
        <rect x={-26} y={-6} width={52} height={44} rx={8} fill={R} />
        <path d="M-15 -6 v-12 a15 15 0 0 1 30 0 v12" fill="none" stroke={R} strokeWidth={7} />
        <circle cx={0} cy={14} r={6} fill="#fff" />
      </g>
    </svg>
  );
};

const S_Problem: React.FC = () => (
  <div style={{ position: "absolute", inset: 0, padding: 56, display: "flex", gap: 50, alignItems: "center" }}>
    <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 26 }}>
      <In at={31.1}><Tag color={R} bg={P}>проблема 12-го года</Tag></In>
      <In at={33.0}><Body size={40}>11 классов пройдено.<br /><b>Что дальше?</b></Body></In>
      <In at={36.1}>
        <Row style={{ alignItems: "baseline", gap: 18 }}>
          <span style={{ fontFamily: SERIF, fontWeight: 800, fontSize: 150, color: G, lineHeight: 1 }}>12</span>
          <Body size={34} style={{ color: MUTED }}>лет учёбы<br />нужно бакалавриату</Body>
        </Row>
      </In>
      <In at={42.9}><Body size={34}>11 лет школы <b style={{ color: R }}>не хватает</b></Body></In>
    </div>
    <div style={{ width: 380, display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
      <In at={45.3}><Door at={47.6} /></In>
      <In at={47.6}><Tag color={R} bg={P}>двери пока закрыты</Tag></In>
      <In at={50.8}>
        <Row style={{ gap: 12 }}>
          <svg width={110} height={50} viewBox="0 0 110 50"><rect x={4} y={8} width={60} height={34} rx={17} fill="none" stroke={G} strokeWidth={7} /><rect x={46} y={8} width={60} height={34} rx={17} fill="none" stroke={DG} strokeWidth={7} /></svg>
          <Body size={30} style={{ fontWeight: 700, color: DG }}>нужно<br />связующее звено</Body>
        </Row>
      </In>
    </div>
  </div>
);

const PATHS = [
  { at: 58.6, t: "Диплом колледжа", s: "по профилю", icon: <DiplomaIcon w={120} /> },
  { at: 60.3, t: "Первый курс", s: "в вузе своей страны", icon: <BooksIcon w={120} /> },
  { at: 62.0, t: "Foundation", s: "сразу в Италии", icon: <UniIcon w={120} /> },
];

const S_Paths: React.FC = () => (
  <div style={{ position: "absolute", inset: 0, padding: 56, display: "flex", flexDirection: "column", justifyContent: "center", gap: 34 }}>
    <In at={54.3}><H1 size={64}>Рабочих путей ровно <span style={{ fontFamily: SERIF, color: G }}>три</span></H1></In>
    <div style={{ display: "flex", gap: 24 }}>
      {PATHS.map((p, i) => (
        <In key={i} at={p.at - 1.6} i={i} y={40} style={{ flex: 1 }}>
          <PathCard n={i + 1} {...p} />
        </In>
      ))}
    </div>
  </div>
);

const PathCard: React.FC<{ n: number; at: number; t: string; s: string; icon: React.ReactNode }> = ({ n, at, t, s, icon }) => {
  const k = useP(at, 0.4);
  return (
    <Card style={{ height: 380, display: "flex", flexDirection: "column", justifyContent: "space-between", borderColor: k > 0.5 ? G : LINE, borderWidth: 3, transform: `translateY(${-14 * k}px)`, boxShadow: `0 ${10 + 20 * k}px ${30 + 20 * k}px rgba(27,94,52,${0.08 + 0.1 * k})` }}>
      <Row style={{ justifyContent: "space-between" }}>
        <Tag bg={k > 0.5 ? G : "#F1EEE8"} color={k > 0.5 ? "#fff" : MUTED}>путь {n}</Tag>
      </Row>
      <div>{icon}</div>
      <div>
        <Body size={36} style={{ fontWeight: 700 }}>{t}</Body>
        <Body size={26} style={{ color: MUTED, marginTop: 6 }}>{s}</Body>
      </div>
    </Card>
  );
};

const S_CollegeIntro: React.FC = () => (
  <div style={{ position: "absolute", inset: 0, padding: 70, display: "flex", flexDirection: "column", justifyContent: "center", gap: 50 }}>
    <ChapterTitle at={68.5} n="путь 1" title="Диплом колледжа" sub="и строгие правила соответствия" icon={<DiplomaIcon w={230} />} />
    <In at={75.9}>
      <Card tint="#FBF8F3" style={{ display: "flex", alignItems: "center", gap: 24, padding: "22px 28px" }}>
        <div style={{ width: 64, height: 64, borderRadius: 14, background: DG, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: INTER_TIGHT, fontWeight: 700, fontSize: 22 }}>MUR</div>
        <Body size={30}>Требования <b>министерства университетов</b> Италии</Body>
        <div style={{ flex: 1 }} />
        <span style={{ fontFamily: CURSIVE, fontSize: 44, color: R }}>подводные камни!</span>
      </Card>
    </In>
  </div>
);

const MatchRow: React.FC<{ at: number; a: string; b: string; ok: boolean }> = ({ at, a, b, ok }) => (
  <In at={at}>
    <Row style={{ gap: 18 }}>
      <Card style={{ flex: 1, padding: "18px 24px" }}><Body size={22} style={{ color: MUTED }}>колледж</Body><Body size={34} style={{ fontWeight: 700 }}>{a}</Body></Card>
      <svg width={70} height={30} viewBox="0 0 70 30"><path d="M2 15 H60 M48 4 L62 15 L48 26" fill="none" stroke={ok ? G : R} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" /></svg>
      <Card style={{ flex: 1, padding: "18px 24px" }}><Body size={22} style={{ color: MUTED }}>бакалавриат в Италии</Body><Body size={34} style={{ fontWeight: 700 }}>{b}</Body></Card>
      <Check at={at + 0.6} ok={ok} size={64} />
    </Row>
  </In>
);

const S_CollegeRule: React.FC = () => (
  <div style={{ position: "absolute", inset: 0, padding: 56, display: "flex", flexDirection: "column", justifyContent: "center", gap: 26 }}>
    <In at={80.7}><Tag>правило</Tag></In>
    <In at={80.9}><H1 size={52}>Специальность колледжа должна быть <Mark at={82.6}>смежной</Mark> с курсом в Италии</H1></In>
    <div style={{ display: "flex", flexDirection: "column", gap: 16, marginTop: 10 }}>
      <MatchRow at={86.3} a="Графический дизайн" b="Дизайн" ok />
      <MatchRow at={87.6} a="Экономика" b="Дизайн" ok={false} />
    </div>
    <In at={89.0}><Body size={28} style={{ color: MUTED }}>Это не формальность: вузы реально это проверяют</Body></In>
  </div>
);

const UNI = [
  { at: 92.6, name: "Павия", text: <>Диплом по <b>социальным наукам</b> не подойдёт для <b>искусственного интеллекта</b></> },
  { at: 97.4, name: "Сиена", text: <>Похожая история с <b>декоративным искусством</b></> },
  { at: 99.9, name: "Cattolica", text: <>Без совпадения по специальности <b>нет общего доступа</b></> },
];

const S_Unis: React.FC = () => (
  <div style={{ position: "absolute", inset: 0, padding: 56, display: "flex", flexDirection: "column", justifyContent: "center", gap: 20 }}>
    <In at={90.9}><Tag>реальная практика: ответы вузов</Tag></In>
    {UNI.map((u, i) => (
      <In key={i} at={u.at} x={-40} y={0}>
        <Card style={{ display: "flex", alignItems: "center", gap: 26, padding: "20px 26px" }}>
          <div style={{ width: 200, flexShrink: 0 }}>
            <Body size={22} style={{ color: MUTED, letterSpacing: "0.1em", textTransform: "uppercase" }}>университет</Body>
            <Body size={38} style={{ fontWeight: 700, color: DG }}>{u.name}</Body>
          </div>
          <div style={{ width: 2, alignSelf: "stretch", background: LINE }} />
          <Body size={30} style={{ flex: 1 }}>{u.text}</Body>
          <Check at={u.at + 0.8} ok={false} size={54} />
        </Card>
      </In>
    ))}
    <In at={104.3}>
      <Body size={32} style={{ marginTop: 6 }}>
        <span style={{ position: "relative", display: "inline-block" }}>Сменить профессию после колледжа<Strike at={105.2} /></span>
        <span style={{ fontFamily: CURSIVE, fontSize: 46, color: R, marginLeft: 20 }}>не выйдет</span>
      </Body>
    </In>
  </div>
);

const DocSheet: React.FC<{ title: string; lines: number; tint?: string }> = ({ title, lines, tint = "#fff" }) => (
  <Card tint={tint} style={{ width: 360, height: 440, padding: 30, display: "flex", flexDirection: "column", gap: 18 }}>
    <Body size={30} style={{ fontWeight: 700 }}>{title}</Body>
    {Array.from({ length: lines }, (_, i) => <div key={i} style={{ height: 14, borderRadius: 7, background: LINE, width: `${90 - (i % 3) * 18}%` }} />)}
  </Card>
);

const S_Reject: React.FC = () => {
  const swap = useP(113.4, 0.5);
  return (
    <div style={{ position: "absolute", inset: 0, padding: 56, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 60, opacity: 1 - swap, transform: `scale(${1 - 0.05 * swap})` }}>
        <In at={107.8} style={{ position: "relative" }}>
          <DocSheet title="Заявление" lines={9} />
          <Stamp at={108.6} text="ОТКАЗ" style={{ left: 60, top: 170 }} />
        </In>
        <div style={{ width: 420 }}>
          <In at={109.6}><Body size={26} style={{ color: MUTED, letterSpacing: "0.1em", textTransform: "uppercase" }}>причина</Body></In>
          <In at={109.9}><H1 size={56}>несовпадение профиля</H1></In>
        </div>
      </div>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 50, opacity: swap }}>
        <div style={{ position: "relative" }}>
          <In at={113.6}><DocSheet title="Справка об учёбе" lines={4} tint="#FBF8F3" /></In>
          <div style={{ position: "absolute", right: -20, top: -20 }}><Check at={115.0} ok={false} size={90} /></div>
        </div>
        <div style={{ position: "relative" }}>
          <In at={116.0}><DocSheet title="Полный диплом колледжа по профилю" lines={8} /></In>
          <div style={{ position: "absolute", right: -20, top: -20 }}><Check at={118.0} size={90} /></div>
        </div>
        <Stamp at={120.2} text="шаг в сторону = отказ" size={40} rot={-4} style={{ bottom: 20, left: 300 }} />
      </div>
    </div>
  );
};

const S_YearIntro: React.FC = () => (
  <div style={{ position: "absolute", inset: 0, padding: 70, display: "flex", flexDirection: "column", justifyContent: "center", gap: 46 }}>
    <ChapterTitle at={124.1} n="путь 2" title="Первый курс" sub="в вузе своей страны и академические кредиты" icon={<BooksIcon w={230} />} />
    <Row style={{ gap: 18 }}>
      <Pop at={128.5}><Tag style={{ fontSize: 36 }}>ECTS</Tag></Pop>
      <Pop at={130.9}><Body size={36} style={{ color: MUTED }}>или</Body></Pop>
      <Pop at={131.6}><Tag style={{ fontSize: 36 }}>CFU</Tag></Pop>
      <In at={133.3} x={-30} y={0}><Body size={40} style={{ fontWeight: 700 }}>= <Mark at={133.6}>зачётные единицы</Mark></Body></In>
    </Row>
  </div>
);

const S_Credits: React.FC = () => {
  const fill = useP(142.9, 2.2);
  const { t } = useT();
  const compare = useP(147.5, 0.6);
  const short = useP(155.1, 0.8);
  const yours = interpolate(short, [0, 1], [60, 52]);
  return (
    <div style={{ position: "absolute", inset: 0, padding: 56, display: "flex", flexDirection: "column", justifyContent: "center", gap: 30 }}>
      <Row style={{ gap: 14 }}>
        {["Лекции", "Домашние задания", "Экзамены"].map((s, i) => (
          <Pop key={s} at={137.5 + i * 0.7}><Tag bg="#F1EEE8" color={INK} style={{ fontSize: 26, letterSpacing: "0.04em", textTransform: "none" }}>{s}</Tag></Pop>
        ))}
        <In at={139.8} x={-20} y={0}><Body size={30} style={{ color: MUTED }}>→ весь учебный труд в кредитах</Body></In>
      </Row>
      <In at={142.7}>
        <Row style={{ alignItems: "baseline", gap: 16 }}>
          <span style={{ fontFamily: SERIF, fontWeight: 800, fontSize: 120, color: G, lineHeight: 1 }}>{Math.round(60 * fill)}</span>
          <Body size={38} style={{ fontWeight: 700 }}>кредитов = 1 академический год в Италии</Body>
        </Row>
      </In>
      <div style={{ display: "flex", flexDirection: "column", gap: 16, opacity: t >= 142.7 ? 1 : 0 }}>
        <Bar label="Италия" value={60 * fill} color={G} max={60} />
        <div style={{ opacity: compare }}>
          <Bar label="ваш 1 курс" value={yours * compare} color={short > 0.3 ? R : DG} max={60} note={short > 0.5 ? "не хватает → год не зачтут" : "нужно доказать равенство"} />
        </div>
      </div>
    </div>
  );
};

const Bar: React.FC<{ label: string; value: number; max: number; color: string; note?: string }> = ({ label, value, max, color, note }) => (
  <Row style={{ gap: 20 }}>
    <Body size={28} style={{ width: 190, color: MUTED }}>{label}</Body>
    <div style={{ flex: 1, height: 54, borderRadius: 14, background: "#F1EEE8", position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${(value / max) * 100}%`, background: color, borderRadius: 14 }} />
      <div style={{ position: "absolute", right: 18, top: 0, bottom: 0, display: "flex", alignItems: "center", fontFamily: INTER_TIGHT, fontWeight: 700, fontSize: 26, color: INK }}>{note ?? ""}</div>
    </div>
    <Body size={36} style={{ width: 70, fontWeight: 700, textAlign: "right" }}>{Math.round(value)}</Body>
  </Row>
);

const Step: React.FC<{ at: number; n: number; t: string; s: string }> = ({ at, n, t, s }) => (
  <In at={at} x={-30} y={0}>
    <Card style={{ display: "flex", alignItems: "center", gap: 22, padding: "18px 24px" }}>
      <div style={{ width: 56, height: 56, borderRadius: 28, background: G, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SERIF, fontWeight: 800, fontSize: 30 }}>{n}</div>
      <div style={{ flex: 1 }}>
        <Body size={34} style={{ fontWeight: 700 }}>{t}</Body>
        <Body size={24} style={{ color: MUTED }}>{s}</Body>
      </div>
      <Check at={at + 0.7} size={52} />
    </Card>
  </In>
);

const S_Ahead: React.FC = () => (
  <div style={{ position: "absolute", inset: 0, padding: 56, display: "flex", flexDirection: "column", justifyContent: "center", gap: 18 }}>
    <In at={158.9}><H1 size={52}>Действуйте <Mark at={160.5}>на опережение</Mark></H1></In>
    <Step at={162.8} n={1} t="Учебный план" s="сколько кредитов за год" />
    <Step at={164.8} n={2} t="Деканат" s="подтвердите нагрузку" />
    <Step at={166.2} n={3} t="Учебный отдел" s="сверьте все цифры" />
    <In at={167.9}><Body size={28} style={{ color: MUTED, marginTop: 4 }}>Заранее убедитесь, что набирается нужный объём</Body></In>
  </div>
);

const S_NoDebts: React.FC = () => (
  <div style={{ position: "absolute", inset: 0, padding: 56, display: "flex", gap: 46, alignItems: "center" }}>
    <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 22 }}>
      <In at={171.4}><Tag>главное условие</Tag></In>
      <In at={173.6}><H1 size={60}>Все экзамены 1 курса <span style={{ color: G }}>без долгов</span></H1></In>
      <Row style={{ gap: 30 }}>
        <In at={177.4}><Body size={34} style={{ position: "relative" }}>хвосты<Strike at={177.8} /></Body></In>
        <In at={178.4}><Body size={34} style={{ position: "relative" }}>пересдачи на осень<Strike at={178.8} /></Body></In>
      </Row>
    </div>
    <In at={173.9}>
      <Card style={{ width: 400, padding: 30, display: "flex", flexDirection: "column", gap: 14, position: "relative" }}>
        <Body size={24} style={{ color: MUTED, letterSpacing: "0.1em", textTransform: "uppercase" }}>зачётка</Body>
        {["Математика", "История", "Иностранный язык", "Информатика", "Философия"].map((s, i) => (
          <Row key={s} style={{ justifyContent: "space-between" }}>
            <Body size={28}>{s}</Body>
            <Check at={174.4 + i * 0.45} size={40} />
          </Row>
        ))}
        <Stamp at={179.9} text="ГОД ЗАКРЫТ" color={G} size={42} rot={-10} style={{ left: 70, top: 170 }} />
      </Card>
    </In>
  </div>
);

const S_FoundIntro: React.FC = () => (
  <div style={{ position: "absolute", inset: 0, padding: 70, display: "flex", flexDirection: "column", justifyContent: "center", gap: 46 }}>
    <ChapterTitle at={183.4} n="путь 3" title="Foundation в Италии" sub="подготовительный год прямо в стране учёбы" icon={<UniIcon w={230} />} />
    <Row style={{ gap: 16 }}>
      <In at={187.7}><Tag bg={M}>оптимально</Tag></In>
      <In at={188.4}><Tag bg={M}>надёжно</Tag></In>
      <In at={191.1}><span style={{ fontFamily: CURSIVE, fontSize: 50, color: R, marginLeft: 10 }}>почему?</span></In>
    </Row>
  </div>
);

const S_Permit: React.FC = () => (
  <div style={{ position: "absolute", inset: 0, padding: 56, display: "flex", flexDirection: "column", justifyContent: "center", gap: 30 }}>
    <In at={193.0}><Tag>1 · вид на жительство</Tag></In>
    <Row style={{ gap: 26 }}>
      <In at={193.3}>
        <Card style={{ width: 430, height: 260, padding: 26, background: "linear-gradient(135deg,#fff 0%,#EAF6EE 100%)", position: "relative" }}>
          <Body size={20} style={{ color: MUTED, letterSpacing: "0.1em", textTransform: "uppercase" }}>permesso di soggiorno</Body>
          <Body size={34} style={{ fontWeight: 700, marginTop: 8 }}>Студенческий ВНЖ</Body>
          <Row style={{ marginTop: 26, gap: 18 }}>
            <div style={{ width: 90, height: 110, borderRadius: 12, background: "#F1EEE8" }} />
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 12 }}>{[80, 60, 70].map((w, i) => <div key={i} style={{ height: 12, borderRadius: 6, background: LINE, width: `${w}%` }} />)}</div>
          </Row>
          <div style={{ position: "absolute", right: 22, top: 22 }}><ItalyIcon w={46} /></div>
        </Card>
      </In>
      <In at={195.9} x={-30} y={0}><svg width={90} height={40} viewBox="0 0 90 40"><path d="M4 20 H78 M64 6 L80 20 L64 34" fill="none" stroke={G} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" /></svg></In>
      <In at={196.4} x={-30} y={0}>
        <Card style={{ width: 380, padding: 26 }}>
          <Body size={26} style={{ color: MUTED }}>потом</Body>
          <Body size={34} style={{ fontWeight: 700 }}>продление на бакалавриат</Body>
        </Card>
      </In>
    </Row>
  </div>
);

const Lane: React.FC<{ label: string; w: number; active: boolean; at: number }> = ({ label, w, active, at }) => {
  const { t, piece } = useT();
  const s0 = Math.max(at, piece);
  const x = interpolate(t, [s0, s0 + 2.5], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  return (
    <div>
      <Body size={26} style={{ color: active ? DG : MUTED, fontWeight: 700, marginBottom: 8 }}>{label}</Body>
      <div style={{ position: "relative", height: w, borderRadius: w / 2, background: active ? "#E7F4EB" : "#F1EEE8", border: `3px ${active ? "solid" : "dashed"} ${active ? G : "#D8D2C8"}` }}>
        {active ? <div style={{ position: "absolute", top: "50%", left: `calc(${4 + x * 88}% )`, width: 40, height: 40, marginTop: -20, borderRadius: 20, background: G, boxShadow: "0 0 0 8px rgba(47,141,79,0.18)" }} /> : null}
      </div>
    </div>
  );
};

const S_Lanes: React.FC = () => (
  <div style={{ position: "absolute", inset: 0, padding: 56, display: "flex", flexDirection: "column", justifyContent: "center", gap: 28 }}>
    <In at={199.0}><Tag>2 · общий конкурс</Tag></In>
    <In at={199.3}><Lane label="Квоты для иностранцев: мало мест" w={44} active={false} at={199.3} /></In>
    <In at={200.6}><Lane label="Общий конкурс: через Foundation во многих вузах" w={110} active at={201.0} /></In>
    <In at={203.3}><Body size={30} style={{ color: MUTED }}>Отбор заметно проще</Body></In>
  </div>
);

const S_Life: React.FC = () => (
  <div style={{ position: "absolute", inset: 0, padding: 56, display: "flex", flexDirection: "column", justifyContent: "center", gap: 26 }}>
    <In at={205.3}><Tag>3 · не просто 12-й год</Tag></In>
    <div style={{ display: "flex", gap: 20 }}>
      {[
        { at: 205.6, t: "12-й год закрыт", i: <DiplomaIcon w={110} /> },
        { at: 208.4, t: "Год жизни в Италии", i: <ItalyIcon w={70} /> },
        { at: 209.8, t: "Итальянский язык", i: <span style={{ fontFamily: SERIF, fontWeight: 800, fontSize: 80, color: G }}>Ciao</span> },
        { at: 211.0, t: "Спокойная адаптация", i: <span style={{ fontFamily: CURSIVE, fontSize: 90, color: R }}>☼</span> },
      ].map((c, k) => (
        <In key={k} at={c.at} y={40} style={{ flex: 1 }}>
          <Card style={{ height: 330, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
            <div style={{ height: 150, display: "flex", alignItems: "center" }}>{c.i}</div>
            <Row style={{ justifyContent: "space-between", alignItems: "flex-end" }}>
              <Body size={30} style={{ fontWeight: 700 }}>{c.t}</Body>
            </Row>
            <Check at={c.at + 0.5} size={44} />
          </Card>
        </In>
      ))}
    </div>
  </div>
);

const S_OFA: React.FC = () => {
  const score = useP(214.4, 1.6);
  const ofa = useP(217.6, 0.5);
  return (
    <div style={{ position: "absolute", inset: 0, padding: 56, display: "flex", flexDirection: "column", justifyContent: "center", gap: 30 }}>
      <In at={213.1}><Tag>4 · страховка на тесте</Tag></In>
      <In at={213.4}>
        <div style={{ position: "relative", height: 150 }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 60, height: 40, borderRadius: 20, background: "#F1EEE8" }} />
          <div style={{ position: "absolute", left: 0, top: 60, height: 40, borderRadius: 20, width: `${62 * score}%`, background: ofa > 0.5 ? DG : "#E9A23B" }} />
          <div style={{ position: "absolute", left: "70%", top: 30, bottom: 0, width: 4, background: INK }} />
          <div style={{ position: "absolute", left: "70%", top: 0, transform: "translateX(-50%)", fontFamily: INTER_TIGHT, fontWeight: 700, fontSize: 24 }}>проходной балл</div>
          <div style={{ position: "absolute", left: `${62 * score}%`, top: 112, transform: "translateX(-50%)", fontFamily: INTER_TIGHT, fontWeight: 700, fontSize: 24, color: MUTED, opacity: score }}>ваш балл</div>
        </div>
      </In>
      <Row style={{ gap: 24 }}>
        <In at={217.6}>
          <Card style={{ padding: "18px 26px", display: "flex", alignItems: "center", gap: 18 }}>
            <Tag bg={DG} color="#fff" style={{ fontSize: 30 }}>OFA</Tag>
            <Body size={30}>зачисление + <b>дополнительное задание</b></Body>
          </Card>
        </In>
        <Check at={219.0} size={70} />
      </Row>
      <In at={220.9}><span style={{ fontFamily: CURSIVE, fontSize: 52, color: R }}>мягкий буфер перед серьёзной учёбой</span></In>
    </div>
  );
};

const People: React.FC<{ n: number; at: number; color: string }> = ({ n, at, color }) => (
  <Row style={{ gap: 8, flexWrap: "wrap" }}>
    {Array.from({ length: n }, (_, i) => (
      <Pop key={i} at={at + 0.3 + i * 0.12}>
        <svg width={40} height={52} viewBox="0 0 40 52"><circle cx={20} cy={13} r={11} fill={color} /><path d="M2 52 a18 18 0 0 1 36 0 z" fill={color} /></svg>
      </Pop>
    ))}
  </Row>
);

const STAT = [
  { at: 229.4, n: 3, t: "зачислены на Foundation", c: G },
  { at: 238.3, n: 1, t: "уже сдал тест на бакалавриат", c: DG },
  { at: 249.4, n: 8, t: "готовятся к экзаменам", c: "#E9A23B" },
];

const S_Stats: React.FC = () => (
  <div style={{ position: "absolute", inset: 0, padding: 56, display: "flex", flexDirection: "column", justifyContent: "center", gap: 26 }}>
    <In at={224.5}><Tag>подготовка и статистика</Tag></In>
    <In at={227.6}><H1 size={52}>Наши студенты прямо сейчас</H1></In>
    <div style={{ display: "flex", gap: 20 }}>
      {STAT.map((s, i) => (
        <In key={i} at={s.at} y={40} style={{ flex: 1 }}>
          <Card style={{ height: 350, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
            <Count at={s.at} to={s.n} d={0.8} style={{ fontFamily: SERIF, fontWeight: 800, fontSize: 130, color: s.c, lineHeight: 1 }} />
            <People n={s.n} at={s.at} color={s.c} />
            <Body size={30} style={{ fontWeight: 700 }}>{s.t}</Body>
          </Card>
        </In>
      ))}
    </div>
  </div>
);

const S_Early: React.FC = () => {
  const seats = useP(257.6, 2.6);
  const curve = useP(264.0, 2.2);
  return (
    <div style={{ position: "absolute", inset: 0, padding: 56, display: "flex", gap: 40, alignItems: "center" }}>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 20 }}>
        <In at={257.4}><Tag color={R} bg={P}>места ограничены</Tag></In>
        <In at={257.6}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(10, 1fr)", gap: 8, width: 440 }}>
            {Array.from({ length: 40 }, (_, i) => (
              <div key={i} style={{ height: 34, borderRadius: 8, background: i / 40 < seats * 0.9 ? R : "#F1EEE8", transition: "none" }} />
            ))}
          </div>
        </In>
        <In at={261.4}><Body size={28} style={{ color: MUTED }}>и разбираются быстро</Body></In>
      </div>
      <In at={263.8}>
        <Card style={{ width: 520, height: 420, position: "relative", padding: 30 }}>
          <Body size={30} style={{ fontWeight: 700 }}>Чем <span style={{ color: G }}>раньше</span> старт, тем <span style={{ color: G }}>выше шансы</span></Body>
          <svg width={460} height={280} viewBox="0 0 460 280" style={{ position: "absolute", left: 30, bottom: 26 }}>
            <path d="M10 10 V260 H450" fill="none" stroke={LINE} strokeWidth={4} />
            <path d="M20 250 C 140 240, 220 150, 440 40" fill="none" stroke={G} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - curve} />
            <text x={20} y={278} fontFamily={INTER_TIGHT} fontSize={20} fill={MUTED}>позже</text>
            <text x={380} y={278} fontFamily={INTER_TIGHT} fontSize={20} fill={MUTED}>раньше</text>
          </svg>
        </Card>
      </In>
    </div>
  );
};

const S_Choose: React.FC = () => (
  <div style={{ position: "absolute", inset: 0, padding: 56, display: "flex", flexDirection: "column", justifyContent: "center", gap: 34 }}>
    <In at={270.6}><H1 size={64}>Какой путь выберете <span style={{ color: G }}>вы</span>?</H1></In>
    <div style={{ display: "flex", gap: 24 }}>
      {PATHS.map((p, i) => (
        <In key={i} at={271.4 + i * 0.5} y={40} style={{ flex: 1 }}>
          <PathCard n={i + 1} {...p} at={273 + i * 1.2} />
        </In>
      ))}
    </div>
  </div>
);

const S_CTA: React.FC = () => {
  const { t, mode } = useT();
  const press = t > 286.4 && t < 286.8 ? 0.95 : 1;
  return (
    <div style={{ position: "absolute", inset: 0, padding: 60, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 30, textAlign: "center" }}>
      <Pop at={279.4}><Img src={staticFile("logo.png")} style={{ width: 150, height: 150, borderRadius: 75, border: `4px solid ${M}` }} /></Pop>
      <In at={279.6}><H1 size={70}>Capitaliano</H1></In>
      <In at={280.4}><Body size={36} style={{ maxWidth: 820 }}>Сопровождаем на <Mark at={281.4}>всех этапах</Mark> поступления в Италию</Body></In>
      <In at={285.6}>
        <div style={{ transform: `scale(${press})`, display: "flex", alignItems: "center", gap: 16, background: TELEGRAM_BLUE, color: "#fff", borderRadius: 999, padding: "22px 44px", fontFamily: INTER_TIGHT, fontWeight: 700, fontSize: 38 }}>
          <svg width={44} height={44} viewBox="0 0 24 24"><path d="M21.5 3.5 2.8 10.8c-1 .4-1 1.6 0 1.9l4.7 1.5 1.8 5.6c.3.8 1.3 1 1.9.4l2.6-2.5 4.8 3.5c.7.5 1.7.1 1.9-.7l3-15.4c.2-1-.8-1.9-1.9-1.6Z" fill="#fff" /></svg>
          {mode === "yt" ? "Telegram: ссылка под видео" : "Telegram: ссылка в профиле"}
        </div>
      </In>
    </div>
  );
};

type Scene = { s: number; e: number; label: string; ch: number; C: React.FC };
const SCENES: Scene[] = [
  { s: 0, e: 18.0, label: "12 лет обучения", ch: 0, C: S_Hook },
  { s: 18.0, e: 31.1, label: "План", ch: 0, C: S_Plan },
  { s: 31.1, e: 54.3, label: "Проблема 12-го года", ch: 1, C: S_Problem },
  { s: 54.3, e: 68.5, label: "Три пути", ch: 1, C: S_Paths },
  { s: 68.5, e: 80.7, label: "Путь 1 · Колледж", ch: 2, C: S_CollegeIntro },
  { s: 80.7, e: 90.9, label: "Путь 1 · Правило профиля", ch: 2, C: S_CollegeRule },
  { s: 90.9, e: 107.8, label: "Путь 1 · Ответы вузов", ch: 2, C: S_Unis },
  { s: 107.8, e: 122.8, label: "Путь 1 · Отказы", ch: 2, C: S_Reject },
  { s: 122.8, e: 137.5, label: "Путь 2 · Первый курс", ch: 3, C: S_YearIntro },
  { s: 137.5, e: 158.9, label: "Путь 2 · 60 кредитов", ch: 3, C: S_Credits },
  { s: 158.9, e: 171.4, label: "Путь 2 · Проверка", ch: 3, C: S_Ahead },
  { s: 171.4, e: 183.4, label: "Путь 2 · Без долгов", ch: 3, C: S_NoDebts },
  { s: 183.4, e: 193.0, label: "Путь 3 · Foundation", ch: 4, C: S_FoundIntro },
  { s: 193.0, e: 199.0, label: "Путь 3 · ВНЖ", ch: 4, C: S_Permit },
  { s: 199.0, e: 205.3, label: "Путь 3 · Конкурс", ch: 4, C: S_Lanes },
  { s: 205.3, e: 213.1, label: "Путь 3 · Год в Италии", ch: 4, C: S_Life },
  { s: 213.1, e: 224.5, label: "Путь 3 · OFA", ch: 4, C: S_OFA },
  { s: 224.5, e: 257.4, label: "Статистика", ch: 5, C: S_Stats },
  { s: 257.4, e: 270.6, label: "Статистика · Сроки", ch: 5, C: S_Early },
  { s: 270.6, e: 279.4, label: "Ваш выбор", ch: 5, C: S_Choose },
  { s: 279.4, e: 999, label: "Capitaliano", ch: 5, C: S_CTA },
];

const CHAPTERS = ["Проблема 12 лет", "Колледж", "Первый курс", "Foundation", "Статистика"];

const Stage: React.FC = () => {
  const { t } = useT();
  const FADE = 0.35;
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      {SCENES.map((sc, i) => {
        if (t < sc.s || t > sc.e + FADE) return null;
        const kin = interpolate(t, [sc.s, sc.s + FADE], [0, 1], { ...clamp, easing: OUT });
        const kout = interpolate(t, [sc.e, sc.e + FADE], [1, 0], clamp);
        const k = Math.min(kin, kout);
        return (
          <div key={i} style={{ position: "absolute", inset: 0, opacity: k, transform: `translateY(${(1 - kin) * 24 - (1 - kout) * 24}px)` }}>
            <sc.C />
          </div>
        );
      })}
    </div>
  );
};

const sceneAt = (t: number) => SCENES.find((s) => t >= s.s && t < s.e) ?? SCENES[SCENES.length - 1];

// ---------- chrome ----------

const DotGrid: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: CREAM, backgroundImage: "radial-gradient(rgba(27,94,52,0.14) 2px, transparent 2.4px)", backgroundSize: "36px 36px" }} />
);

const Tricolor: React.FC<{ w: number }> = ({ w }) => (
  <div style={{ display: "flex", width: w, height: 8, borderRadius: 4, overflow: "hidden" }}>
    <div style={{ flex: 1, background: "#009246" }} />
    <div style={{ flex: 1, background: "#fff", border: `1px solid ${LINE}` }} />
    <div style={{ flex: 1, background: "#CE2B37" }} />
  </div>
);

const TopBar: React.FC<{ width: number; scale?: number }> = ({ width, scale = 1 }) => {
  const { t } = useT();
  const sc = sceneAt(t);
  const pathN = sc.ch >= 2 && sc.ch <= 4 ? sc.ch - 1 : 0;
  const chStart = SCENES.find((s) => s.ch === sc.ch)!.s;
  const chEnd = [...SCENES].reverse().find((s) => s.ch === sc.ch)!.e;
  const prog = Math.min(1, (t - chStart) / (Math.min(chEnd, END) - chStart));
  return (
    <div style={{ width, transform: `scale(${scale})`, transformOrigin: "left top" }}>
      <Row style={{ justifyContent: "space-between" }}>
        <Row style={{ gap: 16 }}>
          <Tricolor w={54} />
          <div style={{ fontFamily: INTER_TIGHT, fontWeight: 700, fontSize: 26, letterSpacing: "0.12em", textTransform: "uppercase", color: INK }}>{sc.label}</div>
        </Row>
        <div style={{ fontFamily: INTER_TIGHT, fontWeight: 700, fontSize: 26, letterSpacing: "0.12em", color: pathN ? G : MUTED }}>{pathN ? `ПУТЬ ${pathN}/3` : "ПОСТУПЛЕНИЕ В ИТАЛИЮ"}</div>
      </Row>
      <div style={{ position: "relative", height: 3, background: LINE, marginTop: 16, borderRadius: 2 }}>
        <div style={{ position: "absolute", left: 0, top: -1, height: 5, width: `${prog * 100}%`, background: G, borderRadius: 3 }} />
      </div>
    </div>
  );
};

const Checklist: React.FC<{ vertical: boolean }> = ({ vertical }) => {
  const { t } = useT();
  const cur = sceneAt(t).ch;
  return (
    <div style={{ display: "flex", flexDirection: vertical ? "column" : "row", gap: vertical ? 14 : 7, flexWrap: "wrap", justifyContent: vertical ? undefined : "center" }}>
      {CHAPTERS.map((c, i) => {
        const n = i + 1;
        const done = cur > n;
        const active = cur === n;
        return (
          <div key={c} style={{ display: "flex", alignItems: "center", padding: vertical ? "16px 20px" : "8px 12px", borderRadius: 16, background: active ? INK : "#fff", border: `2px solid ${active ? INK : done ? G : LINE}`, color: active ? "#fff" : done ? DG : MUTED, fontFamily: INTER_TIGHT, fontWeight: 700, fontSize: vertical ? 28 : 21, gap: vertical ? 14 : 8 }}>
            <div style={{ width: vertical ? 34 : 28, height: vertical ? 34 : 28, borderRadius: 17, display: "flex", alignItems: "center", justifyContent: "center", fontSize: vertical ? 20 : 17, background: done ? G : active ? "#fff" : "#F1EEE8", color: done ? "#fff" : active ? INK : MUTED }}>{done ? "✓" : n}</div>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const CHUNKS = chunks();

const Captions: React.FC<{ size: number; width: number }> = ({ size, width }) => {
  const { t } = useT();
  const c = CHUNKS.find((x) => t >= x.t0 && t < x.t1 + 0.12) ?? null;
  if (!c) return null;
  const n = c.words.length;
  return (
    <div style={{ width, textAlign: "center", fontFamily: INTER_TIGHT, fontWeight: 700, fontSize: size, letterSpacing: "-0.02em", lineHeight: 1.1 }}>
      {c.words.map((w, i) => {
        const at = c.t0 + ((c.t1 - c.t0) * i) / n;
        const k = interpolate(t, [at, at + 0.12], [0, 1], clamp);
        return (
          <span key={i} style={{ display: "inline-block", marginRight: "0.25em", opacity: 0.25 + 0.75 * k, color: w.key ? G : INK, transform: `translateY(${(1 - k) * 8}px)` }}>{w.w}</span>
        );
      })}
    </div>
  );
};

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

const Sticky: React.FC<{ label: string; at: number; rot: number }> = ({ label, at, rot }) => {
  const { t } = useT();
  const done = t >= at;
  return (
    <div style={{ background: done ? M : "#FFF2B8", transform: `rotate(${rot}deg)`, padding: "8px 14px", fontFamily: INTER_TIGHT, fontWeight: 700, fontSize: 20, letterSpacing: "0.08em", color: done ? DG : INK, boxShadow: "0 3px 8px rgba(0,0,0,0.08)" }}>
      {label} {done ? "✓" : "?"}
    </div>
  );
};

const BottomBar: React.FC<{ width: number; outSec: number; total: number; stickies: boolean }> = ({ width, outSec, total, stickies }) => (
  <Row style={{ width, gap: 22 }}>
    <Img src={staticFile("logo.png")} style={{ width: 64, height: 64, borderRadius: 32, border: `3px solid ${M}`, background: "#fff" }} />
    <div style={{ flex: 1 }}>
      <Row style={{ justifyContent: "space-between", marginBottom: 8 }}>
        <div style={{ fontFamily: INTER_TIGHT, fontWeight: 700, fontSize: 20, letterSpacing: "0.12em", color: INK }}>12-Й ГОД · CAPITALIANO</div>
        <div style={{ fontFamily: INTER_TIGHT, fontWeight: 500, fontSize: 20, color: MUTED }}>{fmt(outSec)} / {fmt(total)}</div>
      </Row>
      <div style={{ height: 8, borderRadius: 4, background: LINE }}>
        <div style={{ height: 8, borderRadius: 4, width: `${(outSec / total) * 100}%`, background: G }} />
      </div>
    </div>
    {stickies ? (
      <Row style={{ gap: 12 }}>
        <Sticky label="ПРАВИЛО" at={40.1} rot={-3} />
        <Sticky label="3 ПУТИ" at={220.9} rot={2} />
        <Sticky label="ЦИФРЫ" at={249.4} rot={-2} />
      </Row>
    ) : null}
  </Row>
);

// ---------- composition ----------

const WHOOSH_AT = SCENES.slice(1).map((s) => s.s);

export const Explainer: React.FC<ExplainerProps> = ({ mode }) => {
  const frame = useCurrentFrame();
  const { durationInFrames, width } = useVideoConfig();
  const sec = frame / FPS;
  const { t, piece, cutAt } = mapTime(mode, sec);
  const total = durationInFrames / FPS;
  const yt = mode === "yt";

  // green wipe across the stage at each Reels cut
  const lastCut = cutAt.length ? cutAt[cutAt.length - 1] : -10;
  const wipe = interpolate(sec - lastCut, [0, 0.35], [0, 1], clamp);

  const stageScale = yt ? 1.1 : 0.9;
  const stageX = yt ? 90 : (width - W * stageScale) / 2;
  const stageY = yt ? 150 : 380;

  // whooshes at scene starts that fall inside the played audio
  const whooshFrames: number[] = [];
  if (yt) WHOOSH_AT.forEach((s) => whooshFrames.push(Math.round(s * FPS)));
  else {
    let acc = 0;
    REEL_CUTS.forEach(([s, e], i) => {
      if (i > 0) whooshFrames.push(Math.round(acc * FPS));
      WHOOSH_AT.filter((w) => w > s + 0.2 && w < e).forEach((w) => whooshFrames.push(Math.round((acc + w - s) * FPS)));
      acc += e - s;
    });
  }

  return (
    <Ctx.Provider value={{ t, piece, mode }}>
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <DotGrid />
        <Img src={staticFile("shapes/pentagon-mint.png")} style={{ position: "absolute", width: yt ? 360 : 460, right: yt ? -210 : -250, top: yt ? -250 : -120, rotate: `${18 + frame * 0.03}deg`, opacity: 0.9 }} />
        <Img src={staticFile("shapes/pentagon-pink.png")} style={{ position: "absolute", width: yt ? 400 : 480, left: yt ? -230 : -300, top: yt ? 820 : 1480, rotate: `${-14 - frame * 0.025}deg`, opacity: 0.9 }} />

        <div style={{ position: "absolute", left: yt ? 90 : 70, top: yt ? 50 : 260 }}>
          <TopBar width={yt ? 1740 : 940} />
        </div>

        {/* stage */}
        <div style={{ position: "absolute", left: stageX, top: stageY, width: W, height: H, transform: `scale(${stageScale})`, transformOrigin: "left top" }}>
          <div style={{ position: "absolute", inset: 0, background: "rgba(255,255,255,0.86)", borderRadius: 34, border: `2px solid ${LINE}`, boxShadow: "0 24px 60px rgba(27,94,52,0.10)", overflow: "hidden" }}>
            <Stage />
            {!yt && wipe < 1 ? <div style={{ position: "absolute", top: 0, bottom: 0, left: `${-30 + wipe * 140}%`, width: "30%", background: `linear-gradient(90deg, transparent, ${M}, transparent)`, opacity: 0.9 }} /> : null}
          </div>
        </div>

        {yt ? (
          <div style={{ position: "absolute", left: 1350, top: 160, width: 480 }}>
            <div style={{ fontFamily: INTER_TIGHT, fontWeight: 700, fontSize: 22, letterSpacing: "0.12em", color: MUTED, marginBottom: 16 }}>ОГЛАВЛЕНИЕ</div>
            <Checklist vertical />
            <div style={{ marginTop: 30, fontFamily: CURSIVE, fontSize: 40, color: R, lineHeight: 1.1 }}>как закрыть<br />недостающий год</div>
          </div>
        ) : (
          <div style={{ position: "absolute", left: 40, right: 40, top: 1030 }}>
            <Checklist vertical={false} />
          </div>
        )}

        <div style={{ position: "absolute", left: yt ? 90 : 70, top: yt ? 935 : 1160, display: "flex", justifyContent: "center", width: yt ? 1240 : 940 }}>
          <Captions size={yt ? 50 : 62} width={yt ? 1240 : 940} />
        </div>

        <div style={{ position: "absolute", left: yt ? 90 : 70, top: yt ? 1012 : 1330 }}>
          {yt ? <BottomBar width={1740} outSec={sec} total={total} stickies /> : <BottomBar width={860} outSec={sec} total={total} stickies={false} />}
        </div>
      </AbsoluteFill>

      <Audio src={staticFile(yt ? "explainer/full.m4a" : "explainer/reel.m4a")} />
      <Audio src={staticFile("music/lo-fi-02.mp3")} loop volume={(f) => interpolate(f, [0, 30, durationInFrames - 45, durationInFrames], [0, 0.05, 0.05, 0], clamp)} />
      {whooshFrames.map((wf, i) => (
        <Sequence key={i} from={Math.max(0, wf - 4)} durationInFrames={30} layout="none">
          <Audio src={staticFile("sfx/gx/whoosh-cine.wav")} volume={0.06} />
        </Sequence>
      ))}
    </Ctx.Provider>
  );
};
