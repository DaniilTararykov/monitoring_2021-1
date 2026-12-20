import { Audio } from "@remotion/media";
import {
  AbsoluteFill,
  CalculateMetadataFunction,
  Easing,
  Img,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { CURSIVE, INTER_TIGHT, SERIF } from "../Capitaliano/brand";
import { BooksIcon, DiplomaIcon, EnvelopeIcon, ItalyIcon, TestIcon, UniIcon } from "./Icons12";

// Reel from the «12-й год» carousel: three ways to cover the missing 12th
// school year for an Italian bachelor's. One scene per voiceover line, scenes
// cross-fade, burned-in subtitles for muted viewing. 1080×1920; content sits
// in y 260..1240, subtitles in 1270..1430 (Reels safe zone).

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
const LEAD = 0.25;
const GAP = 0.3;
const TAIL = 1.8;
const XF = 9;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const IMG = (n: string) => staticFile(`ads/y12/${n}`);

export type Y12Props = { seg: number[]; subs: string[]; music: string };

const timeline = (seg: number[]) => {
  const out: number[] = [];
  let t = LEAD;
  for (const s of seg) {
    out.push(t);
    t += s + GAP;
  }
  return { out, end: t - GAP + TAIL };
};

export const calcY12Meta: CalculateMetadataFunction<Y12Props> = ({ props }) => ({
  durationInFrames: Math.ceil(timeline(props.seg).end * FPS),
});

const useIn = (delay = 0, damping = 15) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: f - delay, fps, config: { damping, mass: 0.7 } });
};

const Rise: React.FC<{ d?: number; y?: number; x?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({
  d = 0,
  y = 40,
  x = 0,
  children,
  style,
}) => {
  const p = useIn(d);
  return (
    <div style={{ opacity: Math.min(1, p * 1.4), transform: `translate(${(1 - p) * x}px, ${(1 - p) * y}px)`, ...style }}>
      {children}
    </div>
  );
};

// An icon that pops in and then floats.
const Icon: React.FC<{ d?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ d = 0, style, children }) => {
  const f = useCurrentFrame();
  const p = useIn(d, 11);
  return (
    <div style={{ position: "absolute", transform: `scale(${p}) translateY(${Math.sin((f - d) / 14) * 10}px) rotate(${Math.sin((f - d) / 22) * 3}deg)`, ...style }}>
      {children}
    </div>
  );
};

const Flag: React.FC = () => (
  <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 18, background: "linear-gradient(90deg,#009246 0 33.33%,#fff 33.33% 66.66%,#CE2B37 66.66%)" }} />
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
      <Img src={staticFile("shapes/pentagon-mint.png")} style={{ position: "absolute", width: 460, right: -250, top: -140, rotate: `${18 + f * 0.05}deg` }} />
      <Img src={staticFile("shapes/pentagon-pink.png")} style={{ position: "absolute", width: 480, left: -300, top: 1500, rotate: `${-14 - f * 0.04}deg` }} />
      <Flag />
    </AbsoluteFill>
  );
};

const Scene: React.FC<{ len: number; children: React.ReactNode }> = ({ len, children }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, XF, len - XF, len], [0, 1, 1, 0], clamp);
  const s = interpolate(f, [0, XF, len - XF, len], [0.97, 1, 1, 1.03], clamp);
  return (
    <AbsoluteFill style={{ opacity: o, transform: `scale(${s})`, fontFamily: INTER_TIGHT, color: C.ink, letterSpacing: "-0.03em" }}>
      <div style={{ position: "absolute", left: 70, right: 70, top: 270, height: 970 }}>{children}</div>
    </AbsoluteFill>
  );
};

const Pill: React.FC<{ children: React.ReactNode; bg?: string; color?: string; size?: number }> = ({ children, bg = C.green, color = "#fff", size = 36 }) => (
  <div style={{ display: "inline-block", background: bg, color, fontWeight: 700, fontSize: size, padding: "12px 28px", borderRadius: 999 }}>{children}</div>
);
const H: React.FC<{ children: React.ReactNode; size?: number }> = ({ children, size = 100 }) => (
  <div style={{ fontSize: size, fontWeight: 700, lineHeight: 1.02, letterSpacing: "-0.05em" }}>{children}</div>
);
const G: React.FC<{ children: React.ReactNode; c?: string }> = ({ children, c = C.green }) => <span style={{ color: c }}>{children}</span>;
const Card: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ background: "#fff", borderRadius: 32, padding: "28px 36px", boxShadow: "0 16px 44px rgba(27,94,52,.13)", ...style }}>{children}</div>
);

