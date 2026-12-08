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
import { ReceiptPrinterProp } from "../props/ReceiptPrinterProp";
import { getAutoBlink, getMouthOpenAtFrame } from "../rig/ik2d";
import { getSquashStretch, snapSpring } from "../rig/motion";
import { EP01_HEIGHT, EP01_PALETTE, EP01_WIDTH } from "../theme";
import { CameraRig, ComicSfxBadge, SpeedLines } from "../ui/ComicEffects";
import { EpisodeSubtitleOverlay } from "../ui/EpisodeSubtitleOverlay";
import { OverShoulderMinsu } from "../ui/OverShoulderForegrounds";

const SCENE = getSceneByNumber(5);

const SFX_EVENTS: readonly SfxEvent[] = [
  { id: "s05_bgm", src: "ep01/sfx/bgm_mystic_shop.mp3", from: 0, durationInFrames: 375, volume: 0.2, loop: true },
  { id: "s05_print", src: "ep01/sfx/receipt_printer.mp3", from: 10, durationInFrames: 132, volume: 0.56 },
  { id: "s05_outrage", src: "ep01/sfx/shock_hit.mp3", from: 142, durationInFrames: 48, volume: 0.52 },
];

/**
 * SCENE 05 (V3):
 * 5컷 리듬 편집으로 영수증 가독성과 고양이 리액션을 대폭 강화한다.
 * Cut 1 (0..58): 계산대 직원 단말기 출력 개시
 * Cut 2 (58..142): 대형 매크로 영수증 인서트 (커피 한 모금 / 포인트 20점)
 * Cut 3 (142..200): 민수 분노 "포인트까지 뺏어요?" 핏대 클로즈업
 * Cut 4 (200..308): 민수 OTS -> 직원 담담한 응대 후 아랫방향 시선 이동
 * Cut 5 (308..375): 후드 주머니 고양이 단독 리액션 컷 ("..?" 귀 쫑긋)
 */
