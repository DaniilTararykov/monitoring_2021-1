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

// "Numbers and words": the take runs as a close portrait, and on each beat of
// the story it cuts to the full original frame, with one accent over the wall
// above the speaker's head: a big serif number with its unit, or a word in a
// hand-drawn green oval. Prop labels: "BIG" or "BIG|unit".

const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;
const ease = Easing.bezier(0.16, 1, 0.3, 1);

const TOP = 300;
const HEIGHT = 330;
const FADE = 10;
const MAX_HOLD = 4.5;
// The original frame is landscape (3:2): the wide shot shows all of it as a
// band across the page, with the accent above it and the captions below.
const WIDE = { top: 620, height: 720 };
// The portrait: the same frame pushed in to fill the 9:16 page, the face
// moved to the page's upper middle.
const CLOSE_SCALE = 2.75;
const CLOSE_FACE = { x: 540, y: 1060 };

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

const Beat: React.FC<{ prop: Prop; total: number }> = ({ prop, total }) => {
  const frame = useCurrentFrame();
  const [big, unit] = prop.label.split("|");
  const num = prop.kind === "num";
  const opacity = interpolate(
    frame,
    [0, FADE, total - FADE, total],
    [0, 1, 1, 0],
    clamp,
  );
  const rise = interpolate(frame, [0, 14], [24, 0], { ...clamp, easing: ease });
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
        gap: 28,
        opacity,
        translate: `0px ${rise}px`,
      }}
    >
      <div
        style={{
          position: "relative",
          fontFamily: SERIF,
          fontWeight: 800,
          fontSize: num ? 230 : big.length > 9 ? 104 : 128,
          lineHeight: 1,
          color: num ? COLORS.green : COLORS.darkGreen,
          whiteSpace: "nowrap",
          padding: num ? 0 : "8px 30px 16px",
        }}
      >
        {big}
        {num ? null : <Oval />}
      </div>
      {unit ? (
        <div
          style={{
            fontFamily: INTER_TIGHT,
            letterSpacing: TIGHT_TRACKING,
            fontWeight: 700,
            fontSize: 64,
            lineHeight: 1,
            color: COLORS.darkGreen,
            whiteSpace: "nowrap",
          }}
        >
          {unit}
        </div>
      ) : null}
    </div>
  );
};

export const Stats: React.FC<{ data: VoicesData; mediaBase: string }> = ({
  data,
  mediaBase,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const sec = (s: number) => Math.round(s * fps);
  const props = data.props ?? [];
  const student = data.students[data.order[0]];
  const found = data.items.find((it) => it.kind === "end");
  const end = found && found.kind !== "clip" ? found : undefined;
  const hidden = end ? [[end.start, end.end] as [number, number]] : [];
  const beatEnd = (i: number) =>
    Math.min(
      props[i].at + MAX_HOLD,
      props[i + 1]?.at ?? Infinity,
      props[i].until,
    );
  // Wide while a beat is up, close portrait otherwise.
  const wide = props.some((p, i) => t >= p.at && t < beatEnd(i));
  // The face inside the band (source px scaled to the band's width).
  const k = WIDE.height / 1080;
  const [fx, fy] = [student.face[0] * k, student.face[1] * k];

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.cream,
        backgroundImage: `radial-gradient(${COLORS.dot} 2.5px, transparent 2.5px)`,
        backgroundSize: "36px 36px",
        backgroundPosition: "18px 18px",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 0,
          top: WIDE.top,
          width: 1080,
          height: WIDE.height,
          transformOrigin: `${fx}px ${fy}px`,
          scale: wide ? 1 : CLOSE_SCALE,
          translate: wide
            ? "0px 0px"
            : `${CLOSE_FACE.x - fx}px ${CLOSE_FACE.y - (WIDE.top + fy)}px`,
          boxShadow: wide ? "0 24px 60px rgba(27, 94, 52, 0.18)" : "none",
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
      <Header fadeIn />

      {props.map((p, i) => {
        const total = Math.max(1, sec(beatEnd(i)) - sec(p.at));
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
