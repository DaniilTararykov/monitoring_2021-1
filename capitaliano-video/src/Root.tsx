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
import { AccademiaVO, calcAccMeta } from "./Ads/AccademiaVO";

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
      <Composition
        id="Ad-Accademia-VO"
        component={AccademiaVO}
        durationInFrames={900}
        fps={30}
        width={1080}
        height={1920}
        calculateMetadata={calcAccMeta}
        defaultProps={{
          seg: [1.69, 5.72, 3.65, 4.53, 5.44, 3.42, 6.56],
          voDir: "ads/acc-vo",
          music: "lo-fi-02",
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
