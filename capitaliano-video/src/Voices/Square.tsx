import { AbsoluteFill, Sequence, useVideoConfig } from "remotion";
import { COLORS, INTER_TIGHT, TIGHT_TRACKING } from "../Capitaliano/brand";
import { lines, Plate } from "./Arch";
import { Track } from "./Track";
import type { VoicesData } from "./types";

// A square video slide for a carousel, in the look of its still slides: the
// pill, a green kicker, a headline, her take in a white frame and one caption
// line under it. Nothing moves but the captions.

// The window fills the slide's height between the headline and the caption:
// 1080 square or 1350 for Instagram's 4:5.
const WIN = { left: 60, top: 290, width: 960 };
const MAT = 10;
const SCALE = WIN.width / 1080;
// Source rows shown start just above her head; a taller window shows more of her.
const srcTop = (height: number) => (height > 700 ? 130 : 265);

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

export const Square: React.FC<{ data: VoicesData; mediaBase: string }> = ({
  data,
  mediaBase,
}) => {
  const { fps, height: H } = useVideoConfig();
  const winH = H - 464;
  const SRC_TOP = srcTop(winH);
  const sec = (s: number) => Math.round(s * fps);
  const extra = data.extra ?? {};
  const captionLines = lines(data);

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.cream }}>
      <Blob color="#A3CCAE" x={830} y={-170} w={380} h={420} r={22} />
      <Blob color="#EBAAAD" x={-140} y={860} w={380} h={320} r={12} />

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
          left: WIN.left - MAT,
          top: WIN.top - MAT,
          width: WIN.width + 2 * MAT,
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
            width: WIN.width,
            height: winH,
            borderRadius: 32,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              position: "absolute",
              left: 0,
              top: -SRC_TOP * SCALE,
              width: WIN.width,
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
            <Plate words={words} top={WIN.top + winH + 30} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
