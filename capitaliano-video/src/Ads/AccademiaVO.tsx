import { Audio } from "@remotion/media";
import {
  AbsoluteFill,
  CalculateMetadataFunction,
  Img,
  interpolate,
  Easing,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { CURSIVE, INTER_TIGHT, SERIF } from "../Capitaliano/brand";

// 9:16 ad for Accademia Italiana with a voiceover: one scene per spoken line,
// scenes cross-fade (no hard cuts), text stays inside the Reels safe zone
// (250px top, 420px bottom). Ends on the DM keyword АКАДЕМИЯ.

const C = {
  cream: "#FFFCF9",
  green: "rgb(47,141,79)",
  dg: "#1B5E34",
  red: "#D9434B",
  pink: "#FDE6E6",
  mint: "#A3D9B1",
  ink: "#2B2B2B",
};
const FPS = 30;
const LEAD = 0.35; // silence before the first line, s
const GAP = 0.28; // pause between lines, s
const TAIL = 1.6; // hold after the last line, s
const XF = 10; // cross-fade, frames

export type AccProps = { seg: number[]; voDir: string; music: string };

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const starts = (seg: number[]) => {
  const out: number[] = [];
  let t = LEAD;
  for (const s of seg) {
    out.push(t);
    t += s + GAP;
  }
  return { out, end: t - GAP + TAIL };
};

export const calcAccMeta: CalculateMetadataFunction<AccProps> = ({ props }) => ({
  durationInFrames: Math.ceil(starts(props.seg).end * FPS),
});

const useIn = (delay = 0, damping = 16) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: f - delay, fps, config: { damping, mass: 0.7 } });
};

const Rise: React.FC<{ d?: number; y?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({
  d = 0,
  y = 40,
  children,
  style,
}) => {
  const p = useIn(d);
  return (
    <div style={{ opacity: Math.min(1, p * 1.4), transform: `translateY(${(1 - p) * y}px)`, ...style }}>
      {children}
    </div>
  );
};

// Line drawing that draws itself over `dur` frames.
const Draw: React.FC<{ d: string[]; w: number; h: number; vb: string; dur?: number; delay?: number; color?: string; sw?: number }> = ({
  d,
  w,
  h,
  vb,
  dur = 40,
  delay = 0,
  color = C.dg,
  sw = 3,
}) => {
  const f = useCurrentFrame();
  const p = interpolate(f - delay, [0, dur], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  return (
    <svg width={w} height={h} viewBox={vb} style={{ display: "block", overflow: "visible" }}>
      {d.map((p0, i) => (
        <path
          key={i}
          d={p0}
          pathLength={1}
          fill="none"
          stroke={color}
          strokeWidth={sw}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={1}
          strokeDashoffset={1 - p}
        />
      ))}
    </svg>
  );
};

// Florence: Brunelleschi's dome, lantern, drum, nave and Giotto's tower.
const DUOMO = [
  "M10 300 H390",
  "M40 300 V215 H170 V300",
  "M150 215 V175 H250 V215",
  "M140 175 C140 95 175 60 200 52 C225 60 260 95 260 175",
  "M170 175 C172 115 188 78 200 62 M230 175 C228 115 212 78 200 62",
  "M190 52 V30 H210 V52 M200 30 V16",
  "M250 300 V200 H330 V300",
  "M300 300 V70 H340 V300 M300 110 H340 M300 160 H340 M296 70 L320 52 L344 70",
  "M60 300 V250 C60 236 80 236 80 250 V300 M110 300 V250 C110 236 130 236 130 250 V300",
];
// Rome: the Colosseum, three tiers of arches.
const COLOSSEO = [
  "M10 300 H390",
  "M30 300 V110 C120 86 280 86 370 110 V300",
  "M30 230 C120 214 280 214 370 230 M30 165 C120 148 280 148 370 165 M30 110 V90 C120 66 280 66 370 90 V110",
  ...[0, 1, 2, 3, 4, 5, 6].map((i) => {
    const x = 48 + i * 47;
    return `M${x} 300 V262 C${x} 246 ${x + 30} 246 ${x + 30} 262 V300`;
  }),
  ...[0, 1, 2, 3, 4, 5, 6].map((i) => {
    const x = 48 + i * 47;
    return `M${x} 222 V196 C${x} 182 ${x + 30} 182 ${x + 30} 196 V222`;
  }),
];

const Flag: React.FC = () => (
  <div
    style={{
      position: "absolute",
      left: 0,
      right: 0,
      top: 0,
      height: 18,
      background: "linear-gradient(90deg,#009246 0 33.33%,#fff 33.33% 66.66%,#CE2B37 66.66%)",
    }}
  />
);

const Backdrop: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{
        background: C.cream,
        backgroundImage: "radial-gradient(#EADFD3 3px, transparent 3px)",
        backgroundSize: "40px 40px",
        backgroundPosition: `20px ${20 + f * 0.3}px`,
      }}
    >
      <Img
        src={staticFile("shapes/pentagon-mint.png")}
        style={{ position: "absolute", width: 500, right: -250, top: -110, rotate: `${18 + f * 0.05}deg` }}
      />
      <Img
        src={staticFile("shapes/pentagon-pink.png")}
        style={{ position: "absolute", width: 520, left: -260, top: 1380, rotate: `${-14 - f * 0.04}deg` }}
      />
      <Flag />
    </AbsoluteFill>
  );
};

