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

// A student review laid out as a magazine page on the brand's dotted cream:
// a headline that changes with the story, a thin line filling as the take
// plays, the student in a rounded window (one unbroken take), and plain
// captions under it. Headline props are "kicker|text".

const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

const WINDOW = { top: 640, width: 880, height: 740 };
const SCALE = WINDOW.width / 1080;
const FADE = 10;

const Headline: React.FC<{ prop: Prop; total: number; first: boolean }> = ({
  prop,
  total,
  first,
}) => {
  const frame = useCurrentFrame();
  const [kicker, text] = prop.label.split("|");
  const opacity = interpolate(
    frame,
    [0, first ? 1 : FADE, total - FADE, total],
    [first ? 1 : 0, 1, 1, 0],
    clamp,
  );
  return (
    <div
      style={{
        position: "absolute",
        top: 350,
        left: 90,
        right: 90,
        height: 230,
        display: "flex",
        flexDirection: "column",
        justifyContent: "flex-end",
        alignItems: "center",
        gap: 18,
        textAlign: "center",
        opacity,
      }}
    >
      <div
        style={{
          fontFamily: CURSIVE,
          fontWeight: 700,
          fontSize: 50,
          lineHeight: 1,
          color: COLORS.red,
          rotate: "-2deg",
        }}
      >
        {kicker}
      </div>
      <div
        style={{
          fontFamily: INTER_TIGHT,
          letterSpacing: TIGHT_TRACKING,
          fontWeight: 800,
          fontSize: text.length > 24 ? 64 : 76,
          lineHeight: 1.04,
          color: COLORS.darkGreen,
          textWrap: "balance",
        }}
      >
        {text}
      </div>
    </div>
  );
};

const Progress: React.FC<{ end: number }> = ({ end }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div
      style={{
        position: "absolute",
        top: 604,
        left: 100,
        right: 100,
        height: 6,
        borderRadius: 3,
        backgroundColor: "rgba(47, 141, 79, 0.15)",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          width: `${interpolate(frame, [0, end * fps], [0, 100], clamp)}%`,
          height: "100%",
          backgroundColor: COLORS.green,
        }}
      />
    </div>
  );
};

type Word = { text: string; start: number; end: number };

// Plain captions under the window, one row each: a line holds as many
// words as fit, breaks after punctuation, and never ends on a short
// preposition or conjunction ("ко", "до", "и"): that word moves down to
// the word it belongs to. The spoken word sits on a green pill.
const MAX_CHARS = 26;
const SHORT = new Set(
  "в во к ко с со о об от до на по за из у и а но я же не ни бы ли and of the".split(
    " ",
  ),
);
const bare = (w: string) => w.replace(/[.,!?:;—«»]/g, "").toLowerCase();
const width = (ws: Word[]) =>
  ws.reduce((n, w) => n + w.text.length, 0) + ws.length;

const lines = (data: VoicesData) => {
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
      // Carry hanging short words over to the next line.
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

const Line: React.FC<{ words: Word[] }> = ({ words }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = words[0].start + frame / fps;
  return (
    <div
      style={{
        position: "absolute",
        top: WINDOW.top + WINDOW.height + 34,
        left: 80,
        right: 80,
        display: "flex",
        flexWrap: "nowrap",
        whiteSpace: "nowrap",
        justifyContent: "center",
        columnGap: 6,
        fontFamily: INTER_TIGHT,
        letterSpacing: TIGHT_TRACKING,
        fontWeight: 700,
        fontSize: 50,
        lineHeight: 1.2,
        opacity: interpolate(frame, [0, 4], [0, 1], clamp),
      }}
    >
      {words.map((w, i) => {
        const active = t >= w.start && t < w.end + 0.06;
        return (
          <span
            key={i}
            style={{
              padding: "0 10px",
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
  );
};

export const Magazine: React.FC<{ data: VoicesData; mediaBase: string }> = ({
  data,
  mediaBase,
}) => {
  const { fps } = useVideoConfig();
  const sec = (s: number) => Math.round(s * fps);
  const props = data.props ?? [];
  const student = data.students[data.order[0]];
  const clipEnd = Math.max(
    ...data.items.filter((it) => it.kind === "clip").map((it) => it.end),
  );
  const found = data.items.find((it) => it.kind === "end");
  const end = found && found.kind !== "clip" ? found : undefined;
  // The window shows the speaker from the shoulders up.
  const cropTop = Math.min(
    1920 - WINDOW.height / SCALE,
    Math.max(0, student.face[1] - 0.34 * (WINDOW.height / SCALE)),
  );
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
      <Img
        src={staticFile("logo.png")}
        style={{
          position: "absolute",
          top: 262,
          left: "50%",
          height: 62,
          translate: "-50% 0px",
        }}
      />

      {props.map((p, i) => {
        const until = Math.min(props[i + 1]?.at ?? clipEnd, clipEnd);
        const from = sec(p.at);
        return (
          <Sequence
            key={`head-${i}`}
            from={i === 0 ? 0 : from}
            durationInFrames={Math.max(1, sec(until) - (i === 0 ? 0 : from))}
            layout="none"
          >
            <Headline
              prop={p}
              total={sec(until) - (i === 0 ? 0 : from)}
              first={i === 0}
            />
          </Sequence>
        );
      })}
      <Sequence durationInFrames={sec(clipEnd)} layout="none">
        <Progress end={clipEnd} />
      </Sequence>

      {/* The take in a rounded window */}
      <div
        style={{
          position: "absolute",
          top: WINDOW.top,
          left: (1080 - WINDOW.width) / 2,
          width: WINDOW.width,
          height: WINDOW.height,
          borderRadius: 40,
          overflow: "hidden",
          backgroundColor: COLORS.cream,
          boxShadow:
            "0 4px 6px rgba(0, 0, 0, 0.08), 0 28px 60px rgba(27, 94, 52, 0.22)",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 0,
            top: -cropTop * SCALE,
            width: 1080,
            height: 1920,
            transformOrigin: "0 0",
            scale: SCALE,
          }}
        >
          <Track
            segments={data.segments}
            students={data.students}
            mediaBase={mediaBase}
            soft
          />
        </div>
        <div
          style={{
            position: "absolute",
            left: 24,
            bottom: 24,
            padding: "8px 20px",
            borderRadius: 999,
            backgroundColor: "rgba(255, 252, 249, 0.92)",
            color: COLORS.darkGreen,
            fontFamily: INTER_TIGHT,
            fontWeight: 700,
            fontSize: 30,
          }}
        >
          {student.city} · Италия
        </div>
      </div>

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
            <Line words={words} />
          </Sequence>
        );
      })}

      {end ? (
        <>
          <Sequence from={sec(end.start)} layout="none">
            <EndCard
              text={end.text}
              photo={end.photo ? `${mediaBase}/${end.photo}` : undefined}
              caption={`${student.name} · ${student.uni}`}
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
