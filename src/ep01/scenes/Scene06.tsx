import type React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { SceneAudioTrack, type SfxEvent } from "../audio/SceneAudioTrack";
import {
  ShopCounterForeground,
  TimeShopInteriorBackground,
} from "../backgrounds/TimeShopInteriorBackground";
import { ClerkCharacter } from "../characters/ClerkCharacter";
import { KittenCharacter } from "../characters/KittenCharacter";
import { MinsuCharacter } from "../characters/MinsuCharacter";
import { getSceneByNumber } from "../config/timeline";
import { MacroReceiptInsert } from "../props/MacroReceiptInsert";
import { getAutoBlink, getMouthOpenAtFrame } from "../rig/ik2d";
import { snapSpring } from "../rig/motion";
import { EP01_HEIGHT, EP01_PALETTE, EP01_WIDTH } from "../theme";
import { CameraRig, ComicSfxBadge } from "../ui/ComicEffects";
import { EpisodeSubtitleOverlay } from "../ui/EpisodeSubtitleOverlay";
import {
  OverShoulderClerk,
  OverShoulderMinsu,
} from "../ui/OverShoulderForegrounds";

const SCENE = getSceneByNumber(6);

const SFX_EVENTS: readonly SfxEvent[] = [
  { id: "s06_bgm", src: "ep01/sfx/bgm_mystic_shop.mp3", from: 0, durationInFrames: 320, volume: 0.18, loop: true },
  { id: "s06_shock", src: "ep01/sfx/shock_hit.mp3", from: 88, durationInFrames: 42, volume: 0.45 },
  { id: "s06_stamp", src: "ep01/sfx/kakao_ping.mp3", from: 184, durationInFrames: 24, volume: 0.42 },
];

/**
 * SCENE 06 (V3):
 * 고양이 반납 요구 장면을 4가지 시점(OTS -> 맞감싸기 CU -> 영수증 강조 매크로 -> 떨리는 고양이 인서트)으로 변주.
 */
