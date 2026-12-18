import { Composition } from "remotion";
import { BEATS } from "./beats";
import { Capitaliano, calculateCapitalianoMetadata } from "./Capitaliano";
import { Review } from "./Voices/Review";
import { Split } from "./Voices/Split";
import { Arch } from "./Voices/Arch";
import { Stage } from "./Voices/Stage";
import { Square } from "./Voices/Square";
import { Stats } from "./Voices/Stats";
import { Magazine } from "./Voices/Magazine";
import { Paper } from "./Voices/Paper";
import { Voices } from "./Voices/Voices";
import { VOICES_DATA } from "./Voices/data";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Capitaliano"
        component={Capitaliano}
        durationInFrames={3763}
        fps={30}
        width={1080}
        height={1920}
        calculateMetadata={calculateCapitalianoMetadata}
        defaultProps={{
          videoSrc: "speaker.mp4",
          audioSrc: "speaker-audio.wav",
          captionsSrc: "captions.json",
          beats: BEATS,
        }}
      />
      {VOICES_DATA.map((data) => (
        <Composition
          key={data.id}
          id={`Voices-${data.id}`}
          component={
            data.format === "paper"
              ? Paper
              : data.format === "review"
                ? Review
                : data.format === "magazine"
                  ? Magazine
                  : data.format === "stats"
                    ? Stats
                    : data.format === "split"
                      ? Split
                      : data.format === "arch"
                        ? Arch
                        : data.format === "stage"
                          ? Stage
                          : data.format === "square"
                            ? Square
                            : Voices
          }
          durationInFrames={data.durationInFrames}
          fps={30}
          width={1080}
          height={
            data.format !== "square" ? 1920 : data.extra?.tall ? 1350 : 1080
          }
          defaultProps={{ data, mediaBase: "interviews" }}
        />
      ))}
    </>
  );
};
