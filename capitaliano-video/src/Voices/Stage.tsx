import { Fragment } from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { COLORS, INTER_TIGHT, TIGHT_TRACKING } from "../Capitaliano/brand";
import { lines, Plate } from "./Arch";
import { EndCard } from "./Cards";
import { Sfx } from "./Paper";
import { Floating } from "./Split";
import { Track, Wipe, WIPE_HALF_SEC } from "./Track";
import type { Prop, VoicesData } from "./types";

// A scholarship case: a "1 из 6" headline, a tracker of the story's steps
// that fills in as she talks, and the take in a framed window. Short notes
// on the window's edge explain what she names; a stamp marks the win. The
// frame never moves. With extra.full the take fills the whole frame instead,
// the headline and steps sit on it in white, and the cream page is gone.

const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

const WIN = { left: 60, top: 690, width: 960, height: 710 };
const MAT = 12;
// Source rows shown in the window: from just above her head down to the chest.
const SRC_TOP = 150;
const SCALE = WIN.width / 1080;
// Full frame: everything sits low, over the jacket, clear of her face, yet
// above the Reels caption band (bottom 420) and left of its buttons (right 140).
const FULL_TOP = 1160;
const PLATE_TOP = WIN.top + WIN.height + 48;
const TRACK = { left: 110, right: 970, top: 575 };

// One sentence: «Наша студентка — 1 из 6 победителей стипендии MAECI на 2026/27 год».
const Headline: React.FC = () => (
  <div
    style={{
      position: "absolute",
      top: 282,
      left: 70,
      right: 70,
      fontFamily: INTER_TIGHT,
      letterSpacing: TIGHT_TRACKING,
      fontWeight: 700,
      color: COLORS.darkGreen,
    }}
  >
    <div style={{ fontSize: 46, lineHeight: 1, color: COLORS.red }}>
      Наша студентка —
    </div>
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 30,
        marginTop: 8,
      }}
    >
      <div style={{ fontSize: 168, lineHeight: 1, whiteSpace: "nowrap" }}>
        <span style={{ color: COLORS.green }}>1</span> из 6
      </div>
      <div
        style={{
          fontSize: 42,
          lineHeight: 1.12,
          paddingLeft: 30,
          borderLeft: `4px solid ${COLORS.red}`,
        }}
      >
        победителей
        <br />
        стипендии MAECI
        <br />на 2026/27 год
      </div>
    </div>
  </div>
);

// Full frame: the headline in white over a dark fade.
const FullHeadline: React.FC = () => (
  <div
    style={{
      position: "absolute",
      top: FULL_TOP,
      left: 64,
      fontFamily: INTER_TIGHT,
      letterSpacing: TIGHT_TRACKING,
      fontWeight: 700,
      color: COLORS.white,
      textShadow: "0 2px 18px rgba(0, 0, 0, 0.35)",
    }}
  >
    <div style={{ fontSize: 40, fontWeight: 500 }}>Наша студентка Ева</div>
    <div style={{ fontSize: 130, lineHeight: 1, marginTop: 4, whiteSpace: "nowrap" }}>
      <span style={{ color: "#7BE39B" }}>1</span> из 6
    </div>
    <div style={{ fontSize: 40, marginTop: 6 }}>победителей MAECI 2026/27</div>
  </div>
);

