import type React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { EP01_SCENES } from "./config/timeline";
import { Scene01 } from "./scenes/Scene01";
import { Scene02 } from "./scenes/Scene02";
import { Scene03 } from "./scenes/Scene03";
import { Scene04 } from "./scenes/Scene04";
import { Scene05 } from "./scenes/Scene05";
import { Scene06 } from "./scenes/Scene06";
import { Scene07 } from "./scenes/Scene07";
import { Scene08 } from "./scenes/Scene08";
import { Scene09 } from "./scenes/Scene09";
import { Scene10 } from "./scenes/Scene10";
import { Scene11 } from "./scenes/Scene11";
import { EP01_PALETTE } from "./theme";

const SCENE_COMPONENTS: readonly React.FC[] = [
  Scene01,
  Scene02,
  Scene03,
  Scene04,
  Scene05,
  Scene06,
  Scene07,
  Scene08,
  Scene09,
  Scene10,
  Scene11,
];

/**
 * '이상한 하루 EP.01 — 오늘을 반품하러 왔습니다' 마스터 컴포지션.
 * timeline.ts에 정의된 11개 씬을 정확한 시작 프레임과 길이로 순서대로 연결한다.
 */
export const TimeRefundEp01Video: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: EP01_PALETTE.alleySkyTop }}>
      {EP01_SCENES.map((scene, idx) => {
        const SceneComponent = SCENE_COMPONENTS[idx];
        return (
          <Sequence
            key={scene.id}
            from={scene.startFrame}
            durationInFrames={scene.durationInFrames}
            name={`S${String(scene.sceneNumber).padStart(2, "0")}-${scene.title}`}
          >
            <SceneComponent />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
