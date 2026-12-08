import type React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { SceneAudioTrack, type SfxEvent } from "../audio/SceneAudioTrack";
import {
  ShopCounterForeground,
  TimeShopInteriorBackground,
} from "../backgrounds/TimeShopInteriorBackground";
import { ClerkCharacter } from "../characters/ClerkCharacter";
import { MinsuCharacter } from "../characters/MinsuCharacter";
import { getSceneByNumber } from "../config/timeline";
import { getAutoBlink, getMouthOpenAtFrame } from "../rig/ik2d";
import { getSquashStretch } from "../rig/motion";
import { EP01_HEIGHT, EP01_PALETTE, EP01_WIDTH } from "../theme";
import { CameraRig, ComicSfxBadge } from "../ui/ComicEffects";
import { EpisodeSubtitleOverlay } from "../ui/EpisodeSubtitleOverlay";
import {
  OverShoulderClerk,
  OverShoulderMinsu,
} from "../ui/OverShoulderForegrounds";

const SCENE = getSceneByNumber(4);

const SFX_EVENTS: readonly SfxEvent[] = [
  { id: "s04_bgm", src: "ep01/sfx/bgm_mystic_shop.mp3", from: 0, durationInFrames: 340, volume: 0.22, loop: true },
  { id: "s04_sparkle", src: "ep01/sfx/warm_sparkle.mp3", from: 118, durationInFrames: 42, volume: 0.48 },
  { id: "s04_condition_hit", src: "ep01/sfx/shock_hit.mp3", from: 232, durationInFrames: 52, volume: 0.44 },
];

/**
 * SCENE 04 (V3):
 * 같은 계산대 풀샷 반복을 탈피한 OTS·클로즈업 교차 편집 + 압도적 로우앵글 직원 컷.
 * Cut 1 (0..78): 민수 애원 타이트 클로즈업 + 직원 OTS
 * Cut 2 (78..198): 민수 OTS -> 직원 바스트업 & 손가락 '1' 제스처
 * Cut 3 (198..232): 민수 "뭔데요?" 당황 스냅 클로즈업
 * Cut 4 (232..340): 직원 로우앵글 익스트림 클로즈업 ("전부 반납하셔야 합니다")
 */