export const Scene05: React.FC = () => {
  const frame = useCurrentFrame();
  const minsuMouth = getMouthOpenAtFrame(frame, SCENE.cues, "minsu");
  const clerkMouth = getMouthOpenAtFrame(frame, SCENE.cues, "clerk");
  const minsuBlink = getAutoBlink(frame, "s05-minsu", 94);
  const clerkBlink = getAutoBlink(frame, "s05-clerk", 110);
  const catBlink = getAutoBlink(frame, "s05-cat", 336);

  const isCut1 = frame < 58;
  const isCut2 = frame >= 58 && frame < 142;
  const isCut3 = frame >= 142 && frame < 200;
  const isCut4 = frame >= 200 && frame < 308;
  const isCut5 = frame >= 308;

  const outrageSquash = getSquashStretch(frame, 142, 0.16, 14);
  const badgePop = snapSpring(frame, 326, 30, "bouncy");
  const earPerk = interpolate(frame, [316, 332], [0, -14], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const cut5Zoom = isCut5
    ? interpolate(frame, [308, 375], [1.0, 1.1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 1.0;

  return (
    <AbsoluteFill style={{ backgroundColor: EP01_PALETTE.shopWallTop }}>
      <CameraRig
        frame={frame}
        zoom={cut5Zoom}
        shake={frame >= 144 && frame <= 178 ? 0.5 : 0}
      >
        {!isCut5 ? (
          <TimeShopInteriorBackground
            frame={frame}
            showSign={false}
            showWoodFloor={false}
          />
        ) : null}

        {/* Cut 1: 직원 단말기 출력 개시 */}
        {isCut1 ? (
          <>
            <svg
              width={EP01_WIDTH}
              height={EP01_HEIGHT}
              viewBox={`0 0 ${EP01_WIDTH} ${EP01_HEIGHT}`}
              style={{ position: "absolute", inset: 0 }}
            >
              <ClerkCharacter
                x={465}
                y={1095}
                scale={1.76}
                expression={frame >= 12 ? "glance-down" : "deadpan"}
                mouthOpen={clerkMouth}
                blinkProgress={clerkBlink}
                lookX={6}
                lookY={5}
                rightHand={{ x: 118, y: 122 }}
                rightGesture="open"
              />
            </svg>
            <ShopCounterForeground topY={1260} />
            <svg
              width={EP01_WIDTH}
              height={EP01_HEIGHT}
              viewBox={`0 0 ${EP01_WIDTH} ${EP01_HEIGHT}`}
              style={{ position: "absolute", inset: 0 }}
            >
              <ReceiptPrinterProp
                x={775}
                y={1245}
                scale={1.25}
                printProgress={interpolate(frame, [8, 58], [0.05, 0.42], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                })}
                frame={frame}
              />
            </svg>
          </>
        ) : null}

        {/* Cut 2: 대형 매크로 영수증 인서트 */}
        {isCut2 ? (
          <>
            <AbsoluteFill
              style={{
                backgroundColor: "rgba(9, 13, 22, 0.72)",
                pointerEvents: "none",
              }}
            />
            <MacroReceiptInsert
              frame={frame}
              startFrame={58}
              mode="printing"
              printProgress={interpolate(frame, [58, 136], [0.16, 0.98], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              })}
            />
          </>
        ) : null}

        {/* Cut 3: 민수 억울/분노 핏대 클로즈업 */}
        {isCut3 ? (
          <>
            <SpeedLines
              frame={frame}
              color="#FCA5A5"
              opacity={0.48}
              centerY={860}
            />
            <svg
              width={EP01_WIDTH}
              height={EP01_HEIGHT}
              viewBox={`0 0 ${EP01_WIDTH} ${EP01_HEIGHT}`}
              style={{ position: "absolute", inset: 0 }}
            >
              <MinsuCharacter
                x={540}
                y={1215}
                scale={2.36}
                squashX={outrageSquash.scaleX}
                squashY={outrageSquash.scaleY}
                expression="outraged"
                mouthOpen={minsuMouth}
                blinkProgress={minsuBlink}
                headTiltDeg={Math.sin(frame * 0.75) * 2.5}
                leftHand={{ x: -72, y: 112 }}
                rightHand={{ x: 72, y: 112 }}
                leftHandItem="fist"
                rightHandItem="fist"
                leftArmInFront
                rightArmInFront
                kittenInPocket={{ mood: "curious", blinkProgress: minsuBlink }}
              />
            </svg>
            <ComicSfxBadge
              text="어이없음!!"
              x={785}
              y={705}
              color="#FCA5A5"
              rotateDeg={-8}
              fontSize={70}
            />
          </>
        ) : null}

        {/* Cut 4: 민수 OTS -> 직원 응대 및 시선 이동 */}
        {isCut4 ? (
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
                  frame >= 268
                    ? "glance-down"
                    : frame >= 205 && frame <= 289
                      ? "speaking-calm"
                      : "deadpan"
                }
                mouthOpen={clerkMouth}
                blinkProgress={clerkBlink}
                lookX={frame >= 268 ? -10 : -5}
                lookY={frame >= 268 ? 9 : 0}
                headTiltDeg={frame >= 268 ? -5 : 0}
              />
            </svg>
            <ShopCounterForeground topY={1295} />
            <svg
              width={EP01_WIDTH}
              height={EP01_HEIGHT}
              viewBox={`0 0 ${EP01_WIDTH} ${EP01_HEIGHT}`}
              style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
            >
              <ReceiptPrinterProp
                x={880}
                y={1282}
                scale={1.06}
                printProgress={1}
                frame={frame}
              />
              <OverShoulderMinsu
                side="left"
                holdingKitten
                breathOffset={Math.sin(frame * 0.08) * 3}
              />
            </svg>
          </>
        ) : null}

        {/* Cut 5: 후드 주머니 고양이 단독 리액션 컷 */}
        {isCut5 ? (
          <>
            <svg
              width={EP01_WIDTH}
              height={EP01_HEIGHT}
              viewBox={`0 0 ${EP01_WIDTH} ${EP01_HEIGHT}`}
              style={{ position: "absolute", inset: 0 }}
            >
              {/* 회색 후드티 텍스처 클로즈업 배경 */}
              <rect
                x={0}
                y={0}
                width={EP01_WIDTH}
                height={EP01_HEIGHT}
                fill={EP01_PALETTE.minsuHoodie}
              />
              <path
                d="M 110 0 L 210 1920 M 870 0 L 970 1920"
                stroke={EP01_PALETTE.minsuHoodieShadow}
                strokeWidth={18}
                opacity={0.45}
              />
              {/* 캥거루 주머니 안쪽 어두운 그림자 */}
              <ellipse cx={540} cy={1120} rx={340} ry={130} fill="#374151" />
              {/* 고양이 단독 클로즈업 */}
              <KittenCharacter
                x={540}
                y={965}
                scale={4.15}
                mood="curious"
                pocketMode
                headTiltDeg={interpolate(frame, [312, 336], [0, 11], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                })}
                leftEarDeg={earPerk}
                rightEarDeg={-earPerk}
                blinkProgress={catBlink}
              />
              {/* 전경 후드 주머니 입구 덮개 */}
              <path
                d="M 180 1055 Q 540 1135 900 1055 L 980 1920 L 100 1920 Z"
                fill={EP01_PALETTE.minsuHoodieShadow}
                stroke={EP01_PALETTE.ink}
                strokeWidth={8}
              />
              <path
                d="M 210 1072 Q 540 1150 870 1072"
                fill="none"
                stroke="#9CA3AF"
                strokeWidth={5}
                strokeDasharray="16 14"
              />
            </svg>
            {frame >= 324 ? (
              <ComicSfxBadge
                text="..?"
                x={775}
                y={640}
                color="#FDE047"
                rotateDeg={10}
                scale={interpolate(badgePop, [0, 1], [0.5, 1])}
                fontSize={86}
              />
            ) : null}
          </>
        ) : null}
      </CameraRig>

      <EpisodeSubtitleOverlay sceneFrame={frame} cues={SCENE.cues} />
      <SceneAudioTrack cues={SCENE.cues} sfxEvents={SFX_EVENTS} />
    </AbsoluteFill>
  );
};
