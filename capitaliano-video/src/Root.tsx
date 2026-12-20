import { ExplainerV4, V4_DURATION } from "./Explainer/V4";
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
import { Year12, calcY12Meta } from "./Ads/Year12";
import { Explainer, explainerFrames } from "./Explainer/Explainer";
import { ExplainerV3, v3Frames } from "./Explainer/V3";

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
      <Composition
        id="Explainer4-Reels"
        component={ExplainerV4}
        durationInFrames={V4_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="Explainer3-YouTube"
        component={ExplainerV3}
        durationInFrames={v3Frames("yt")}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{ mode: "yt" as const }}
      />
      <Composition
        id="Explainer3-Reels"
        component={ExplainerV3}
        durationInFrames={v3Frames("reel")}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ mode: "reel" as const }}
      />
      <Composition
        id="Explainer-YouTube"
        component={Explainer}
        durationInFrames={explainerFrames("yt")}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{ mode: "yt" as const }}
      />
      <Composition
        id="Explainer-Reels"
        component={Explainer}
        durationInFrames={explainerFrames("reel")}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ mode: "reel" as const }}
      />
      <Composition
        id="Reel-Year12"
        component={Year12}
        durationInFrames={1500}
        fps={30}
        width={1080}
        height={1920}
        calculateMetadata={calcY12Meta}
        defaultProps={{
          seg: [6.87, 4.58, 4.61, 9.64, 10.41, 8.28, 4.13, 3.56, 3.57],
          subs: [
            "«У меня 11 классов. Возьмут в итальянский вуз?» Нет. Но есть 3 пути.",
            "В Италии на бакалавриат берут после 12 лет учёбы. Не хватает ровно года.",
            "Путь первый: колледж. Только по профилю программы, и диплом нужен целиком.",
            "Мы написали в 3 вуза. Павия: только смежные программы. Сиена: для вашего диплома программ нет. Cattolica: доступа ко всем программам нет.",
            "Путь второй: год в вузе. Все экзамены первого курса должны быть сданы. Меньше 60 зачётных единиц? В нашей практике это уже мешало зачислению.",
            "Путь третий, его мы советуем: Foundation в Италии. Это 12-й год, итальянский язык и ВНЖ по учёбе, который потом продлевают.",
            "А в ряде вузов после Foundation вы идёте в общем конкурсе, а не в квоте для иностранцев.",
            "У нас уже 3 студента на Foundation, и 8 готовятся к экзаменам.",
            "Напишите слово FOUNDATION, и разберём, какой из 3 путей ваш.",
          ],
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
