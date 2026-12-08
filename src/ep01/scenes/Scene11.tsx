import type React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { SceneAudioTrack, type SfxEvent } from "../audio/SceneAudioTrack";
import { RainyAlleyBackground } from "../backgrounds/RainyAlleyBackground";
import { MinsuCharacter } from "../characters/MinsuCharacter";
import { getSceneByNumber } from "../config/timeline";
import { getAutoBlink, getMouthOpenAtFrame } from "../rig/ik2d";
import { getSquashStretch } from "../rig/motion";
import {
  EP01_FONT_FAMILY,
  EP01_HEIGHT,
  EP01_PALETTE,
  EP01_WIDTH,
} from "../theme";
import {
  CameraRig,
  ComicSfxBadge,
  GloomLines,
  SpeedLines,
} from "../ui/ComicEffects";
import { EpisodeSubtitleOverlay } from "../ui/EpisodeSubtitleOverlay";

const SCENE = getSceneByNumber(11);

// shutter_slam.mp3는 1.08초(32.4프레임)에 셔터 바닥 충격음('철컹')이 울리므로
// from=86 배치 시 frame 118.4에서 시각적 셔터 닫힘 완료(frame 118)와 정확히 동기화된다.
const SFX_EVENTS: readonly SfxEvent[] = [
  { id: "s11_rain", src: "ep01/sfx/rain_alley.mp3", from: 0, durationInFrames: 214, volume: 0.28, loop: true },
  { id: "s11_steps", src: "ep01/sfx/footstep_splash.mp3", from: 8, durationInFrames: 82, volume: 0.65 },
  { id: "s11_shutter", src: "ep01/sfx/shutter_slam.mp3", from: 86, durationInFrames: 55, volume: 0.88 },
  { id: "s11_despair", src: "ep01/sfx/shock_hit.mp3", from: 178, durationInFrames: 36, volume: 0.56 },
];

/**
 * SCENE 11 (V3):
 * 민수의 외침(102f)이 끝나자마자 '철컹' 셔터가 닫히는 개그 타이밍을 완벽히 맞추고,
 * 고양이 "야옹." 리액션 펀치 후 영혼 가출 절망 클로즈업으로 마무리한다.
 * Beat 1 (0..108): 민수 측면 질주 ("저기요! 지금부터 15분 환불해 주세요!!")
 * Beat 2 (108..148): 92~118f 셔터 급하강 + 118f '철컹!!' 정지 코미디 비트
 * Beat 3 (148..178): 줌인 — 포켓 고양이 무표정 "야옹."
 * Beat 4 (178..216): 민수 절망 익스트림 클로즈업 + 영혼 가출
 * Beat 5 (216..245): 암전 + END.
 */
