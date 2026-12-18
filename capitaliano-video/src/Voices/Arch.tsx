import {
  AbsoluteFill,
  Img,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  ACCENT,
  COLORS,
  INTER_TIGHT,
  TIGHT_TRACKING,
} from "../Capitaliano/brand";
import { EndCard } from "./Cards";
import { Sfx } from "./Paper";
import { Floating, Ticker } from "./Split";
import { Track, Wipe, WIPE_HALF_SEC } from "./Track";
import type { Prop, VoicesData } from "./types";

// A portrait take in an arched window, like an Italian doorway: a white mat
// and an offset green outline around it, a Milano postmark on its shoulder,
// the topic handwritten by its side and one tidy caption line on a plate
// across its foot. The frame never moves; only the pentagons drift.

const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

const ARCH = { left: 195, top: 530, width: 690, height: 920 };
const MAT = 14;
const archRadius = (w: number) => `${w / 2}px ${w / 2}px 36px 36px`;
// Under the arch, clear of her face and the frame.
const PLATE_TOP = ARCH.top + ARCH.height + 44;
const TICKER_TOP = 1525;
const FADE = 8;

type Word = { text: string; start: number; end: number };

// One row per line: as many words as fit, a break after punctuation, and
// never a short preposition or conjunction left hanging at a line's end.
const MAX_CHARS = 26;
const SHORT = new Set(
  "в во к ко с со о об от до на по за из у и а но я же не ни бы ли and of the".split(
    " ",
  ),
);
const bare = (w: string) => w.replace(/[.,!?:;—«»]/g, "").toLowerCase();
const width = (ws: Word[]) =>
  ws.reduce((n, w) => n + w.text.length, 0) + ws.length;

export const lines = (data: VoicesData) => {
  const out: Word[][] = [];
  let cur: Word[] = [];
  const flush = () => {
    if (cur.length) {
      out.push(cur);
    }
    cur = [];
  };
  for (const c of data.captions) {
    const w = {
      text: c.text.trim(),
      start: c.startMs / 1000,
      end: c.endMs / 1000,
    };
    const gap = cur.length ? w.start - cur[cur.length - 1].end : 0;
    if (cur.length && (width([...cur, w]) > MAX_CHARS || gap > 0.6)) {
      const carry: Word[] = [];
      while (
        cur.length > 1 &&
        SHORT.has(bare(cur[cur.length - 1].text)) &&
        !/[.,!?:;]$/.test(cur[cur.length - 1].text)
      ) {
        carry.unshift(cur.pop() as Word);
      }
      flush();
      cur = carry;
    }
    cur.push(w);
    if (/[.!?]$/.test(w.text) || (/[,:;]$/.test(w.text) && width(cur) > 14)) {
      flush();
    }
  }
  flush();
  return out;
};

export const Plate: React.FC<{ words: Word[]; top?: number; size?: number }> = ({
  words,
  top = PLATE_TOP,
  size = 48,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = words[0].start + frame / fps;
  return (
    <div
      style={{
        position: "absolute",
        top,
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "center",
        opacity: interpolate(frame, [0, 4], [0, 1], clamp),
      }}
    >
      <div
        style={{
          display: "flex",
          flexWrap: "nowrap",
          whiteSpace: "nowrap",
          columnGap: 4,
          padding: "14px 22px",
          borderRadius: 26,
          backgroundColor: COLORS.white,
          boxShadow:
            "0 4px 10px rgba(0, 0, 0, 0.08), 0 18px 40px rgba(27, 94, 52, 0.22)",
          fontFamily: INTER_TIGHT,
          letterSpacing: TIGHT_TRACKING,
          fontWeight: 700,
          fontSize: size,
          lineHeight: 1.2,
        }}
      >
        {words.map((w, i) => {
          const active = t >= w.start && t < w.end + 0.06;
          return (
            <span
              key={i}
              style={{
                padding: "0 9px",
                borderRadius: 12,
                color: active ? COLORS.white : COLORS.darkGreen,
                backgroundColor: active ? COLORS.green : "transparent",
              }}
            >
              {w.text}
            </span>
          );
        })}
      </div>
    </div>
  );
};

const Topic: React.FC<{ text: string; total: number }> = ({ text, total }) => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        position: "absolute",
        top: ARCH.top - 6,
        left: 40,
        fontFamily: ACCENT,
        fontWeight: 400,
        fontSize: 80,
        lineHeight: 1,
        whiteSpace: "nowrap",
        color: COLORS.red,
        rotate: "-7deg",
        textShadow: `0 0 18px ${COLORS.cream}, 0 0 6px ${COLORS.cream}`,
        opacity: interpolate(
          frame,
          [0, FADE, total - FADE, total],
          [0, 1, 1, 0],
          clamp,
        ),
      }}
    >
      {text}
    </div>
  );
};

