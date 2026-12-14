import { Fragment } from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  Sequence,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  COLORS,
  INTER_TIGHT,
  SERIF,
  TIGHT_TRACKING,
} from "../Capitaliano/brand";
import { EndCard } from "./Cards";
import { Header } from "./Overlays";
import { Sfx } from "./Paper";
import { Track, Wipe, WIPE_HALF_SEC } from "./Track";
import type { Prop, VoicesData } from "./types";
import { VoiceCaptions } from "./VoiceCaptions";

// "Numbers and words": the take plays full frame, and each beat of the story
// lands over the wall above the speaker's head as a big serif number or word
// with a two-line note beside it, as in the brand's carousels. A word gets a
// hand-drawn green oval; *text* in a note gets a red wavy underline.
// Prop labels: "BIG|line one|line two".

const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;
const ease = Easing.bezier(0.16, 1, 0.3, 1);

const TOP = 330;
const HEIGHT = 260;
const FADE = 10;
const MAX_HOLD = 6;

// A hand-drawn oval around a word, drawn on as the beat lands.
const Oval: React.FC = () => {
  const frame = useCurrentFrame();
  const draw = interpolate(frame, [6, 22], [0, 1], { ...clamp, easing: ease });
  return (
    <svg
      viewBox="0 0 200 100"
      preserveAspectRatio="none"
      style={{
        position: "absolute",
        left: "-9%",
        top: "-14%",
        width: "118%",
        height: "128%",
        overflow: "visible",
      }}
    >
      <path
        d="M30 18 C 80 2, 175 6, 192 40 C 205 72, 150 96, 95 95 C 35 94, 2 78, 6 50 C 9 28, 40 14, 70 10"
        fill="none"
        stroke={COLORS.green}
        strokeWidth={3.2}
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1 - draw}
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
};

// A note line; *word* in it gets a red wavy underline.
const Note: React.FC<{ text: string; strong?: boolean }> = ({
  text,
  strong,
}) => {
  const frame = useCurrentFrame();
  const parts = text.split(/(\*[^*]+\*)/);
  const draw = interpolate(frame, [10, 26], [0, 1], clamp);
  return (
    <div
      style={{
        fontFamily: INTER_TIGHT,
        letterSpacing: TIGHT_TRACKING,
        fontWeight: strong ? 700 : 500,
        fontSize: strong ? 52 : 42,
        lineHeight: 1.12,
        color: strong ? COLORS.darkGreen : COLORS.darkGray,
        whiteSpace: "nowrap",
      }}
    >
      {parts.map((p, i) =>
        p.startsWith("*") ? (
          <span key={i} style={{ position: "relative", color: COLORS.red }}>
            {p.slice(1, -1)}
            <svg
              viewBox="0 0 120 10"
              preserveAspectRatio="none"
              style={{
                position: "absolute",
                left: 0,
                bottom: -10,
                width: "100%",
                height: 12,
                overflow: "visible",
              }}
            >
              <path
                d="M2 5 Q 9 0, 16 5 T 30 5 T 44 5 T 58 5 T 72 5 T 86 5 T 100 5 T 118 5"
                fill="none"
                stroke={COLORS.red}
                strokeWidth={2.6}
                strokeLinecap="round"
                pathLength={1}
                strokeDasharray={1}
                strokeDashoffset={1 - draw}
                vectorEffect="non-scaling-stroke"
              />
            </svg>
          </span>
        ) : (
          <Fragment key={i}>{p}</Fragment>
        ),
      )}
    </div>
  );
};

const Beat: React.FC<{ prop: Prop; total: number }> = ({ prop, total }) => {
  const frame = useCurrentFrame();
  const [big, line1, line2] = prop.label.split("|");
  const num = prop.kind === "num";
  const opacity = interpolate(
    frame,
    [0, FADE, total - FADE, total],
    [0, 1, 1, 0],
    clamp,
  );
  const rise = interpolate(frame, [0, 14], [24, 0], { ...clamp, easing: ease });
  const bigSize = num ? 220 : big.length > 9 ? 92 : 116;
  return (
    <div
      style={{
        position: "absolute",
        top: TOP,
        left: 70,
        right: 70,
        height: HEIGHT,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: num ? 30 : 0,
        flexDirection: num ? "row" : "column",
        opacity,
        translate: `0px ${rise}px`,
      }}
    >
      <div
        style={{
          position: "relative",
          fontFamily: SERIF,
          fontWeight: 800,
          fontSize: bigSize,
          lineHeight: 1,
          color: num ? COLORS.green : COLORS.darkGreen,
          whiteSpace: "nowrap",
          padding: num ? 0 : "6px 26px 14px",
        }}
      >
        {big}
        {num ? null : <Oval />}
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: num ? "flex-start" : "center",
          gap: 4,
          marginTop: num ? 0 : 14,
        }}
      >
        <Note text={line1} strong={num} />
        {line2 ? <Note text={line2} /> : null}
      </div>
    </div>
  );
};

export const Stats: React.FC<{ data: VoicesData; mediaBase: string }> = ({
  data,
  mediaBase,
}) => {
  const { fps } = useVideoConfig();
  const sec = (s: number) => Math.round(s * fps);
  const props = data.props ?? [];
  const student = data.students[data.order[0]];
  const found = data.items.find((it) => it.kind === "end");
  const end = found && found.kind !== "clip" ? found : undefined;
  const hidden = end ? [[end.start, end.end] as [number, number]] : [];

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.cream }}>
      <AbsoluteFill>
        <Track
          segments={data.segments}
          students={data.students}
          mediaBase={mediaBase}
          soft
        />
      </AbsoluteFill>
      <Header fadeIn />

      {props.map((p, i) => {
        const until = Math.min(
          p.at + MAX_HOLD,
          props[i + 1]?.at ?? Infinity,
          p.until,
        );
        const total = Math.max(1, sec(until) - sec(p.at));
        return (
          <Sequence
            key={`beat-${i}`}
            from={sec(p.at)}
            durationInFrames={total}
            layout="none"
          >
            <Beat prop={p} total={total} />
          </Sequence>
        );
      })}

      <VoiceCaptions captions={data.captions} hidden={hidden} top={1365} />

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
