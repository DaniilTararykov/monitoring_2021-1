import { Video } from "@remotion/media";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import type { Segment, StudentInfo } from "./types";

const FADE_FRAMES = 3;
export const WIPE_HALF_SEC = 0.28;

// One cut of source footage, with a slow camera move. Jump cuts inside one
// answer alternate between a wide and a tighter frame so the cut reads as a
// camera change instead of a skip.
const SegmentView: React.FC<{
  seg: Segment;
  index: number;
  face: number[];
  mediaBase: string;
  durationInFrames: number;
  // Frames this cut starts early, fading in over the previous one.
  dissolve?: number;
  steady?: boolean;
  // The next cut carries on this take, so the sound must not dip.
  joinNext?: boolean;
}> = ({
  seg,
  index,
  face,
  mediaBase,
  durationInFrames,
  dissolve = 0,
  steady,
  joinNext,
}) => {
  const fadeIn = seg.cut === "join" ? 0 : FADE_FRAMES;
  const fadeOut = joinNext ? 0 : FADE_FRAMES;
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tight = !steady && seg.cut === "jump" && index % 2 === 1;
  const base = tight ? 1.12 : 1.02;
  const muteFrames =
    (seg.muteUntil ? Math.round((seg.muteUntil - seg.from) * fps) : 0) +
    dissolve;

  return (
    <AbsoluteFill
      style={{
        transformOrigin: `${face[0]}px ${face[1]}px`,
        opacity: dissolve
          ? interpolate(frame, [0, dissolve], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })
          : 1,
        // A steady track holds one framing; otherwise each cut drifts in.
        scale: steady
          ? base
          : interpolate(frame, [0, durationInFrames], [base, base + 0.04], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
      }}
    >
      <Video
        src={staticFile(`${mediaBase}/${seg.src}`)}
        trimBefore={Math.max(0, Math.round(seg.from * fps) - dissolve)}
        objectFit="cover"
        style={{ width: "100%", height: "100%" }}
        volume={(f) =>
          f < muteFrames
            ? 0
            : Math.min(
                fadeIn
                  ? interpolate(f, [muteFrames, muteFrames + fadeIn], [0, 1], {
                      extrapolateLeft: "clamp",
                      extrapolateRight: "clamp",
                    })
                  : 1,
                fadeOut
                  ? interpolate(
                      f,
                      [durationInFrames - fadeOut, durationInFrames],
                      [1, 0],
                      { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
                    )
                  : 1,
              )
        }
      />
    </AbsoluteFill>
  );
};

export const Track: React.FC<{
  segments: Segment[];
  students: Record<string, StudentInfo>;
  mediaBase: string;
  // Calm cuts: one framing for every cut, and a short dissolve into each.
  soft?: boolean;
}> = ({ segments, students, mediaBase, soft }) => {
  const { fps } = useVideoConfig();
  return (
    <>
      {segments.map((seg, i) => {
        // A "join" carries on the same take, so it needs no dissolve.
        const dissolve = soft && i > 0 && seg.cut !== "join" ? 3 : 0;
        const from = Math.round(seg.at * fps) - dissolve;
        const next = segments[i + 1];
        const end = next
          ? Math.round(next.at * fps)
          : Math.round((seg.at + seg.to - seg.from) * fps);
        return (
          <Sequence
            key={i}
            name={`${students[seg.student].name} ${seg.from.toFixed(1)}s`}
            from={from}
            durationInFrames={Math.max(1, end - from)}
            layout="none"
          >
            <SegmentView
              seg={seg}
              index={i}
              face={students[seg.student].face}
              mediaBase={mediaBase}
              durationInFrames={Math.max(1, end - from)}
              dissolve={dissolve}
              joinNext={segments[i + 1]?.cut === "join"}
              steady={soft}
            />
          </Sequence>
        );
      })}
    </>
  );
};

// Cream wipe with the laurel that covers a change of speaker or a card.
export const Wipe: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const half = Math.round(WIPE_HALF_SEC * fps);
  const x = interpolate(frame, [0, half, 2 * half], [-1, 0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.65, 0, 0.35, 1),
  });
  return (
    <AbsoluteFill
      style={{
        translate: `${x * 115}% 0px`,
        background:
          "linear-gradient(90deg, rgba(255, 252, 249, 0) 0%, rgb(255, 252, 249) 12%, rgb(255, 252, 249) 88%, rgba(255, 252, 249, 0) 100%)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <Img
        src={staticFile("laurel.png")}
        style={{ width: 260, opacity: 0.9 }}
      />
    </AbsoluteFill>
  );
};
