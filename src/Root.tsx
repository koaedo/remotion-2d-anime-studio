import type React from "react";
import { Composition, Folder } from "remotion";
import { JoseonGeneralVideo } from "./JoseonGeneralVideo";
import { TimeRefundEp01Video } from "./ep01/TimeRefundEp01Video";
import { TOTAL_EP01_FRAMES, getSceneByNumber } from "./ep01/config/timeline";
import { Scene01 } from "./ep01/scenes/Scene01";
import { Scene02 } from "./ep01/scenes/Scene02";
import { Scene03 } from "./ep01/scenes/Scene03";
import { Scene04 } from "./ep01/scenes/Scene04";
import { Scene05 } from "./ep01/scenes/Scene05";
import { Scene06 } from "./ep01/scenes/Scene06";
import { Scene07 } from "./ep01/scenes/Scene07";
import { Scene08 } from "./ep01/scenes/Scene08";
import { Scene09 } from "./ep01/scenes/Scene09";
import { Scene10 } from "./ep01/scenes/Scene10";
import { Scene11 } from "./ep01/scenes/Scene11";
import { EP01_FPS, EP01_HEIGHT, EP01_WIDTH } from "./ep01/theme";
import { BoatWritingScene } from "./scenes/BoatWritingScene";
import { PrisonBarsScene } from "./scenes/PrisonBarsScene";
import { ParadoxOfChoiceVideo } from "./ep02/ParadoxOfChoiceVideo";
import { TOTAL_EP02_FRAMES, getEp02Scene } from "./ep02/config/timeline";
import { Ep02Scene01 } from "./ep02/scenes/Ep02Scene01";
import { Ep02Scene02 } from "./ep02/scenes/Ep02Scene02";
import { Ep02Scene03 } from "./ep02/scenes/Ep02Scene03";
import { Ep02Scene04 } from "./ep02/scenes/Ep02Scene04";
import { Ep02Scene05 } from "./ep02/scenes/Ep02Scene05";
import { Ep02Scene06 } from "./ep02/scenes/Ep02Scene06";
import { Ep02Scene07 } from "./ep02/scenes/Ep02Scene07";
import { Ep02Scene08 } from "./ep02/scenes/Ep02Scene08";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="ParadoxOfChoiceEp02"
        component={ParadoxOfChoiceVideo}
        durationInFrames={TOTAL_EP02_FRAMES}
        fps={EP01_FPS}
        width={EP01_WIDTH}
        height={EP01_HEIGHT}
      />

      <Folder name="Ep02-Scenes">
        <Composition
          id="Ep02Scene01"
          component={Ep02Scene01}
          durationInFrames={getEp02Scene(1).durationInFrames}
          fps={EP01_FPS}
          width={EP01_WIDTH}
          height={EP01_HEIGHT}
        />
        <Composition
          id="Ep02Scene02"
          component={Ep02Scene02}
          durationInFrames={getEp02Scene(2).durationInFrames}
          fps={EP01_FPS}
          width={EP01_WIDTH}
          height={EP01_HEIGHT}
        />
        <Composition
          id="Ep02Scene03"
          component={Ep02Scene03}
          durationInFrames={getEp02Scene(3).durationInFrames}
          fps={EP01_FPS}
          width={EP01_WIDTH}
          height={EP01_HEIGHT}
        />
        <Composition
          id="Ep02Scene04"
          component={Ep02Scene04}
          durationInFrames={getEp02Scene(4).durationInFrames}
          fps={EP01_FPS}
          width={EP01_WIDTH}
          height={EP01_HEIGHT}
        />
        <Composition
          id="Ep02Scene05"
          component={Ep02Scene05}
          durationInFrames={getEp02Scene(5).durationInFrames}
          fps={EP01_FPS}
          width={EP01_WIDTH}
          height={EP01_HEIGHT}
        />
        <Composition
          id="Ep02Scene06"
          component={Ep02Scene06}
          durationInFrames={getEp02Scene(6).durationInFrames}
          fps={EP01_FPS}
          width={EP01_WIDTH}
          height={EP01_HEIGHT}
        />
        <Composition
          id="Ep02Scene07"
          component={Ep02Scene07}
          durationInFrames={getEp02Scene(7).durationInFrames}
          fps={EP01_FPS}
          width={EP01_WIDTH}
          height={EP01_HEIGHT}
        />
        <Composition
          id="Ep02Scene08"
          component={Ep02Scene08}
          durationInFrames={getEp02Scene(8).durationInFrames}
          fps={EP01_FPS}
          width={EP01_WIDTH}
          height={EP01_HEIGHT}
        />
      </Folder>

      <Composition
        id="TimeRefundEp01"
        component={TimeRefundEp01Video}
        durationInFrames={TOTAL_EP01_FRAMES}
        fps={EP01_FPS}
        width={EP01_WIDTH}
        height={EP01_HEIGHT}
      />

      <Folder name="Ep01-Scenes">
        <Composition
          id="Ep01Scene01"
          component={Scene01}
          durationInFrames={getSceneByNumber(1).durationInFrames}
          fps={EP01_FPS}
          width={EP01_WIDTH}
          height={EP01_HEIGHT}
        />
        <Composition
          id="Ep01Scene02"
          component={Scene02}
          durationInFrames={getSceneByNumber(2).durationInFrames}
          fps={EP01_FPS}
          width={EP01_WIDTH}
          height={EP01_HEIGHT}
        />
        <Composition
          id="Ep01Scene03"
          component={Scene03}
          durationInFrames={getSceneByNumber(3).durationInFrames}
          fps={EP01_FPS}
          width={EP01_WIDTH}
          height={EP01_HEIGHT}
        />
        <Composition
          id="Ep01Scene04"
          component={Scene04}
          durationInFrames={getSceneByNumber(4).durationInFrames}
          fps={EP01_FPS}
          width={EP01_WIDTH}
          height={EP01_HEIGHT}
        />
        <Composition
          id="Ep01Scene05"
          component={Scene05}
          durationInFrames={getSceneByNumber(5).durationInFrames}
          fps={EP01_FPS}
          width={EP01_WIDTH}
          height={EP01_HEIGHT}
        />
        <Composition
          id="Ep01Scene06"
          component={Scene06}
          durationInFrames={getSceneByNumber(6).durationInFrames}
          fps={EP01_FPS}
          width={EP01_WIDTH}
          height={EP01_HEIGHT}
        />
        <Composition
          id="Ep01Scene07"
          component={Scene07}
          durationInFrames={getSceneByNumber(7).durationInFrames}
          fps={EP01_FPS}
          width={EP01_WIDTH}
          height={EP01_HEIGHT}
        />
        <Composition
          id="Ep01Scene08"
          component={Scene08}
          durationInFrames={getSceneByNumber(8).durationInFrames}
          fps={EP01_FPS}
          width={EP01_WIDTH}
          height={EP01_HEIGHT}
        />
        <Composition
          id="Ep01Scene09"
          component={Scene09}
          durationInFrames={getSceneByNumber(9).durationInFrames}
          fps={EP01_FPS}
          width={EP01_WIDTH}
          height={EP01_HEIGHT}
        />
        <Composition
          id="Ep01Scene10"
          component={Scene10}
          durationInFrames={getSceneByNumber(10).durationInFrames}
          fps={EP01_FPS}
          width={EP01_WIDTH}
          height={EP01_HEIGHT}
        />
        <Composition
          id="Ep01Scene11"
          component={Scene11}
          durationInFrames={getSceneByNumber(11).durationInFrames}
          fps={EP01_FPS}
          width={EP01_WIDTH}
          height={EP01_HEIGHT}
        />
      </Folder>

      <Composition
        id="JoseonGeneral"
        component={JoseonGeneralVideo}
        durationInFrames={270}
        fps={30}
        width={1920}
        height={1080}
      />
      <Folder name="Scenes">
        <Composition
          id="BoatWritingScene"
          component={BoatWritingScene}
          durationInFrames={144}
          fps={30}
          width={1920}
          height={1080}
        />
        <Composition
          id="PrisonBarsScene"
          component={PrisonBarsScene}
          durationInFrames={144}
          fps={30}
          width={1920}
          height={1080}
        />
      </Folder>
    </>
  );
};