export const Scene06: React.FC = () => {
  const frame = useCurrentFrame();
  const minsuMouth = getMouthOpenAtFrame(frame, SCENE.cues, "minsu");
  const clerkMouth = getMouthOpenAtFrame(frame, SCENE.cues, "clerk");
  const minsuBlink = getAutoBlink(frame, "s06-minsu", 86);
  const clerkBlink = getAutoBlink(frame, "s06-clerk", 112);

  const isCut1 = frame < 88;
  const isCut2 = frame >= 88 && frame < 166;
  const isCut3 = frame >= 166 && frame < 250;
  const isCut4 = frame >= 250;
  const isCatClose = frame >= 288;

  const badgePop = snapSpring(frame, 90, 30, "bouncy");
  const cut3Zoom = isCut3
    ? interpolate(frame, [166, 250], [1.0, 1.07], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 1.0;

  return (
    <AbsoluteFill style={{ backgroundColor: EP01_PALETTE.shopWallTop }}>
      <CameraRig
        frame={frame}
        zoom={isCatClose ? 1.06 : cut3Zoom}
        shake={frame >= 90 && frame <= 104 ? 0.35 : 0}
      >
        <TimeShopInteriorBackground
          frame={frame}
          showSign={false}
          showWoodFloor={false}
        />

        {/* Cut 1: 민수 OTS -> 직원이 주머니 속 고양이를 손으로 지목 */}
        {isCut1 ? (
          <>
            <svg
              width={EP01_WIDTH}
              height={EP01_HEIGHT}
              viewBox={`0 0 ${EP01_WIDTH} ${EP01_HEIGHT}`}
              style={{ position: "absolute", inset: 0 }}
            >
              <ClerkCharacter
                x={615}
                y={1140}
                scale={1.84}
                expression={
                  frame >= 12 && frame <= 84 ? "speaking-calm" : "glance-down"
                }
                mouthOpen={clerkMouth}
                blinkProgress={clerkBlink}
                lookX={-9}
                lookY={6}
                leftHand={{ x: -135, y: 24 }}
                leftGesture="point-side"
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
            {frame >= 60 ? (
              <ComicSfxBadge
                text="?!"
                x={270}
                y={1325}
                color="#FDE047"
                rotateDeg={-12}
                fontSize={64}
              />
            ) : null}
          </>
        ) : null}

        {/* Cut 2: 민수가 놀라 고양이를 품에 꼭 안는 클로즈업 + 직원 OTS */}
        {isCut2 ? (
          <>
            <svg
              width={EP01_WIDTH}
              height={EP01_HEIGHT}
              viewBox={`0 0 ${EP01_WIDTH} ${EP01_HEIGHT}`}
              style={{ position: "absolute", inset: 0 }}
            >
              <MinsuCharacter
                x={475}
                y={1235}
                scale={2.22}
                expression="panicked"
                mouthOpen={minsuMouth}
                blinkProgress={minsuBlink}
                headTiltDeg={-5}
                lookX={8}
                sweatDropProgress={interpolate(frame, [90, 160], [0.1, 0.85], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                })}
                holdKitten={{
                  mood: "scared",
                  blinkProgress: minsuBlink,
                  tailPhase: frame * 0.25,
                }}
              />
              <OverShoulderClerk
                side="right"
                breathOffset={Math.sin(frame * 0.08) * 3}
              />
            </svg>
            <ComicSfxBadge
              text="왜요?!"
              x={315}
              y={690}
              color="#FDE047"
              rotateDeg={-8}
              scale={interpolate(badgePop, [0, 1], [0.5, 1])}
              fontSize={74}
            />
          </>
        ) : null}

        {/* Cut 3: 매크로 영수증 '치즈 고양이 반납' 빨간 밑줄 하이라이트 */}
        {isCut3 ? (
          <>
            <AbsoluteFill
              style={{
                backgroundColor: "rgba(9, 13, 22, 0.72)",
                pointerEvents: "none",
              }}
            />
            <MacroReceiptInsert
              frame={frame}
              startFrame={166}
              stampFrame={184}
              mode="cat-highlight"
            />
          </>
        ) : null}

        {/* Cut 4a: 망설이는 민수 CU (250..288) */}
        {isCut4 && !isCatClose ? (
          <svg
            width={EP01_WIDTH}
            height={EP01_HEIGHT}
            viewBox={`0 0 ${EP01_WIDTH} ${EP01_HEIGHT}`}
            style={{ position: "absolute", inset: 0 }}
          >
            <MinsuCharacter
              x={540}
              y={1195}
              scale={2.28}
              expression="hesitant"
              mouthOpen={minsuMouth}
              blinkProgress={minsuBlink}
              headTiltDeg={-6}
              lookY={12}
              holdKitten={{
                mood: "scared",
                blinkProgress: minsuBlink,
                tailPhase: frame * 0.12,
              }}
            />
          </svg>
        ) : null}

        {/* Cut 4b: 겁에 질려 떠는 새끼 고양이 단독 리액션 인서트 (288..320) */}
        {isCatClose ? (
          <>
            <AbsoluteFill
              style={{
                backgroundColor: "#241B15",
                pointerEvents: "none",
              }}
            />
            <AbsoluteFill
              style={{
                background:
                  "radial-gradient(circle at 50% 48%, rgba(251,191,36,0.14) 0%, rgba(15,23,42,0.84) 78%)",
                pointerEvents: "none",
              }}
            />
            <svg
              width={EP01_WIDTH}
              height={EP01_HEIGHT}
              viewBox={`0 0 ${EP01_WIDTH} ${EP01_HEIGHT}`}
              style={{ position: "absolute", inset: 0 }}
            >
              {/* 품에 감싸 쥔 민수의 후드 팔 실루엣 */}
              <path
                d="M -20 1090 Q 540 1245 1100 1090 L 1100 1920 L -20 1920 Z"
                fill={EP01_PALETTE.minsuHoodie}
                stroke={EP01_PALETTE.ink}
                strokeWidth={10}
              />
              <KittenCharacter
                x={540}
                y={965}
                scale={3.95}
                mood="scared"
                shiverFrame={frame}
                shiverAmount={0.85}
                tailPhase={frame * 0.08}
                tailDroop={0.85}
                blinkProgress={getAutoBlink(frame, "s06-cat", 302)}
              />
            </svg>
            <ComicSfxBadge
              text="움찔!"
              x={835}
              y={675}
              color="#BAE6FD"
              rotateDeg={8}
              fontSize={66}
            />
          </>
        ) : null}
      </CameraRig>

      <EpisodeSubtitleOverlay sceneFrame={frame} cues={SCENE.cues} />
      <SceneAudioTrack cues={SCENE.cues} sfxEvents={SFX_EVENTS} />
    </AbsoluteFill>
  );
};