// Hand-drawn red strike that draws across its child.
const Strike: React.FC<{ d: number; children: React.ReactNode }> = ({ d, children }) => {
  const f = useCurrentFrame();
  const p = interpolate(f - d, [0, 10], [0, 1], clamp);
  return (
    <span style={{ position: "relative", display: "inline-block" }}>
      {children}
      <svg style={{ position: "absolute", left: -8, top: "45%", width: "calc(100% + 16px)", height: 30, overflow: "visible" }} viewBox="0 0 100 10" preserveAspectRatio="none">
        <path d="M0 6 C30 2 60 9 100 3" stroke={C.red} strokeWidth={4} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} vectorEffect="non-scaling-stroke" />
      </svg>
    </span>
  );
};

const Check: React.FC<{ ok?: boolean; children: React.ReactNode; d: number; size?: number }> = ({ ok = true, children, d, size = 46 }) => (
  <Rise d={d} x={-40} y={0}>
    <div style={{ display: "flex", alignItems: "center", gap: 22, fontSize: size, fontWeight: 700, lineHeight: 1.1 }}>
      <div style={{ flex: "none", width: 70, height: 70, borderRadius: "50%", background: ok ? C.green : C.red, color: "#fff", fontSize: 40, display: "flex", alignItems: "center", justifyContent: "center" }}>{ok ? "✓" : "✕"}</div>
      <div>{children}</div>
    </div>
  </Rise>
);

// 1. Hook: the question in a DM bubble, a NO stamp, three paths.
const S1: React.FC = () => {
  const f = useCurrentFrame();
  const stamp = useIn(146, 9);
  return (
    <>
      <Icon d={2} style={{ right: -10, top: 380 }}><ItalyIcon w={280} /></Icon>
      <Rise>
        <div style={{ display: "inline-block", maxWidth: 900, background: "#fff", borderRadius: "48px 48px 48px 10px", padding: "38px 46px", boxShadow: "0 16px 44px rgba(27,94,52,.14)", fontSize: 70, fontWeight: 700, lineHeight: 1.12 }}>
          У меня 11&nbsp;классов. Возьмут в&nbsp;итальянский вуз?
          <div style={{ fontSize: 28, color: "#999", fontWeight: 500, marginTop: 12 }}>{f < 30 ? "печатает…" : "прочитано"}</div>
        </div>
      </Rise>
      <div style={{ marginTop: 70, transform: `scale(${interpolate(stamp, [0, 1], [2.2, 1])}) rotate(-6deg)`, opacity: stamp, transformOrigin: "left center", display: "inline-block" }}>
        <div style={{ fontFamily: SERIF, fontWeight: 800, fontSize: 230, color: C.red, lineHeight: 0.9, border: `12px solid ${C.red}`, borderRadius: 28, padding: "10px 40px 24px" }}>Нет.</div>
      </div>
      <Rise d={184} style={{ marginTop: 70 }}>
        <H size={84}>
          Но есть <G>3 пути</G>
        </H>
      </Rise>
      <div style={{ display: "flex", gap: 18, marginTop: 34 }}>
        {["Колледж", "Год в вузе", "Foundation"].map((t, i) => (
          <Rise key={t} d={190 + i * 5}>
            <Pill size={38}>{t}</Pill>
          </Rise>
        ))}
      </div>
    </>
  );
};