export const Scene11: React.FC = () => {
  const frame = useCurrentFrame();
  const minsuMouth = getMouthOpenAtFrame(frame, SCENE.cues, "minsu");
  const catMeow = getMouthOpenAtFrame(frame, SCENE.cues, "cat");
  const minsuBlink = getAutoBlink(frame, "s11-minsu", 110);

  const isRunPhase = frame < 108;
  const isSkidFreeze = frame >= 108 && frame < 148;
  const isCatPunch = frame >= 148 && frame < 178;
  const isDespairCut = frame >= 178;

  // 민수 측면 질주 이동 & 착지 스쿼시
  const runX = interpolate(frame, [0, 108], [60, 445], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const skidSquash = getSquashStretch(frame, 118, 0.22, 14);

  // 92f에 내려오기 시작해 118f에 철컹 닫힘
  const shutterProgress = interpolate(frame, [92, 118], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.cubic),
  });
  const shopClosed = frame >= 114;

  // 화면 암전 (214..228f)
  const blackoutOpacity = interpolate(frame, [212, 226], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const endCardOpacity = interpolate(frame, [224, 234], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const cameraZoom = isCatPunch
    ? 1.56
    : isDespairCut
      ? interpolate(frame, [178, 214], [1.04, 1.18], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1.0;

  const cameraPanX = isCatPunch ? 78 : 0;
  const cameraPanY = isCatPunch ? -115 : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: EP01_PALETTE.alleySkyTop }}>
      <CameraRig
        frame={frame}
        zoom={cameraZoom}
        panX={cameraPanX}
        panY={cameraPanY}
        shake={frame >= 118 && frame <= 132 ? 0.92 : 0}
      >
        {!isDespairCut ? (
          <>
            <RainyAlleyBackground
              frame={frame}
              variant="shop-front"
              showShopExterior
              shopClosed={shopClosed}
              shutterProgress={shutterProgress}
              rainIntensity={1.08}
            />
            {isRunPhase ? (
              <SpeedLines frame={frame} color="#E0F2FE" opacity={0.42} centerY={1080} />
            ) : null}

            <svg
              width={EP01_WIDTH}
              height={EP01_HEIGHT}
              viewBox={`0 0 ${EP01_WIDTH} ${EP01_HEIGHT}`}
              style={{ position: "absolute", inset: 0 }}
            >
              <MinsuCharacter
                x={runX}
                y={1210}
                scale={1.34}
                viewAngle={isRunPhase ? "side-run" : "front"}
                locomotionMode={isRunPhase ? "run" : "idle"}
                locomotionPhase={frame * 0.42}
                expression={
                  isRunPhase
                    ? "scream"
                    : isSkidFreeze || isCatPunch
                      ? "petrified"
                      : "tired"
                }
                enableIdleMotion={!isSkidFreeze && !isCatPunch}
                mouthOpen={isRunPhase ? minsuMouth : 0}
                blinkProgress={isRunPhase ? 0 : minsuBlink}
                squashX={isRunPhase ? 1 : skidSquash.scaleX}
                squashY={isRunPhase ? 1 : skidSquash.scaleY}
                leftHand={{ x: -86, y: 158 }}
                rightHand={{ x: 86, y: 158 }}
                kittenInPocket={{
                  mood: isCatPunch ? "deadpan" : "curious",
                  meowOpen: catMeow,
                  blinkProgress: isCatPunch ? 0 : minsuBlink,
                }}
              />
            </svg>

            {frame >= 118 && frame <= 146 ? (
              <ComicSfxBadge
                text="철컹!!"
                x={730}
                y={740}
                color="#FDE047"
                rotateDeg={-10}
                fontSize={84}
              />
            ) : null}
          </>
        ) : (
          /* Beat 4: 절망 클로즈업 + 영혼 가출 */
          <>
            <RainyAlleyBackground
              frame={frame}
              variant="alley-wall"
              rainIntensity={1.15}
            />
            <AbsoluteFill
              style={{
                backgroundColor: "rgba(9, 13, 22, 0.56)",
                pointerEvents: "none",
              }}
            />
            <svg
              width={EP01_WIDTH}
              height={EP01_HEIGHT}
              viewBox={`0 0 ${EP01_WIDTH} ${EP01_HEIGHT}`}
              style={{ position: "absolute", inset: 0 }}
            >
              <MinsuCharacter
                x={540}
                y={1270}
                scale={2.48}
                expression="despair"
                blinkProgress={0}
                headTiltDeg={-4}
                soulFloatOffset={interpolate(frame, [178, 214], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                })}
                kittenInPocket={{ mood: "deadpan", blinkProgress: minsuBlink }}
              />
            </svg>
            <GloomLines opacity={0.9} topY={660} />
          </>
        )}
      </CameraRig>

      {/* Beat 5: 암전 & END 타이틀 카드 */}
      {blackoutOpacity > 0.01 ? (
        <AbsoluteFill
          style={{
            backgroundColor: "#05070E",
            opacity: blackoutOpacity,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 24,
          }}
        >
          <div
            style={{
              opacity: endCardOpacity,
              textAlign: "center",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 18,
            }}
          >
            <div
              style={{
                fontFamily: EP01_FONT_FAMILY,
                fontSize: 108,
                fontWeight: 900,
                color: EP01_PALETTE.shopNeonGold,
                letterSpacing: "0.14em",
              }}
            >
              END.
            </div>
            <div
              style={{
                fontFamily: EP01_FONT_FAMILY,
                fontSize: 34,
                fontWeight: 700,
                color: "#CBD5E1",
              }}
            >
              이상한 하루 EP.01 — 오늘을 반품하러 왔습니다
            </div>
          </div>
        </AbsoluteFill>
      ) : null}

      {blackoutOpacity < 0.5 ? (
        <EpisodeSubtitleOverlay sceneFrame={frame} cues={SCENE.cues} />
      ) : null}
      <SceneAudioTrack cues={SCENE.cues} sfxEvents={SFX_EVENTS} />
    </AbsoluteFill>
  );
};