// Cross-fade + slight lift on enter/exit, so scenes melt into each other.
const Scene: React.FC<{ len: number; children: React.ReactNode }> = ({ len, children }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, XF, len - XF, len], [0, 1, 1, 0], clamp);
  const y = interpolate(f, [0, XF, len - XF, len], [30, 0, 0, -30], clamp);
  return (
    <AbsoluteFill style={{ opacity: o, transform: `translateY(${y}px)`, padding: "270px 70px 430px", justifyContent: "center", fontFamily: INTER_TIGHT, color: C.ink, letterSpacing: "-0.03em" }}>
      {children}
    </AbsoluteFill>
  );
};

const Tag: React.FC<{ children: React.ReactNode; bg?: string }> = ({ children, bg = C.red }) => (
  <div style={{ display: "inline-block", background: bg, color: "#fff", fontWeight: 700, fontSize: 34, padding: "14px 30px", borderRadius: 999, letterSpacing: "-0.01em" }}>
    {children}
  </div>
);

const H: React.FC<{ children: React.ReactNode; size?: number }> = ({ children, size = 110 }) => (
  <div style={{ fontSize: size, fontWeight: 700, lineHeight: 1, letterSpacing: "-0.05em" }}>{children}</div>
);
const G: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: C.green }}>{children}</span>;

const Card: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ background: "#fff", borderRadius: 36, padding: "34px 40px", boxShadow: "0 18px 50px rgba(27,94,52,.14)", ...style }}>{children}</div>
);

// 1. Hook
const S1: React.FC = () => (
  <>
    <Rise>
      <Tag>Поступление в Италию 🇮🇹</Tag>
    </Rise>
    <Rise d={4} style={{ marginTop: 60 }}>
      <H size={128}>
        Учиться
        <br />
        дизайну
        <br />
        <G>в Италии?</G>
      </H>
    </Rise>
    <div style={{ marginTop: 90, display: "flex", justifyContent: "center" }}>
      <Draw d={DUOMO} w={800} h={600} vb="0 0 400 310" dur={40} delay={4} sw={2.4} />
    </div>
  </>
);

// 2. What and where
const City: React.FC<{ name: string; d: string[]; delay: number }> = ({ name, d, delay }) => (
  <Rise d={delay} style={{ flex: 1 }}>
    <Card style={{ padding: "30px 24px 26px" }}>
      <Draw d={d} w={396} h={300} vb="0 0 400 310" dur={36} delay={delay + 4} sw={3.2} />
      <div style={{ fontSize: 46, fontWeight: 700, textAlign: "center", marginTop: 16, color: C.dg }}>{name}</div>
    </Card>
  </Rise>
);
const S2: React.FC = () => (
  <>
    <Rise>
      <div style={{ fontFamily: SERIF, fontWeight: 800, fontSize: 112, lineHeight: 1, color: C.dg, letterSpacing: "-0.02em" }}>
        Accademia
        <br />
        Italiana
      </div>
    </Rise>
    <Rise d={5} style={{ marginTop: 30 }}>
      <div style={{ fontSize: 50, fontWeight: 500, lineHeight: 1.15 }}>
        Академия моды, дизайна
        <br />и искусства
      </div>
    </Rise>
    <div style={{ display: "flex", gap: 28, marginTop: 70 }}>
      <City name="Флоренция" d={DUOMO} delay={12} />
      <City name="Рим" d={COLOSSEO} delay={20} />
    </div>
  </>
);