// Full frame: the steps as a row of pills above the headline; the current one is
// white, the ones behind it ticked.
const FullTracker: React.FC<{ steps: string[]; props: Prop[] }> = ({
  steps,
  props,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const first = props.find((q) => q.kind === "step");
  const times = steps.map((s) => {
    const p = props.find((q) => q.kind === "step" && q.label === s);
    return p ? (p === first ? 0 : p.at) : null;
  });
  let current = -1;
  times.forEach((at, i) => {
    if (at !== null && t >= at) {
      current = i;
    }
  });
  return (
    <div
      style={{
        position: "absolute",
        left: 60,
        top: FULL_TOP - 80,
        display: "flex",
        gap: 12,
        fontFamily: INTER_TIGHT,
        letterSpacing: TIGHT_TRACKING,
      }}
    >
      {steps.map((s, i) => {
        const on = i === current;
        const done = i < current;
        const pop = on
          ? interpolate(t, [times[i] ?? 0, (times[i] ?? 0) + 0.3], [0.8, 1], clamp)
          : 1;
        return (
          <div
            key={s}
            style={{
              padding: "10px 22px",
              borderRadius: 999,
              fontSize: 30,
              fontWeight: on ? 700 : 500,
              color: on ? COLORS.green : COLORS.white,
              backgroundColor: on ? COLORS.white : "rgba(255, 255, 255, 0.2)",
              opacity: on || done ? 1 : 0.75,
              boxShadow: on ? "0 6px 18px rgba(0, 0, 0, 0.25)" : "none",
              scale: pop,
              whiteSpace: "nowrap",
            }}
          >
            {on ? "● " : done ? "✓ " : ""}
            {s}
          </div>
        );
      })}
    </div>
  );
};

// Who she is, pinned to the window's top left corner for the whole take.
const WhoTag: React.FC<{ text: string }> = ({ text }) => (
  <div
    style={{
      position: "absolute",
      left: WIN.left + 22,
      top: WIN.top + 22,
      padding: "10px 22px",
      borderRadius: 999,
      backgroundColor: "rgba(255, 255, 255, 0.94)",
      boxShadow: "0 6px 16px rgba(0, 0, 0, 0.18)",
      fontFamily: INTER_TIGHT,
      fontWeight: 700,
      fontSize: 30,
      color: COLORS.darkGreen,
      whiteSpace: "nowrap",
    }}
  >
    {text}
  </div>
);

// Steps along a line; the current one is green and named in bold, the ones
// behind it are ticked off.
const Tracker: React.FC<{ steps: string[]; props: Prop[] }> = ({
  steps,
  props,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const reached = (s: string) => {
    const p = props.find((q) => q.kind === "step" && q.label === s);
    return p ? (p === props.find((q) => q.kind === "step") ? 0 : p.at) : null;
  };
  const times = steps.map(reached);
  let current = -1;
  times.forEach((at, i) => {
    if (at !== null && t >= at) {
      current = i;
    }
  });
  const span = TRACK.right - TRACK.left;
  const x = (i: number) => TRACK.left + (span * i) / (steps.length - 1);
  // The green line grows to the current step over half a second.
  const at = current >= 0 ? (times[current] ?? 0) : 0;
  const grow = interpolate(t, [at, at + 0.5], [0, 1], clamp);
  const lineTo =
    current <= 0 ? x(0) : x(current - 1) + (x(current) - x(current - 1)) * grow;
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <div
        style={{
          position: "absolute",
          left: TRACK.left,
          width: span,
          top: TRACK.top - 3,
          height: 6,
          borderRadius: 3,
          backgroundColor: "rgba(27, 94, 52, 0.15)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: TRACK.left,
          width: lineTo - TRACK.left,
          top: TRACK.top - 3,
          height: 6,
          borderRadius: 3,
          backgroundColor: COLORS.green,
        }}
      />
      {steps.map((s, i) => {
        const on = i === current;
        const done = i < current;
        const pop =
          on && times[i] !== null
            ? interpolate(
                t,
                [times[i] ?? 0, (times[i] ?? 0) + 0.3],
                [0.6, 1],
                clamp,
              )
            : 1;
        const size = on ? 40 : 28;
        return (
          <div key={s}>
            <div
              style={{
                position: "absolute",
                left: x(i) - size / 2,
                top: TRACK.top - size / 2,
                width: size,
                height: size,
                borderRadius: "50%",
                boxSizing: "border-box",
                backgroundColor: on || done ? COLORS.green : COLORS.cream,
                border: on
                  ? `6px solid ${COLORS.white}`
                  : done
                    ? "none"
                    : "4px solid rgba(27, 94, 52, 0.3)",
                boxShadow: on ? "0 4px 14px rgba(27, 94, 52, 0.35)" : "none",
                scale: pop,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: COLORS.white,
                fontSize: 18,
                fontWeight: 700,
                fontFamily: INTER_TIGHT,
              }}
            >
              {done ? "✓" : ""}
            </div>
            <div
              style={{
                position: "absolute",
                left: x(i) - 120,
                width: 240,
                top: TRACK.top + 34,
                textAlign: "center",
                fontFamily: INTER_TIGHT,
                fontWeight: on ? 700 : 500,
                fontSize: 30,
                color: on
                  ? COLORS.darkGreen
                  : done
                    ? COLORS.green
                    : "rgba(27, 94, 52, 0.45)",
              }}
            >
              {s}
            </div>
          </div>
        );
      })}
    </div>
  );
};

// A short explanation on the window's bottom edge.
const Note: React.FC<{ text: string; total: number; left?: number; top?: number }> = ({
  text,
  total,
  left = WIN.left + 34,
  top = WIN.top + WIN.height - 70,
}) => {
  const frame = useCurrentFrame();
  const show = interpolate(
    frame,
    [0, 8, total - 8, total],
    [0, 1, 1, 0],
    clamp,
  );
  return (
    <div
      style={{
        position: "absolute",
        left,
        top,
        whiteSpace: "nowrap",
        padding: "14px 24px 14px 22px",
        borderRadius: 18,
        borderLeft: `8px solid ${COLORS.green}`,
        backgroundColor: COLORS.white,
        boxShadow: "0 10px 26px rgba(0, 0, 0, 0.18)",
        fontFamily: INTER_TIGHT,
        letterSpacing: TIGHT_TRACKING,
        fontWeight: 700,
        fontSize: 32,
        lineHeight: 1.2,
        color: COLORS.darkGreen,
        opacity: show,
        translate: `0 ${(1 - show) * 14}px`,
      }}
    >
      {text}
    </div>
  );
};

// A rubber stamp on the window's top right corner, clear of her face.
const Stamp: React.FC<{ text: string; total: number; left?: number; top?: number }> = ({
  text,
  total,
  left = WIN.left + WIN.width - 350,
  top = WIN.top + 30,
}) => {
  const frame = useCurrentFrame();
  const land = interpolate(frame, [0, 6], [1.5, 1], clamp);
  return (
    <div
      style={{
        position: "absolute",
        left,
        top,
        padding: "12px 26px 10px",
        border: `6px solid ${COLORS.red}`,
        outline: `2px solid ${COLORS.red}`,
        outlineOffset: 5,
        borderRadius: 14,
        backgroundColor: "rgba(255, 252, 249, 0.92)",
        rotate: "8deg",
        scale: land,
        opacity: interpolate(
          frame,
          [0, 4, total - 8, total],
          [0, 1, 1, 0],
          clamp,
        ),
        textAlign: "center",
        fontFamily: INTER_TIGHT,
        color: COLORS.red,
      }}
    >
      <div style={{ fontSize: 50, fontWeight: 700, letterSpacing: 4 }}>
        {text}
      </div>
      <div style={{ fontSize: 24, fontWeight: 700, letterSpacing: 6 }}>
        ПОБЕДИТЕЛЬ
      </div>
    </div>
  );
};

const FADE_OUT_SEC = 1.0;
const FadeOut: React.FC<{ total: number }> = ({ total }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.cream,
        opacity: interpolate(frame, [0, total], [0, 1], clamp),
      }}
    />
  );
};