// A round postmark on the arch's shoulder; its ring turns very slowly.
const Postmark: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const size = 190;
  return (
    <div
      style={{
        position: "absolute",
        left: ARCH.left + ARCH.width - 96,
        top: ARCH.top - 40,
        width: size,
        height: size,
        borderRadius: "50%",
        backgroundColor: "rgba(255, 252, 249, 0.94)",
        boxShadow: "0 10px 28px rgba(27, 94, 52, 0.18)",
        rotate: "8deg",
      }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 190 190"
        style={{
          position: "absolute",
          inset: 0,
          rotate: `${(frame / fps) * 6}deg`,
        }}
      >
        <defs>
          <path
            id="ring"
            d="M95,95 m-70,0 a70,70 0 1,1 140,0 a70,70 0 1,1 -140,0"
          />
        </defs>
        <circle
          cx="95"
          cy="95"
          r="88"
          fill="none"
          stroke={COLORS.red}
          strokeWidth="3"
        />
        <circle
          cx="95"
          cy="95"
          r="52"
          fill="none"
          stroke={COLORS.red}
          strokeWidth="2"
          strokeDasharray="4 6"
        />
        <text
          fill={COLORS.red}
          fontFamily={INTER_TIGHT}
          fontWeight={700}
          fontSize="17"
          letterSpacing="3.2"
        >
          <textPath href="#ring">
            MILANO • BOCCONI • CAPITALIANO •
          </textPath>
        </text>
      </svg>
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 46,
        }}
      >
        🇮🇹
      </div>
    </div>
  );
};

