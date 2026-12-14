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
  COLORS,
  CURSIVE,
  INTER_TIGHT,
  TIGHT_TRACKING,
} from "../Capitaliano/brand";
import { EndCard } from "./Cards";
import { Sfx } from "./Paper";
import { Track, Wipe, WIPE_HALF_SEC } from "./Track";
import type { Prop, VoicesData } from "./types";

// Split screen for a landscape take: the take as a band on top, and below it
// the sentence being said, set large like a magazine pull quote, the words
// filling in as they are spoken. A handwritten topic sits above the text.
// It is the only text on the page, so nothing repeats.

const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

// The take in a framed card: 3:2 window, white mat, offset green outline.
const CARD = { left: 70, top: 470, width: 940, pad: 14 };
const VIDEO_H = Math.round(((CARD.width - 2 * CARD.pad) * 2) / 3);
const FACTS_TOP = CARD.top + VIDEO_H + 2 * CARD.pad + 26;
const TEXT_TOP = FACTS_TOP + 160;
const MAX_CHARS = 70;
const FADE = 8;

type Word = { text: string; start: number; end: number };

// Sentences, split at commas once they run long.
const chunks = (data: VoicesData) => {
  const out: Word[][] = [];
  let cur: Word[] = [];
  const len = (ws: Word[]) => ws.reduce((n, w) => n + w.text.length + 1, 0);
  for (const c of data.captions) {
    const w = {
      text: c.text.trim(),
      start: c.startMs / 1000,
      end: c.endMs / 1000,
    };
    cur.push(w);
    if (/[.!?]$/.test(w.text) || (/[,:;]$/.test(w.text) && len(cur) > 40)) {
      out.push(cur);
      cur = [];
    } else if (len(cur) > MAX_CHARS) {
      out.push(cur);
      cur = [];
    }
  }
  if (cur.length) {
    out.push(cur);
  }
  return out;
};

const Quote: React.FC<{ words: Word[]; total: number }> = ({
  words,
  total,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = words[0].start + frame / fps;
  const opacity = interpolate(
    frame,
    [0, FADE, total - FADE, total],
    [0, 1, 1, 0],
    clamp,
  );
  return (
    <div
      style={{
        position: "absolute",
        top: TEXT_TOP,
        left: 80,
        right: 80,
        fontFamily: INTER_TIGHT,
        letterSpacing: TIGHT_TRACKING,
        fontWeight: 700,
        fontSize: 54,
        lineHeight: 1.18,
        textWrap: "pretty",
        opacity,
      }}
    >
      {words.map((w, i) => (
        <span
          key={i}
          style={{
            color: t >= w.start ? COLORS.darkGreen : "rgba(27, 94, 52, 0.28)",
          }}
        >
          {w.text}{" "}
        </span>
      ))}
    </div>
  );
};

const Topic: React.FC<{ text: string; total: number }> = ({ text, total }) => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        position: "absolute",
        top: TEXT_TOP - 78,
        left: 80,
        fontFamily: CURSIVE,
        fontWeight: 700,
        fontSize: 56,
        color: COLORS.red,
        rotate: "-2deg",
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

// The closing call to action, sliding up over the bottom of the take.
const Banner: React.FC<{ text: string }> = ({ text }) => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        padding: "22px 30px",
        backgroundColor: COLORS.green,
        color: COLORS.white,
        fontFamily: INTER_TIGHT,
        letterSpacing: TIGHT_TRACKING,
        fontWeight: 700,
        fontSize: 36,
        lineHeight: 1.15,
        textAlign: "center",
        textWrap: "balance",
        translate: `0px ${interpolate(frame, [0, 12], [100, 0], clamp)}%`,
      }}
    >
      💡 {text}
    </div>
  );
};

export const Split: React.FC<{ data: VoicesData; mediaBase: string }> = ({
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
  const quotes = chunks(data);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.cream,
        backgroundImage: `radial-gradient(${COLORS.dot} 2.5px, transparent 2.5px)`,
        backgroundSize: "36px 36px",
        backgroundPosition: "18px 18px",
      }}
    >
      {/* Pastel shapes peeking from behind the card, as on the carousels */}
      <div
        style={{
          position: "absolute",
          left: 720,
          top: 190,
          width: 440,
          height: 380,
          borderRadius: "42% 58% 63% 37% / 41% 44% 56% 59%",
          backgroundColor: "rgba(232, 164, 168, 0.45)",
          rotate: "-12deg",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: -130,
          top: CARD.top + VIDEO_H - 120,
          width: 420,
          height: 360,
          borderRadius: "58% 42% 37% 63% / 54% 59% 41% 46%",
          backgroundColor: "rgba(168, 213, 176, 0.55)",
          rotate: "18deg",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: CARD.left + 22,
          top: CARD.top + 22,
          width: CARD.width,
          height: VIDEO_H + 2 * CARD.pad,
          borderRadius: 40,
          border: `3px solid ${COLORS.green}`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: CARD.left,
          top: CARD.top,
          width: CARD.width,
          padding: CARD.pad,
          borderRadius: 40,
          backgroundColor: COLORS.white,
          boxShadow:
            "0 4px 8px rgba(0, 0, 0, 0.06), 0 30px 60px rgba(27, 94, 52, 0.2)",
        }}
      >
        <div
          style={{
            position: "relative",
            height: VIDEO_H,
            borderRadius: 28,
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
          <div
            style={{
              position: "absolute",
              left: 22,
              bottom: 22,
              padding: "8px 20px",
              borderRadius: 999,
              backgroundColor: "rgba(255, 252, 249, 0.92)",
              color: COLORS.darkGreen,
              fontFamily: INTER_TIGHT,
              fontWeight: 700,
              fontSize: 28,
            }}
          >
            {student.name} · {student.level.toLowerCase()}
          </div>
          {extra.banner ? (
            <Sequence
              from={sec(clipEnd - (extra.bannerLast ?? 15))}
              layout="none"
            >
              <Banner text={extra.banner} />
            </Sequence>
          ) : null}
        </div>
      </div>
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
            top: 352,
            left: 70,
            right: 70,
            fontFamily: INTER_TIGHT,
            letterSpacing: TIGHT_TRACKING,
            fontWeight: 700,
            fontSize: 46,
            lineHeight: 1.1,
            color: COLORS.darkGreen,
            textWrap: "balance",
          }}
        >
          {extra.headline}
        </div>
      ) : null}
      {extra.facts ? (
        <div
          style={{
            position: "absolute",
            top: FACTS_TOP,
            left: 70,
            right: 70,
            display: "flex",
            flexWrap: "nowrap",
            justifyContent: "space-between",
            gap: 8,
          }}
        >
          {extra.facts.map((f) => (
            <div
              key={f}
              style={{
                padding: "8px 16px",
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

      {quotes.map((words, i) => {
        const from = sec(words[0].start);
        const next = quotes[i + 1];
        const to = Math.min(
          next ? sec(next[0].start) : sec(words[words.length - 1].end + 0.5),
          sec(clipEnd),
        );
        return (
          <Sequence
            key={`quote-${i}`}
            from={from}
            durationInFrames={Math.max(1, to - from)}
            layout="none"
          >
            <Quote words={words} total={Math.max(1, to - from)} />
          </Sequence>
        );
      })}

      {end ? (
        <>
          <Sequence from={sec(end.start)} layout="none">
            <EndCard
              text={end.text}
              photo={end.photo ? `${mediaBase}/${end.photo}` : undefined}
              caption={[
                student.name,
                student.uni || student.level.toLowerCase(),
              ]
                .filter(Boolean)
                .join(" · ")}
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