export const Scene04: React.FC = () => {
  const frame = useCurrentFrame();
  const minsuMouth = getMouthOpenAtFrame(frame, SCENE.cues, "minsu");
  const clerkMouth = getMouthOpenAtFrame(frame, SCENE.cues, "clerk");
  const minsuBlink = getAutoBlink(frame, "s04-minsu", 92);
  const clerkBlink = getAutoBlink(frame, "s04-clerk", 118);

  const isCut1 = frame < 78;
  const isCut2 = frame >= 78 && frame < 198;
  const isCut3 = frame >= 198 && frame < 232;
  const isCut4 = frame >= 232;

  const qSnap = getSquashStretch(frame, 198, 0.14, 12);
  const handsBounce = Math.sin(frame * 0.45) * 6;

  const cameraZoom = isCut1
    ? interpolate(frame, [0, 78], [1.03, 1.09], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : isCut4
      ? interpolate(frame, [232, 340], [1.0, 1.13], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1.0;

  return (
    <AbsoluteFill style={{ backgroundColor: EP01_PALETTE.shopWallTop }}>
      <CameraRig
        frame={frame}
        zoom={cameraZoom}
        shake={frame >= 18 && frame <= 58 ? 0.28 : 0}
      >
        <TimeShopInteriorBackground
          frame={frame}
          showSign={false}
          showWoodFloor={false}
        />

        {/* Cut 4 긴장감 어두운 비네트 배경 */}
        {isCut4 ? (
          <AbsoluteFill
            style={{
              background:
                "radial-gradient(circle at 50% 42%, rgba(30,41,59,0.18) 20%, rgba(9,13,22,0.72) 85%)",
              pointerEvents: "none",
            }}
          />
        ) : null}

        {isCut1 ? (
          <>
            <svg
              width={EP01_WIDTH}
              height={EP01_HEIGHT}
              viewBox={`0 0 ${EP01_WIDTH} ${EP01_HEIGHT}`}
              style={{ position: "absolute", inset: 0 }}
            >
              <MinsuCharacter
                x={475}
                y={1245}
                scale={2.24}
                expression="pleading"
                mouthOpen={minsuMouth}
                blinkProgress={minsuBlink}
                headTiltDeg={6}
                lookX={10}
                leftHand={{ x: -34, y: 12 + handsBounce }}
                rightHand={{ x: 42, y: 8 + handsBounce }}
                leftHandItem="spread"
                rightHandItem="spread"
                leftArmInFront
                rightArmInFront
                sweatDropProgress={(frame % 58) / 58}
                kittenInPocket={{ mood: "curious", blinkProgress: minsuBlink }}
              />
              <OverShoulderClerk
                side="right"
                breathOffset={Math.sin(frame * 0.08) * 3}
              />
            </svg>
            <ComicSfxBadge
              text="제발!!"
              x={270}
              y={665}
              color="#FDE047"
              rotateDeg={-10}
              fontSize={72}
            />
          </>
        ) : null}

        {isCut2 ? (
          <>
            <svg
              width={EP01_WIDTH}
              height={EP01_HEIGHT}
              viewBox={`0 0 ${EP01_WIDTH} ${EP01_HEIGHT}`}
              style={{ position: "absolute", inset: 0 }}
            >
              <ClerkCharacter
                x={620}
                y={1140}
                scale={1.82}
                expression={
                  frame >= 80 && frame <= 194 ? "speaking-calm" : "deadpan"
                }
                mouthOpen={clerkMouth}
                blinkProgress={clerkBlink}
                lookX={-6}
                headTiltDeg={frame >= 118 ? -3 : 0}
                leftHand={{ x: -115, y: frame >= 118 ? 14 : 168 }}
                rightHand={{ x: 102, y: 175 }}
                leftGesture={frame >= 118 ? "point-one" : "rest"}
              />
            </svg>
            <ShopCounterForeground topY={1295} />
            <svg
              width={EP01_WIDTH}
              height={EP01_HEIGHT}
              viewBox={`0 0 ${EP01_WIDTH} ${EP01_HEIGHT}`}
              style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
            >
              <OverShoulderMinsu
                side="left"
                holdingKitten
                breathOffset={Math.sin(frame * 0.08) * 3}
              />
            </svg>
          </>
        ) : null}

        {isCut3 ? (
          <>
            <svg
              width={EP01_WIDTH}
              height={EP01_HEIGHT}
              viewBox={`0 0 ${EP01_WIDTH} ${EP01_HEIGHT}`}
              style={{ position: "absolute", inset: 0 }}
            >
              <MinsuCharacter
                x={540}
                y={1210}
                scale={2.42}
                expression="confused"
                mouthOpen={minsuMouth}
                blinkProgress={0}
                headTiltDeg={-8}
                lookX={6}
                squashX={qSnap.scaleX}
                squashY={qSnap.scaleY}
                leftHand={{ x: -82, y: 95 }}
                rightHand={{ x: 82, y: 95 }}
                leftArmInFront
                rightArmInFront
              />
            </svg>
            <ComicSfxBadge
              text="?"
              x={775}
              y={715}
              color="#FDE047"
              rotateDeg={12}
              fontSize={92}
            />
          </>
        ) : null}

        {isCut4 ? (
          <svg
            width={EP01_WIDTH}
            height={EP01_HEIGHT}
            viewBox={`0 0 ${EP01_WIDTH} ${EP01_HEIGHT}`}
            style={{ position: "absolute", inset: 0 }}
          >
            <ClerkCharacter
              x={540}
              y={1235}
              scale={2.56}
              expression={
                frame >= 234 && frame <= 328 ? "speaking-calm" : "deadpan"
              }
              mouthOpen={clerkMouth}
              blinkProgress={clerkBlink}
              lookY={3}
              headTiltDeg={-2}
              leftHand={{ x: -115, y: 215 }}
              rightHand={{ x: 115, y: 215 }}
            />
          </svg>
        ) : null}
      </CameraRig>

      <EpisodeSubtitleOverlay sceneFrame={frame} cues={SCENE.cues} />
      <SceneAudioTrack cues={SCENE.cues} sfxEvents={SFX_EVENTS} />
    </AbsoluteFill>
  );
};
