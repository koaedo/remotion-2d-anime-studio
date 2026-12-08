import type React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { SceneAudioTrack, type SfxEvent } from "../audio/SceneAudioTrack";
import {
  ShopCounterForeground,
  SidePerspectiveCounter,
  TimeShopInteriorBackground,
} from "../backgrounds/TimeShopInteriorBackground";
import { ClerkCharacter } from "../characters/ClerkCharacter";
import { MinsuCharacter } from "../characters/MinsuCharacter";
import { getSceneByNumber } from "../config/timeline";
import { getAutoBlink, getMouthOpenAtFrame } from "../rig/ik2d";
import { anticipateAndSnap, snapSpring } from "../rig/motion";
import { EP01_HEIGHT, EP01_PALETTE, EP01_WIDTH } from "../theme";
import { CameraRig, ComicSfxBadge } from "../ui/ComicEffects";
import { EpisodeSubtitleOverlay } from "../ui/EpisodeSubtitleOverlay";

const SCENE = getSceneByNumber(2);

const SFX_EVENTS: readonly SfxEvent[] = [
  { id: "s02_bgm", src: "ep01/sfx/bgm_mystic_shop.mp3", from: 0, durationInFrames: 260, volume: 0.17, loop: true },
  { id: "s02_bell_ding", src: "ep01/sfx/warm_sparkle.mp3", from: 175, durationInFrames: 55, volume: 0.28 },
];

/**
 * SCENE 02 (V2):
 * 세련된 작화의 직원 클로즈업 -> 민수 바스트업 리버스 샷 -> SidePerspectiveCounter 투샷(15분 안내).
 */
export const Scene02: React.FC = () => {
  const frame = useCurrentFrame();
  const minsuMouth = getMouthOpenAtFrame(frame, SCENE.cues, "minsu");
  const clerkMouth = getMouthOpenAtFrame(frame, SCENE.cues, "clerk");
  const minsuBlink = getAutoBlink(frame, "s02-minsu", 90);
  const clerkBlink = getAutoBlink(frame, "s02-clerk", 115);
  const catBlink = getAutoBlink(frame, "s02-cat", 80);

  const isCut1 = frame < 75;
  const isCut2 = frame >= 75 && frame < 175;

  const fingerRaise = anticipateAndSnap(frame, 175, 145, 16, 0.15);
  const qScale = snapSpring(frame, 77, 30, "bouncy");
  const badgeScale = snapSpring(frame, 182, 30, "bouncy");

  return (
    <AbsoluteFill style={{ backgroundColor: EP01_PALETTE.shopWallTop }}>
      {isCut1 ? (
        <CameraRig
          frame={frame}
          zoom={interpolate(frame, [0, 75], [1.14, 1.2], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
          panY={80}
        >
          <TimeShopInteriorBackground frame={frame} showSign={false} />
          <svg
            width={EP01_WIDTH}
            height={EP01_HEIGHT}
            viewBox={`0 0 ${EP01_WIDTH} ${EP01_HEIGHT}`}
            style={{ position: "absolute", inset: 0 }}
          >
            <ClerkCharacter
              x={540}
              y={880}
              scale={1.55}
              expression="deadpan"
              mouthOpen={clerkMouth}
              blinkProgress={clerkBlink}
              headTiltDeg={Math.sin(frame * 0.05) * 1.5}
              leftHand={{ x: -110, y: 170 }}
              rightHand={{ x: 110, y: 170 }}
            />
          </svg>
          <ShopCounterForeground topY={1140} />
        </CameraRig>
      ) : isCut2 ? (
        <CameraRig
          frame={frame}
          zoom={interpolate(frame, [75, 175], [1.06, 1.13], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
          panY={-20}
        >
          <TimeShopInteriorBackground frame={frame} showSign={false} />
          <svg
            width={EP01_WIDTH}
            height={EP01_HEIGHT}
            viewBox={`0 0 ${EP01_WIDTH} ${EP01_HEIGHT}`}
            style={{ position: "absolute", inset: 0 }}
          >
            {/* 다리 포함 전신 하단 연장하여 공중 부양감 제거 */}
            <MinsuCharacter
              x={520}
              y={1140}
              scale={1.5}
              expression="confused"
              mouthOpen={minsuMouth}
              blinkProgress={minsuBlink}
              headTiltDeg={interpolate(frame, [75, 92], [-4, 7], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
              lookX={4}
              showLegs
              holdKitten={{
                mood: "curious",
                blinkProgress: catBlink,
                tailPhase: frame * 0.18,
              }}
            />
          </svg>
          <ComicSfxBadge
            text="??"
            x={735}
            y={565}
            color="#5EEAD4"
            rotateDeg={12}
            scale={qScale}
            fontSize={86}
          />
        </CameraRig>
      ) : (
        <CameraRig
          frame={frame}
          zoom={interpolate(frame, [175, 260], [0.98, 1.03], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
        >
          <TimeShopInteriorBackground frame={frame} showSign />

          <svg
            width={EP01_WIDTH}
            height={EP01_HEIGHT}
            viewBox={`0 0 ${EP01_WIDTH} ${EP01_HEIGHT}`}
            style={{ position: "absolute", inset: 0 }}
          >
            <ClerkCharacter
              x={770}
              y={960}
              scale={1.24}
              expression="speaking-calm"
              mouthOpen={clerkMouth}
              blinkProgress={clerkBlink}
              lookX={-7}
              leftHand={{ x: -108, y: 165 }}
              rightHand={{ x: 112, y: fingerRaise }}
              rightGesture="point-one"
            />
          </svg>

          <SidePerspectiveCounter topY={1135} />

          <svg
            width={EP01_WIDTH}
            height={EP01_HEIGHT}
            viewBox={`0 0 ${EP01_WIDTH} ${EP01_HEIGHT}`}
            style={{ position: "absolute", inset: 0 }}
          >
            <MinsuCharacter
              x={265}
              y={1170}
              scale={1.16}
              expression="confused"
              blinkProgress={minsuBlink}
              lookX={9}
              lookY={-5}
              headTiltDeg={-4}
              showLegs
              holdKitten={{
                mood: "curious",
                blinkProgress: catBlink,
                tailPhase: frame * 0.2,
              }}
            />
            <g transform={`translate(925, 315) scale(${badgeScale})`}>
              <circle cx={0} cy={0} r={42} fill="#14182B" stroke="#5EEAD4" strokeWidth={4} />
              <text
                x={0}
                y={10}
                textAnchor="middle"
                fill="#5EEAD4"
                fontFamily="sans-serif"
                fontWeight="900"
                fontSize={30}
              >
                15m
              </text>
            </g>
          </svg>
        </CameraRig>
      )}

      <EpisodeSubtitleOverlay sceneFrame={frame} cues={SCENE.cues} />
      <SceneAudioTrack cues={SCENE.cues} sfxEvents={SFX_EVENTS} />
    </AbsoluteFill>
  );
};