// 3. Since 1984, state diploma
const S3: React.FC = () => {
  const f = useCurrentFrame();
  const year = Math.round(interpolate(f, [4, 34], [1950, 1984], { ...clamp, easing: Easing.out(Easing.cubic) }));
  const stamp = useIn(28, 11);
  return (
    <>
      <Rise>
        <div style={{ fontSize: 56, fontWeight: 700, color: C.green }}>Работает с</div>
      </Rise>
      <Rise d={2}>
        <div style={{ fontFamily: SERIF, fontWeight: 800, fontSize: 300, lineHeight: 1, color: C.dg, letterSpacing: "-0.03em" }}>{year}</div>
      </Rise>
      <div
        style={{
          marginTop: 80,
          transform: `scale(${interpolate(stamp, [0, 1], [1.6, 1])}) rotate(-3deg)`,
          opacity: stamp,
          transformOrigin: "left center",
        }}
      >
        <Card style={{ display: "flex", alignItems: "center", gap: 30, border: `6px solid ${C.green}` }}>
          <div style={{ width: 110, height: 110, borderRadius: "50%", background: C.green, color: "#fff", fontSize: 64, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>✓</div>
          <div>
            <div style={{ fontSize: 52, fontWeight: 700, lineHeight: 1.05 }}>Диплом признан государством</div>
            <div style={{ fontSize: 34, fontWeight: 500, color: "#777", marginTop: 10 }}>Министерство образования Италии (MUR)</div>
          </div>
        </Card>
      </div>
    </>
  );
};

// 4. Directions
const DIRS: [string, string][] = [
  ["👗", "Мода"],
  ["🛋️", "Интерьер и продукт"],
  ["✏️", "Графика"],
  ["📷", "Фото"],
  ["💬", "Коммуникации"],
  ["💍", "Ювелирный дизайн"],
];
const S4: React.FC = () => (
  <>
    <Rise>
      <H size={100}>
        Выберите
        <br />
        <G>направление</G>
      </H>
    </Rise>
    <div style={{ display: "flex", flexDirection: "column", gap: 22, marginTop: 70 }}>
      {DIRS.map(([e, t], i) => (
        <Rise key={t} d={6 + i * 6} y={60}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 24,
              background: i % 2 ? "#fff" : C.green,
              color: i % 2 ? C.dg : "#fff",
              border: `4px solid ${C.green}`,
              borderRadius: 999,
              padding: "18px 40px 18px 26px",
              fontSize: 54,
              fontWeight: 700,
              rotate: `${i % 2 ? 1.2 : -1.2}deg`,
            }}
          >
            <span style={{ fontSize: 56 }}>{e}</span>
            {t}
          </div>
        </Rise>
      ))}
    </div>
  </>
);

// 5. Programmes and fees
const Prog: React.FC<{ t: string; yrs: string; fee: string; delay: number; dark?: boolean }> = ({ t, yrs, fee, delay, dark }) => (
  <Rise d={delay} y={70}>
    <Card style={{ background: dark ? C.dg : "#fff", color: dark ? C.cream : C.ink, padding: "40px 46px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <div style={{ fontSize: 58, fontWeight: 700 }}>{t}</div>
        <div style={{ fontSize: 44, fontWeight: 700, color: dark ? C.mint : C.green }}>{yrs}</div>
      </div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 18, marginTop: 18 }}>
        <div style={{ fontFamily: SERIF, fontWeight: 800, fontSize: 116, lineHeight: 1, letterSpacing: "-0.03em" }}>{fee}</div>
        <div style={{ fontSize: 38, fontWeight: 500, opacity: 0.8 }}>в год</div>
      </div>
    </Card>
  </Rise>
);
const S5: React.FC = () => (
  <>
    <Rise>
      <Tag bg={C.green}>Флоренция или Рим</Tag>
    </Rise>
    <div style={{ display: "flex", flexDirection: "column", gap: 34, marginTop: 70 }}>
      <Prog t="Бакалавриат" yrs="3 года" fee="13 900 €" delay={4} />
      <Prog t="Магистратура" yrs="2 года" fee="14 400 €" delay={40} dark />
    </div>
    <Rise d={80}>
      <div style={{ fontFamily: CURSIVE, fontWeight: 700, fontSize: 64, color: C.red, marginTop: 40, rotate: "-2deg" }}>
        официальные цены академии
      </div>
    </Rise>
  </>
);