// 2. Stake: 12 years needed, 11 done, the 12th blinks.
const S2: React.FC = () => {
  const f = useCurrentFrame();
  const blink = 0.55 + 0.45 * Math.sin(f / 4);
  return (
    <>
      <Rise>
        <Pill bg={C.red}>Правило Италии</Pill>
      </Rise>
      <Rise d={3} style={{ marginTop: 30 }}>
        <H size={104}>
          Бакалавриат после <G>12 лет</G> учёбы
        </H>
      </Rise>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 16, marginTop: 80 }}>
        {Array.from({ length: 12 }).map((_, i) => {
          const on = interpolate(f, [12 + i * 3, 16 + i * 3], [0, 1], clamp);
          const last = i === 11;
          return (
            <div
              key={i}
              style={{
                height: 150,
                borderRadius: 24,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 58,
                fontWeight: 700,
                transform: `scale(${last ? 1 : 0.85 + 0.15 * on})`,
                background: last ? "transparent" : on > 0.5 ? C.green : "#EFE8DF",
                color: last ? C.red : "#fff",
                border: last ? `6px dashed ${C.red}` : "none",
                opacity: last ? (f > 50 ? blink : 0.3) : 1,
              }}
            >
              {last ? "?" : i + 1}
            </div>
          );
        })}
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 26, fontSize: 38, fontWeight: 700 }}>
        <span style={{ color: C.green }}>11 классов школы</span>
        <span style={{ color: C.red }}>12-й год?</span>
      </div>
      <Rise d={112} style={{ marginTop: 70 }}>
        <div style={{ fontFamily: CURSIVE, fontWeight: 700, fontSize: 84, color: C.red, rotate: "-2deg" }}>не хватает ровно года</div>
      </Rise>
    </>
  );
};

// 3. Path 1: college.
const S3: React.FC = () => (
  <>
    <Icon d={4} style={{ right: 0, top: -20 }}><DiplomaIcon w={260} /></Icon>
    <Rise>
      <div style={{ fontSize: 46, fontWeight: 700, color: C.green }}>Путь 1</div>
    </Rise>
    <Rise d={2}>
      <H size={130}>Колледж</H>
    </Rise>
    <div style={{ display: "flex", flexDirection: "column", gap: 30, marginTop: 70 }}>
      <Check d={66}>Только по профилю программы</Check>
      <Check d={100}>Диплом целиком</Check>
      <Check d={116} ok={false}>
        <Strike d={128}>Справка о незаконченной учёбе</Strike>
      </Check>
    </div>
  </>
);

// 4. Receipts: real replies from three universities.
const Q: React.FC<{ label: string; pre: string; hl: string; post: string; d: number; rot: number }> = ({ label, pre, hl, post, d, rot }) => {
  const f = useCurrentFrame();
  const mark = interpolate(f - d, [14, 30], [0, 100], clamp);
  return (
    <Rise d={d} y={80} style={{ rotate: `${rot}deg` }}>
      <div style={{ position: "relative", paddingTop: 30 }}>
        <div style={{ position: "absolute", left: 24, top: 0, zIndex: 2 }}>
          <Pill size={32}>{label}</Pill>
        </div>
        <Card style={{ padding: "44px 34px 26px", fontSize: 36, lineHeight: 1.3, fontWeight: 500, color: "#444", letterSpacing: "-0.01em" }}>
          <span style={{ fontFamily: SERIF, fontSize: 60, color: C.mint, lineHeight: 0, verticalAlign: "-0.35em", marginRight: 6 }}>“</span>
          {pre}
          <span style={{ backgroundImage: `linear-gradient(${C.mint}, ${C.mint})`, backgroundRepeat: "no-repeat", backgroundSize: `${mark}% 40%`, backgroundPosition: "0 88%", fontWeight: 700, color: C.ink }}>{hl}</span>
          {post}
        </Card>
      </div>
    </Rise>
  );
};
const S4: React.FC = () => (
  <>
    <Icon d={0} style={{ right: 0, top: -10 }}><EnvelopeIcon w={230} /></Icon>
    <Rise>
      <H size={88}>
        Мы написали
        <br />в <G>3 вуза</G>
      </H>
    </Rise>
    <div style={{ display: "flex", flexDirection: "column", gap: 18, marginTop: 40 }}>
      <Q label="Павия: только смежные программы" pre="your qualification is eligible for admission to " hl="related BAs only" post="" d={66} rot={-1} />
      <Q label="Сиена: программ для вас нет" pre="Unfortunately we " hl="do not offer any course in the field" post=" of your Vocational Diploma" d={146} rot={1} />
      <Q label="Cattolica: не на любые программы" pre="The qualification " hl="would not provide general access to any Bachelor's programme" post="" d={230} rot={-0.8} />
    </div>
  </>
);

