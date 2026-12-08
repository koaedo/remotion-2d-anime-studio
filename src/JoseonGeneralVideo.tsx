import type React from "react";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { BoatWritingScene } from "./scenes/BoatWritingScene";
import { PrisonBarsScene } from "./scenes/PrisonBarsScene";

/**
 * 조선시대 장군 9초(270 frames @ 30fps) 역사 교육용 2D 애니메이션 메인 타임라인.
 * 장면 1 (144f) + 페이드 전환 (18f) + 장면 2 (144f) = 270f.
 */
export const JoseonGeneralVideo: React.FC = () => {
  return (
    <TransitionSeries>
      <TransitionSeries.Sequence durationInFrames={144}>
        <BoatWritingScene />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={fade()}
        timing={linearTiming({ durationInFrames: 18 })}
      />
      <TransitionSeries.Sequence durationInFrames={144}>
        <PrisonBarsScene />
      </TransitionSeries.Sequence>
    </TransitionSeries>
  );
};
