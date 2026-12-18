import {
  AbsoluteFill,
  interpolate,
  Sequence,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { COLORS, INTER_TIGHT, TIGHT_TRACKING } from "../Capitaliano/brand";
import { lines, Plate } from "./Arch";
import { Track } from "./Track";
import type { Prop, VoicesData } from "./types";

// A video slide for a carousel, in the look of its still slides: the pill, a
// green kicker, a headline, her take in a white frame and one caption line
// under it. With "chip" props the frame narrows to her face and a side
// column fills in card by card as she talks (a timeline, a checklist).
// 1080 square, or 1350 for Instagram's 4:5.

const TOP = 290;
const MAT = 10;
const SCALE = 960 / 1080;
const FACE_X = 540;
const SIDE_W = 360;
const GAP = 24;

const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

const Blob: React.FC<{
  color: string;
  x: number;
  y: number;
  w: number;
  h: number;
  r: number;
}> = ({ color, x, y, w, h, r }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width: w,
      height: h,
      borderRadius: 120,
      backgroundColor: color,
      rotate: `${r}deg`,
    }}
  />
);

// One card of the side column: a big line (a date, a number) and a small one.
// "!" before the big line paints it red.
const Chip: React.FC<{ label: string; at: number }> = ({ label, at }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps - at;
  const show = interpolate(t, [0, 0.3], [0, 1], clamp);
  const [rawBig, small] = label.split("|");
  const red = rawBig.startsWith("!");
  const big = red ? rawBig.slice(1) : rawBig;
  return (
    <div
      style={{
        opacity: show,
        translate: `${(1 - show) * 24}px 0`,
        padding: "16px 20px",
        borderRadius: 22,
        backgroundColor: COLORS.white,
        border: `3px solid ${red ? COLORS.red : "rgba(47, 141, 79, 0.35)"}`,
        boxShadow: "0 8px 20px rgba(27, 94, 52, 0.12)",
        fontFamily: INTER_TIGHT,
        letterSpacing: TIGHT_TRACKING,
      }}
    >
      <div
        style={{
          fontWeight: 700,
          fontSize: 38,
          lineHeight: 1.05,
          color: red ? COLORS.red : COLORS.green,
        }}
      >
        {big}
      </div>
      <div
        style={{
          fontWeight: 500,
          fontSize: 26,
          lineHeight: 1.2,
          marginTop: 4,
          color: "#3a3a3a",
        }}
      >
        {small}
      </div>
    </div>
  );
};

const Side: React.FC<{
  title?: string;
  chips: Prop[];
  left: number;
  top: number;
  height: number;
}> = ({ title, chips, left, top, height }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  return (
    <div
      style={{
        position: "absolute",
        left,
        top,
        width: SIDE_W,
        height,
        display: "flex",
        flexDirection: "column",
        gap: 14,
      }}
    >
      {title ? (
        <div
          style={{
            fontFamily: INTER_TIGHT,
            fontWeight: 700,
            fontSize: 28,
            lineHeight: 1.15,
            color: COLORS.darkGreen,
            marginBottom: 4,
          }}
        >
          {title}
        </div>
      ) : null}
      {chips
        .filter((c) => t >= c.at)
        .map((c, i) => (
          <Chip key={i} label={c.label} at={c.at} />
        ))}
    </div>
  );
};

export const Square: React.FC<{ data: VoicesData; mediaBase: string }> = ({
  data,
  mediaBase,
}) => {
  const { fps, height: H } = useVideoConfig();
  const sec = (s: number) => Math.round(s * fps);
  const extra = data.extra ?? {};
  const captionLines = lines(data);
  const chips = (data.props ?? []).filter((p) => p.kind === "chip");
  const side = chips.length > 0;
  const winH = H - 464;
  const winW = side ? 960 - SIDE_W - GAP : 960;
  // Source rows shown start just above her head; a taller window shows more.
  const srcTop = winH > 700 ? 130 : 265;
  // A narrow window keeps her face in the middle.
  const srcLeft = side ? FACE_X * SCALE - winW / 2 : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.cream }}>
      <Blob color="#A3CCAE" x={830} y={-170} w={380} h={420} r={22} />
      <Blob color="#EBAAAD" x={-140} y={H - 220} w={380} h={320} r={12} />

      <div
        style={{
          position: "absolute",
          left: 60,
          top: 64,
          padding: "14px 30px",
          borderRadius: 999,
          backgroundColor: COLORS.green,
          color: COLORS.white,
          fontFamily: INTER_TIGHT,
          fontWeight: 500,
          fontSize: 28,
        }}
      >
        {extra.rubric}
      </div>
      {extra.slide ? (
        <div
          style={{
            position: "absolute",
            right: 60,
            top: 64,
            padding: "4px 18px",
            borderRadius: 16,
            border: `4px solid ${COLORS.green}`,
            backgroundColor: COLORS.cream,
            color: COLORS.green,
            fontFamily: INTER_TIGHT,
            fontWeight: 700,
            fontSize: 40,
          }}
        >
          {extra.slide}
        </div>
      ) : null}
      <div
        style={{
          position: "absolute",
          left: 60,
          top: 160,
          fontFamily: INTER_TIGHT,
          fontWeight: 700,
          fontSize: 30,
          color: COLORS.green,
        }}
      >
        {extra.kicker}
      </div>
      <div
        style={{
          position: "absolute",
          left: 60,
          right: 60,
          top: 196,
          fontFamily: INTER_TIGHT,
          letterSpacing: TIGHT_TRACKING,
          fontWeight: 700,
          fontSize: 66,
          lineHeight: 1.05,
          color: "#3a3a3a",
          whiteSpace: "nowrap",
        }}
      >
        {extra.headline}
      </div>

      <div
        style={{
          position: "absolute",
          left: 60 - MAT,
          top: TOP - MAT,
          width: winW + 2 * MAT,
          height: winH + 2 * MAT,
          padding: MAT,
          boxSizing: "border-box",
          borderRadius: 40,
          backgroundColor: COLORS.white,
          boxShadow:
            "0 4px 8px rgba(0, 0, 0, 0.06), 0 24px 50px rgba(27, 94, 52, 0.2)",
        }}
      >
        <div
          style={{
            position: "relative",
            width: winW,
            height: winH,
            borderRadius: 32,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              position: "absolute",
              left: -srcLeft,
              top: -srcTop * SCALE,
              width: 960,
              height: 1920 * SCALE,
            }}
          >
            <Track
              segments={data.segments}
              students={data.students}
              mediaBase={mediaBase}
              soft
            />
          </div>
        </div>
      </div>

      {side ? (
        <Side
          title={extra.side}
          chips={chips}
          left={60 + winW + GAP}
          top={TOP}
          height={winH}
        />
      ) : null}

      {captionLines.map((words, i) => {
        const next = captionLines[i + 1];
        const from = sec(words[0].start);
        const to = Math.min(
          next ? sec(next[0].start) : sec(words[words.length - 1].end + 0.6),
          data.durationInFrames,
        );
        return (
          <Sequence
            key={`line-${i}`}
            from={from}
            durationInFrames={Math.max(1, to - from)}
            layout="none"
          >
            <Plate words={words} top={TOP + winH + 30} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