export const Arch: React.FC<{ data: VoicesData; mediaBase: string }> = ({
  data,
  mediaBase,
}) => {
  const { fps } = useVideoConfig();
  const sec = (s: number) => Math.round(s * fps);
  const props: Prop[] = data.props ?? [];
  const student = data.students[data.order[0]];
  const found = data.items.find((it) => it.kind === "end");
  const end = found && found.kind !== "clip" ? found : undefined;
  const clipEnd = end ? end.start : data.durationSec;
  const extra = data.extra ?? {};
  const captionLines = lines(data);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.cream,
        backgroundImage: `radial-gradient(${COLORS.dot} 2.5px, transparent 2.5px)`,
        backgroundSize: "36px 36px",
        backgroundPosition: "18px 18px",
      }}
    >
      <Floating
        src="shapes/pentagon-mint.png"
        x={-170}
        y={ARCH.top + 300}
        size={420}
        rotate={14}
        phase={0}
      />
      <Floating
        src="shapes/pentagon-pink.png"
        x={760}
        y={ARCH.top + 560}
        size={400}
        rotate={-10}
        phase={2.3}
      />

      {/* Offset outline, then the white mat with the take inside */}
      <div
        style={{
          position: "absolute",
          left: ARCH.left - MAT + 22,
          top: ARCH.top - MAT + 22,
          width: ARCH.width + 2 * MAT,
          height: ARCH.height + 2 * MAT,
          borderRadius: archRadius(ARCH.width + 2 * MAT),
          border: `3px solid ${COLORS.green}`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: ARCH.left - MAT,
          top: ARCH.top - MAT,
          width: ARCH.width + 2 * MAT,
          height: ARCH.height + 2 * MAT,
          padding: MAT,
          borderRadius: archRadius(ARCH.width + 2 * MAT),
          backgroundColor: COLORS.white,
          boxShadow:
            "0 4px 8px rgba(0, 0, 0, 0.06), 0 30px 60px rgba(27, 94, 52, 0.2)",
        }}
      >
        <div
          style={{
            position: "relative",
            width: ARCH.width,
            height: ARCH.height,
            borderRadius: archRadius(ARCH.width),
            overflow: "hidden",
          }}
        >
          <AbsoluteFill>
            <Track
              segments={data.segments}
              students={data.students}
              mediaBase={mediaBase}
              soft
            />
          </AbsoluteFill>
        </div>
      </div>
      <Postmark />

      <Img
        src={staticFile("logo.png")}
        style={{ position: "absolute", top: 262, left: 70, height: 62 }}
      />
      {extra.rubric ? (
        <div
          style={{
            position: "absolute",
            top: 266,
            right: 70,
            padding: "8px 22px",
            borderRadius: 999,
            border: `3px solid ${COLORS.green}`,
            color: COLORS.green,
            fontFamily: INTER_TIGHT,
            fontWeight: 700,
            fontSize: 30,
          }}
        >
          {extra.rubric}
        </div>
      ) : null}
      {extra.headline ? (
        <div
          style={{
            position: "absolute",
            top: 340,
            left: 70,
            right: 70,
            fontFamily: INTER_TIGHT,
            letterSpacing: TIGHT_TRACKING,
            fontWeight: 700,
            fontSize: 48,
            lineHeight: 1.1,
            color: COLORS.darkGreen,
          }}
        >
          {extra.headline}
        </div>
      ) : null}
      {extra.program ? (
        <div
          style={{
            position: "absolute",
            top: 400,
            left: 70,
            right: 70,
            fontFamily: INTER_TIGHT,
            letterSpacing: TIGHT_TRACKING,
            fontWeight: 700,
            fontSize: 26,
            lineHeight: 1.2,
            whiteSpace: "nowrap",
            color: COLORS.green,
          }}
        >
          {extra.program}
        </div>
      ) : null}
      {extra.facts ? (
        <div
          style={{
            position: "absolute",
            top: extra.program ? 446 : 412,
            left: 70,
            display: "flex",
            gap: 12,
          }}
        >
          {extra.facts.map((f) => (
            <div
              key={f}
              style={{
                padding: "6px 16px",
                borderRadius: 999,
                backgroundColor: COLORS.white,
                border: "2px solid rgba(47, 141, 79, 0.35)",
                color: COLORS.darkGreen,
                fontFamily: INTER_TIGHT,
                fontWeight: 700,
                fontSize: 25,
                whiteSpace: "nowrap",
              }}
            >
              {f}
            </div>
          ))}
        </div>
      ) : null}

      {props.map((p, i) => {
        const until = Math.min(props[i + 1]?.at ?? clipEnd, clipEnd);
        const from = i === 0 ? 0 : sec(p.at);
        const total = Math.max(1, sec(until) - from);
        return (
          <Sequence
            key={`topic-${i}`}
            from={from}
            durationInFrames={total}
            layout="none"
          >
            <Topic text={p.label} total={total} />
          </Sequence>
        );
      })}

      {captionLines.map((words, i) => {
        const next = captionLines[i + 1];
        const from = sec(words[0].start);
        const to = Math.min(
          next ? sec(next[0].start) : sec(words[words.length - 1].end + 0.4),
          sec(clipEnd),
        );
        return (
          <Sequence
            key={`line-${i}`}
            from={from}
            durationInFrames={Math.max(1, to - from)}
            layout="none"
          >
            <Plate words={words} />
          </Sequence>
        );
      })}

      {extra.ticker ? (
        <Sequence durationInFrames={sec(clipEnd)} layout="none">
          <Ticker text={extra.ticker} top={TICKER_TOP} />
        </Sequence>
      ) : null}

      {end ? (
        <>
          <Sequence from={sec(end.start)} layout="none">
            <EndCard
              text={end.text}
              photo={end.photo ? `${mediaBase}/${end.photo}` : undefined}
              caption={student.name}
            />
          </Sequence>
          <Sequence
            from={sec(end.start - WIPE_HALF_SEC)}
            durationInFrames={sec(2 * WIPE_HALF_SEC)}
            layout="none"
          >
            <Wipe />
          </Sequence>
          <Sfx at={end.start + 0.6} src="sfx/gx/ding-1.wav" volume={0.15} />
        </>
      ) : null}
    </AbsoluteFill>
  );
};
