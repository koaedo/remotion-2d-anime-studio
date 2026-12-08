import type React from "react";
import { AbsoluteFill, Series } from "remotion";
import { EP02_SCENES } from "./config/timeline";
import { Ep02Scene01 } from "./scenes/Ep02Scene01";
import { Ep02Scene02 } from "./scenes/Ep02Scene02";
import { Ep02Scene03 } from "./scenes/Ep02Scene03";
import { Ep02Scene04 } from "./scenes/Ep02Scene04";
import { Ep02Scene05 } from "./scenes/Ep02Scene05";
import { Ep02Scene06 } from "./scenes/Ep02Scene06";
import { Ep02Scene07 } from "./scenes/Ep02Scene07";
import { Ep02Scene08 } from "./scenes/Ep02Scene08";

const SCENE_COMPONENTS = [
  Ep02Scene01,
  Ep02Scene02,
  Ep02Scene03,
  Ep02Scene04,
  Ep02Scene05,
  Ep02Scene06,
  Ep02Scene07,
  Ep02Scene08,
];

/**
 * 이상한 하루 EP.02 — 「완벽한 시작을 기다리다 (선택의 역설)」 86초 마스터 컴포지션.
 */
export const ParadoxOfChoiceVideo: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#070B16" }}>
      <Series>
        {EP02_SCENES.map((scene, idx) => {
          const Comp = SCENE_COMPONENTS[idx];
          return (
            <Series.Sequence
              key={scene.id}
              durationInFrames={scene.durationInFrames}
              name={scene.id}
            >
              <Comp />
            </Series.Sequence>
          );
        })}
      </Series>
    </AbsoluteFill>
  );
};