// 5. Path 2: a year at university, credits meter to 60.
const S5: React.FC = () => {
  const f = useCurrentFrame();
  const v = interpolate(f, [100, 168], [0, 60], { ...clamp, easing: Easing.out(Easing.cubic) });
  const warn = interpolate(f, [176, 188], [0, 1], clamp);
  return (
    <>
      <Icon d={4} style={{ right: 0, top: 10 }}><BooksIcon w={300} /></Icon>
      <Rise>
        <div style={{ fontSize: 46, fontWeight: 700, color: C.green }}>Путь 2</div>
      </Rise>
      <Rise d={2}>
        <H size={118}>
          Год
          <br />в <G>вузе</G>
        </H>
      </Rise>
      <div style={{ marginTop: 50 }}>
        <Check d={76}>Сданы все экзамены 1&nbsp;курса</Check>
      </div>
      <Rise d={90} style={{ marginTop: 60 }}>
        <Card>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
            <div style={{ fontSize: 40, fontWeight: 700 }}>Зачётные единицы (ECTS)</div>
            <div style={{ fontFamily: SERIF, fontWeight: 800, fontSize: 110, color: v >= 59.5 ? C.green : C.ink, lineHeight: 1 }}>{Math.round(v)}</div>
          </div>
          <div style={{ position: "relative", height: 44, background: "#EFE8DF", borderRadius: 999, marginTop: 24, overflow: "hidden" }}>
            <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${(v / 60) * 100}%`, background: `linear-gradient(90deg, ${C.red}, ${C.green} 85%)`, borderRadius: 999 }} />
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 30, fontWeight: 700, color: "#999", marginTop: 12 }}>
            <span>0</span>
            <span>60 = полный год</span>
          </div>
        </Card>
      </Rise>
      <div style={{ opacity: warn, transform: `translateY(${(1 - warn) * 20}px)`, marginTop: 34 }}>
        <div style={{ fontSize: 44, fontWeight: 700, color: C.red, lineHeight: 1.15 }}>Меньше 60? В нашей практике это уже мешало зачислению</div>
      </div>
    </>
  );
};

// 6. Path 3: Foundation, recommended.
const S6: React.FC = () => (
  <>
    <Icon d={4} style={{ right: 0, top: 10 }}><UniIcon w={300} /></Icon>
    <Rise>
      <div style={{ fontSize: 46, fontWeight: 700, color: C.green }}>Путь 3</div>
    </Rise>
    <Rise d={2}>
      <H size={116}>Foundation</H>
    </Rise>
    <Rise d={6}>
      <H size={116}>
        в <G>Италии</G>
      </H>
    </Rise>
    <Rise d={14} style={{ marginTop: 16 }}>
      <div style={{ fontFamily: CURSIVE, fontWeight: 700, fontSize: 76, color: C.red, rotate: "-3deg", display: "inline-block" }}>его мы советуем ★</div>
    </Rise>
    <div style={{ display: "flex", flexDirection: "column", gap: 24, marginTop: 60 }}>
      {[
        ["12", "12-й год учёбы"],
        ["IT", "Итальянский язык"],
        ["ВНЖ", "по учёбе, потом продлевают"],
      ].map(([b, t], i) => (
        <Rise key={t} d={112 + i * 34} x={-40} y={0}>
          <Card style={{ display: "flex", alignItems: "center", gap: 28, padding: "22px 30px" }}>
            <div style={{ flex: "none", width: 120, height: 90, borderRadius: 22, background: C.green, color: "#fff", fontSize: 40, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center" }}>{b}</div>
            <div style={{ fontSize: 46, fontWeight: 700 }}>{t}</div>
          </Card>
        </Rise>
      ))}
    </div>
  </>
);

// 7. Quota vs general competition: two lanes, our student switches lanes.
const Lane: React.FC<{ title: string; sub: string; seats: number; taken: number; color: string; d: number }> = ({ title, sub, seats, taken, color, d }) => {
  const f = useCurrentFrame();
  return (
    <Rise d={d}>
      <Card style={{ padding: "26px 30px" }}>
        <div style={{ fontSize: 44, fontWeight: 700, color }}>{title}</div>
        <div style={{ fontSize: 30, fontWeight: 500, color: "#888", marginTop: 4 }}>{sub}</div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 20 }}>
          {Array.from({ length: seats }).map((_, i) => {
            const on = interpolate(f, [d + 8 + i * 1.2, d + 12 + i * 1.2], [0, 1], clamp);
            return <div key={i} style={{ width: 34, height: 34, borderRadius: "50%", background: i < taken ? color : "#EFE8DF", transform: `scale(${0.4 + 0.6 * on})` }} />;
          })}
        </div>
      </Card>
    </Rise>
  );
};
const S7: React.FC = () => {
  const f = useCurrentFrame();
  const move = interpolate(f, [80, 110], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  return (
    <>
      <Rise>
        <Pill bg={C.red}>В ряде вузов</Pill>
      </Rise>
      <Rise d={3} style={{ marginTop: 26 }}>
        <H size={90}>
          После Foundation
          <br />
          вы в <G>общем конкурсе</G>
        </H>
      </Rise>
      <div style={{ display: "flex", flexDirection: "column", gap: 26, marginTop: 56, position: "relative" }}>
        <Lane title="Квота для иностранцев с визой" sub="мест мало, отбор жёстче" seats={8} taken={8} color={C.red} d={20} />
        <Lane title="Общий конкурс" sub="нужно набрать порог теста" seats={22} taken={12} color={C.green} d={40} />
        <div
          style={{
            position: "absolute",
            left: interpolate(move, [0, 1], [760, 30 + 12 * 44]),
            top: interpolate(move, [0, 1], [118, 350]),
            width: 52,
            height: 52,
            borderRadius: "50%",
            background: "#FFD34D",
            border: `6px solid ${C.dg}`,
            opacity: interpolate(f, [60, 70], [0, 1], clamp),
            boxShadow: "0 8px 18px rgba(0,0,0,.2)",
          }}
        />
      </div>
      <Rise d={110} style={{ marginTop: 30 }}>
        <div style={{ fontFamily: CURSIVE, fontWeight: 700, fontSize: 60, color: C.red }}>не набрали порог? могут зачислить с OFA</div>
      </Rise>
    </>
  );
};

// 8. Proof: our students right now.
const Stat: React.FC<{ n: number; t: string; d: number }> = ({ n, t, d }) => {
  const f = useCurrentFrame();
  const v = Math.round(interpolate(f, [d, d + 24], [0, n], { ...clamp, easing: Easing.out(Easing.cubic) }));
  return (
    <Rise d={d} style={{ flex: 1 }}>
      <Card style={{ textAlign: "center", padding: "34px 18px", height: 380 }}>
        <div style={{ fontFamily: SERIF, fontWeight: 800, fontSize: 170, color: C.green, lineHeight: 1 }}>{v}</div>
        <div style={{ fontSize: 34, fontWeight: 600, marginTop: 18, lineHeight: 1.15 }}>{t}</div>
      </Card>
    </Rise>
  );
};
const S8: React.FC = () => (
  <>
    <Icon d={6} style={{ right: 10, top: -10 }}><TestIcon w={220} /></Icon>
    <Rise>
      <H size={104}>
        Уже сейчас
        <br />
        <G>у нас</G>
      </H>
    </Rise>
    <div style={{ display: "flex", gap: 20, marginTop: 70 }}>
      <Stat n={3} t="студента на Foundation" d={14} />
      <Stat n={1} t="сдал тест на бакалавриат" d={24} />
      <Stat n={8} t="готовятся к экзаменам" d={34} />
    </div>
    <Rise d={60} style={{ marginTop: 60 }}>
      <div style={{ fontSize: 46, fontWeight: 700, lineHeight: 1.2 }}>
        Поступят те, кто <G>раньше займётся подготовкой</G>
      </div>
    </Rise>
  </>
);

// 9. CTA.
const KW = "FOUNDATION";
const S9: React.FC = () => {
  const f = useCurrentFrame();
  const typed = Math.floor(interpolate(f, [24, 24 + KW.length * 2.5], [0, KW.length], clamp));
  const sent = f > 24 + KW.length * 2.5 + 6;
  const bub = useIn(24 + KW.length * 2.5 + 6, 11);
  return (
    <>
      <div style={{ display: "flex", gap: 16 }}>
        {[
          ["Колледж", false],
          ["Год в вузе", false],
          ["Foundation ★", true],
        ].map(([t, hi], i) => (
          <Rise key={String(t)} d={i * 4}>
            <Pill bg={hi ? C.green : "#fff"} color={hi ? "#fff" : C.dg} size={36}>
              {t}
            </Pill>
          </Rise>
        ))}
      </div>
      <Rise d={8} style={{ marginTop: 60 }}>
        <H size={104}>
          Какой путь
          <br />
          <G>ваш?</G>
        </H>
      </Rise>
      <Rise d={14} style={{ marginTop: 50 }}>
        <div style={{ fontSize: 52, fontWeight: 700 }}>Напишите нам в Direct</div>
      </Rise>
      <Rise d={18} style={{ marginTop: 30 }}>
        <Card style={{ background: "#1F1F1F", color: "#fff", padding: 28 }}>
          <div style={{ height: 140, display: "flex", justifyContent: "flex-end", alignItems: "flex-end" }}>
            {sent && (
              <div style={{ transform: `scale(${bub})`, transformOrigin: "right bottom", background: "#5B4CF0", borderRadius: 40, padding: "20px 38px", fontSize: 56, fontWeight: 700 }}>{KW}</div>
            )}
          </div>
          <div style={{ marginTop: 20, background: "#2E2E2E", borderRadius: 999, padding: "18px 30px", fontSize: 44, display: "flex", justifyContent: "space-between" }}>
            <span style={{ opacity: sent ? 0.4 : 1 }}>
              {sent ? "Сообщение…" : KW.slice(0, typed)}
              {!sent && <span style={{ opacity: f % 16 < 8 ? 1 : 0 }}>|</span>}
            </span>
            <span style={{ background: C.green, borderRadius: 999, padding: "6px 22px", fontSize: 36 }}>➤</span>
          </div>
        </Card>
      </Rise>
      <Rise d={70} style={{ marginTop: 36 }}>
        <div style={{ fontSize: 44, fontWeight: 700, color: C.dg }}>Разберём, какой из 3 путей подходит вам</div>
      </Rise>
    </>
  );
};

const SCENES = [S1, S2, S3, S4, S5, S6, S7, S8, S9];

// Subtitles: each line is split into sentences, each shown for its share of
// the line's duration (by character count).
const Subs: React.FC<{ text: string; len: number }> = ({ text, len }) => {
  const f = useCurrentFrame();
  const parts = text.match(/[^.?!]+[.?!]*»?/g)?.map((s) => s.trim()).filter(Boolean) ?? [text];
  const total = parts.reduce((a, s) => a + s.length, 0);
  let acc = 0;
  let cur = parts[0];
  for (const p of parts) {
    if (f >= (acc / total) * len) cur = p;
    acc += p.length;
  }
  return (
    <div style={{ position: "absolute", left: 70, right: 200, top: 1280, display: "flex" }}>
      <div style={{ background: "rgba(30,30,30,.88)", color: "#fff", fontFamily: INTER_TIGHT, fontWeight: 600, fontSize: 38, lineHeight: 1.22, padding: "14px 24px", borderRadius: 20, letterSpacing: "-0.02em" }}>{cur}</div>
    </div>
  );
};

export const Year12: React.FC<Y12Props> = ({ seg, subs, music }) => {
  const { durationInFrames } = useVideoConfig();
  const { out } = timeline(seg);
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
      {seg.map((s, i) => (
        <Sequence key={`v${i}`} from={fr(out[i])} durationInFrames={fr(s) + 4} layout="none">
          <Audio src={IMG(`vo/t${i + 1}.wav`)} />
          <Subs text={subs[i]} len={fr(s)} />
        </Sequence>
      ))}
      {out.slice(1).map((t, i) => (
        <Sequence key={`w${i}`} from={fr(t) - 8} layout="none">
          <Audio src={staticFile("sfx/gx/whoosh-cine.wav")} volume={0.1} />
        </Sequence>
      ))}
      <Sequence from={fr(out[0]) + 34} layout="none">
        <Audio src={staticFile("sfx/gx/impact-1.wav")} volume={0.3} />
      </Sequence>
      <Audio src={staticFile(`music/${music}.mp3`)} volume={(f) => interpolate(f, [0, 20, durationInFrames - 30, durationInFrames], [0, 0.1, 0.1, 0], clamp)} />
    </AbsoluteFill>
  );
};