export const Stage: React.FC<{ data: VoicesData; mediaBase: string }> = ({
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
  const steps = extra.steps ?? [];
  const full = Boolean(extra.full);
  const nextStep = (at: number) =>
    props.find((p) => p.kind === "step" && p.at > at)?.at ?? clipEnd;

  return (
    <AbsoluteFill
      style={full ? { backgroundColor: "#000" } : {
        backgroundColor: COLORS.cream,
        backgroundImage: `radial-gradient(${COLORS.dot} 2.5px, transparent 2.5px)`,
        backgroundSize: "36px 36px",
        backgroundPosition: "18px 18px",
      }}
    >
      {full ? (
        <>
          <Track
            segments={data.segments}
            students={data.students}
            mediaBase={mediaBase}
            soft
          />
          <AbsoluteFill
            style={{
              background:
                "linear-gradient(180deg, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0) 16%, rgba(0,0,0,0) 44%, rgba(0,0,0,0.6) 62%, rgba(0,0,0,0.6) 100%)",
            }}
          />
        </>
      ) : null}
      {full ? null : (<>
      <Floating
        src="shapes/pentagon-pink.png"
        x={700}
        y={WIN.top - 150}
        size={420}
        rotate={-12}
        phase={1.1}
      />
      <Floating
        src="shapes/pentagon-mint.png"
        x={-190}
        y={WIN.top + 420}
        size={440}
        rotate={16}
        phase={0}
      />

      <div
        style={{
          position: "absolute",
          left: WIN.left - MAT,
          top: WIN.top - MAT,
          width: WIN.width + 2 * MAT,
          height: WIN.height + 2 * MAT,
          padding: MAT,
          boxSizing: "border-box",
          borderRadius: 48,
          backgroundColor: COLORS.white,
          boxShadow:
            "0 4px 8px rgba(0, 0, 0, 0.06), 0 30px 60px rgba(27, 94, 52, 0.22)",
        }}
      >
        <div
          style={{
            position: "relative",
            width: WIN.width,
            height: WIN.height,
            borderRadius: 38,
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
      </>)}

      {full ? (
        <div
          style={{
            position: "absolute",
            top: 190,
            left: 60,
            padding: "10px 22px",
            borderRadius: 999,
            backgroundColor: "rgba(255, 252, 249, 0.92)",
          }}
        >
          <Img src={staticFile("logo.png")} style={{ height: 46, display: "block" }} />
        </div>
      ) : (
        <Img
          src={staticFile("logo.png")}
          style={{ position: "absolute", top: 196, left: 70, height: 58 }}
        />
      )}
      {extra.rubric ? (
        <div
          style={{
            position: "absolute",
            top: 200,
            right: 70,
            padding: "8px 22px",
            borderRadius: 999,
            border: `3px solid ${full ? COLORS.white : COLORS.green}`,
            color: full ? COLORS.white : COLORS.green,
            fontFamily: INTER_TIGHT,
            fontWeight: 700,
            fontSize: 30,
          }}
        >
          {extra.rubric}
        </div>
      ) : null}
      {full ? <FullHeadline /> : <Headline />}
      {extra.who && !full ? (
        <Sequence durationInFrames={sec(clipEnd)} layout="none">
          <WhoTag text={extra.who} />
        </Sequence>
      ) : null}

      <Sequence durationInFrames={sec(clipEnd)} layout="none">
        {full ? (
          <FullTracker steps={steps} props={props} />
        ) : (
          <Tracker steps={steps} props={props} />
        )}
      </Sequence>

      {props.map((p, i) => {
        if (p.kind === "note") {
          const total = sec(Math.min(4.5, clipEnd - p.at));
          return (
            <Sequence
              key={`note-${i}`}
              from={sec(p.at)}
              durationInFrames={Math.max(1, total)}
              layout="none"
            >
              <Note
                text={p.label}
                total={total}
                {...(full ? { left: 60, top: 1396 } : {})}
              />
            </Sequence>
          );
        }
        if (p.kind === "stamp") {
          // Until the next step, and in the full frame no longer than 6 s.
          const total = sec(Math.min(nextStep(p.at) - p.at, full ? 6 : Infinity));
          return (
            <Fragment key={`stamp-${i}`}>
              <Sequence
                from={sec(p.at)}
                durationInFrames={Math.max(1, total)}
                layout="none"
              >
                <Stamp
                  text={p.label}
                  total={total}
                  {...(full ? { left: 560, top: 1210 } : {})}
                />
              </Sequence>
              <Sfx at={p.at} src="sfx/gx/ding-1.wav" volume={0.18} />
            </Fragment>
          );
        }
        return null;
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
            <Plate words={words} top={full ? 1600 : PLATE_TOP} size={full ? 38 : 48} />
          </Sequence>
        );
      })}

      {end ? (
        <>
          <Sequence from={sec(end.start)} layout="none">
            <EndCard
              text={end.text}
              photo={end.photo ? `${mediaBase}/${end.photo}` : undefined}
              caption={student.name}
            />
          </Sequence>
          {full ? (
            // Her last look dissolves into the cream of the end card.
            <Sequence
              from={sec(end.start - FADE_OUT_SEC)}
              durationInFrames={sec(FADE_OUT_SEC)}
              layout="none"
            >
              <FadeOut total={sec(FADE_OUT_SEC)} />
            </Sequence>
          ) : (
            <Sequence
              from={sec(end.start - WIPE_HALF_SEC)}
              durationInFrames={sec(2 * WIPE_HALF_SEC)}
              layout="none"
            >
              <Wipe />
            </Sequence>
          )}
          <Sfx at={end.start + 0.6} src="sfx/gx/ding-1.wav" volume={0.15} />
        </>
      ) : null}
    </AbsoluteFill>
  );
};