// 6. Capitaliano
const STEPS = ["Портфолио", "Документы", "Интервью", "Зачисление"];
const S6: React.FC = () => (
  <>
    <Rise>
      <Card style={{ display: "inline-block", padding: "24px 40px" }}>
        <Img src={staticFile("logo.png")} style={{ height: 90, display: "block" }} />
      </Card>
    </Rise>
    <Rise d={5} style={{ marginTop: 50 }}>
      <H size={92}>
        Официальный
        <br />
        представитель
        <br />
        <G>Accademia Italiana</G>
      </H>
    </Rise>
    <div style={{ marginTop: 70, display: "flex", flexDirection: "column", gap: 20 }}>
      {STEPS.map((s, i) => (
        <Rise key={s} d={30 + i * 9}>
          <div style={{ display: "flex", alignItems: "center", gap: 26, fontSize: 54, fontWeight: 700 }}>
            <div style={{ width: 76, height: 76, borderRadius: "50%", background: i === 3 ? C.red : C.green, color: "#fff", fontSize: 40, display: "flex", alignItems: "center", justifyContent: "center" }}>
              {i === 3 ? "🎓" : i + 1}
            </div>
            {s}
          </div>
        </Rise>
      ))}
    </div>
  </>
);

// 7. CTA: the DM with the keyword typed in.
const KW = "АКАДЕМИЯ";
const S7: React.FC = () => {
  const f = useCurrentFrame();
  const typed = Math.floor(interpolate(f, [55, 55 + KW.length * 3], [0, KW.length], clamp));
  const sent = f > 55 + KW.length * 3 + 8;
  const bubble = useIn(55 + KW.length * 3 + 8, 12);
  const pulse = 1 + 0.04 * Math.sin(f / 5);
  return (
    <>
      <Rise>
        <H size={96}>
          Нажмите
          <br />
          <span style={{ color: C.green }}>«Отправить сообщение»</span>
        </H>
      </Rise>
      <Rise d={10} style={{ marginTop: 40 }}>
        <div style={{ fontSize: 60, fontWeight: 700 }}>и напишите</div>
      </Rise>
      <Rise d={16} style={{ marginTop: 40 }}>
        <Card style={{ padding: 30, background: "#1F1F1F", color: "#fff" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 32, opacity: 0.85 }}>
            <Img src={staticFile("logo.png")} style={{ height: 56, background: C.cream, borderRadius: 999, padding: "6px 14px" }} />
            capitaliano.mio
          </div>
          <div style={{ height: 170, display: "flex", justifyContent: "flex-end", alignItems: "flex-end" }}>
            {sent && (
              <div style={{ transform: `scale(${bubble})`, transformOrigin: "right bottom", background: "#5B4CF0", borderRadius: 40, padding: "22px 40px", fontSize: 56, fontWeight: 700 }}>
                {KW}
              </div>
            )}
          </div>
          <div style={{ marginTop: 24, background: "#2E2E2E", borderRadius: 999, padding: "20px 32px", fontSize: 44, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ opacity: sent ? 0.4 : 1 }}>
              {sent ? "Сообщение…" : KW.slice(0, typed)}
              {!sent && <span style={{ opacity: f % 16 < 8 ? 1 : 0 }}>|</span>}
            </span>
            <span style={{ background: C.green, borderRadius: 999, padding: "8px 22px", fontSize: 36, transform: `scale(${sent ? 1 : pulse})` }}>➤</span>
          </div>
        </Card>
      </Rise>
      <Rise d={120} style={{ marginTop: 44 }}>
        <div style={{ fontSize: 44, fontWeight: 700, color: C.dg }}>Оценим ваши шансы за 2 минуты</div>
      </Rise>
    </>
  );
};

const SCENES = [S1, S2, S3, S4, S5, S6, S7];

export const AccademiaVO: React.FC<AccProps> = ({ seg, voDir, music }) => {
  const { durationInFrames } = useVideoConfig();
  const { out } = starts(seg);
  const fr = (s: number) => Math.round(s * FPS);
  return (
    <AbsoluteFill>
      <Backdrop />
      {SCENES.map((S, i) => {
        const from = i === 0 ? 0 : fr(out[i]) - XF;
        const to = i === SCENES.length - 1 ? durationInFrames : fr(out[i + 1]);
        return (
          <Sequence key={i} from={from} durationInFrames={to - from} layout="none">
            <Scene len={to - from}>
              <S />
            </Scene>
          </Sequence>
        );
      })}
      {seg.map((_, i) => (
        <Sequence key={`vo${i}`} from={fr(out[i])} layout="none">
          <Audio src={staticFile(`${voDir}/t${i + 1}.wav`)} volume={1} />
        </Sequence>
      ))}
      {out.slice(1).map((t, i) => (
        <Sequence key={`w${i}`} from={fr(t) - 8} layout="none">
          <Audio src={staticFile("sfx/gx/whoosh-cine.wav")} volume={0.12} />
        </Sequence>
      ))}
      <Audio
        src={staticFile(`music/${music}.mp3`)}
        volume={(f) => interpolate(f, [0, 20, durationInFrames - 30, durationInFrames], [0, 0.11, 0.11, 0], clamp)}
      />
    </AbsoluteFill>
  );
};
