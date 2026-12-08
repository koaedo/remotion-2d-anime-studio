import type React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { SceneAudioTrack, type SfxEvent } from "../audio/SceneAudioTrack";
import { RainyAlleyBackground } from "../backgrounds/RainyAlleyBackground";
import {
  SidePerspectiveCounter,
  TimeShopInteriorBackground,
} from "../backgrounds/TimeShopInteriorBackground";
import { ClerkCharacter } from "../characters/ClerkCharacter";
import { KittenCharacter } from "../characters/KittenCharacter";
import { MinsuCharacter } from "../characters/MinsuCharacter";
import { getSceneByNumber } from "../config/timeline";
import { getAutoBlink, getMouthOpenAtFrame } from "../rig/ik2d";
import { getSquashStretch, snapSpring } from "../rig/motion";
import { EP01_HEIGHT, EP01_PALETTE, EP01_WIDTH } from "../theme";
import { CameraRig, ComicSfxBadge, SpeedLines } from "../ui/ComicEffects";
import { EpisodeSubtitleOverlay } from "../ui/EpisodeSubtitleOverlay";

const SCENE = getSceneByNumber(1);

const SFX_EVENTS: readonly SfxEvent[] = [
  { id: "s01_rain", src: "ep01/sfx/rain_alley.mp3", from: 0, durationInFrames: 84, volume: 0.45, loop: true },
  { id: "s01_splash", src: "ep01/sfx/footstep_splash.mp3", from: 0, durationInFrames: 75, volume: 0.65 },
  { id: "s01_bell", src: "ep01/sfx/door_bell_open.mp3", from: 70, durationInFrames: 50, volume: 0.74 },
  { id: "s01_bgm", src: "ep01/sfx/bgm_mystic_shop.mp3", from: 78, durationInFrames: 122, volume: 0.16, loop: true },
];

/**
 * SCENE 01 (V2):
 * 1점 투시 밤골목을 측면 질주(side-run)로 뛰어와 SidePerspectiveCounter 마룻바닥에 급정거하는 민수.
 */
export const Scene01: React.FC = () => {
  const frame = useCurrentFrame();
  const isInside = frame >= 78;

  const minsuMouth = getMouthOpenAtFrame(frame, SCENE.cues, "minsu");
  const minsuBlink = getAutoBlink(frame, "s01-minsu", 85);
  const clerkBlink = getAutoBlink(frame, "s01-clerk", 110);
  const catBlink = getAutoBlink(frame, "s01-cat", 75);

  // 컷 1: 골목 3/4 측면 질주
  const runX = interpolate(frame, [0, 74], [140, 620], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.quad),
  });
  const runY = interpolate(frame, [0, 74], [1235, 1185], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const runScale = interpolate(frame, [0, 74], [1.14, 0.86], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // 컷 2: 가게 진입 스키드 급정거 + 스쿼시&스트레치
  const slideSpring = snapSpring(frame, 78, 30, "snappy");
  const slideX = interpolate(slideSpring, [0, 1], [-120, 275]);
  const squash = getSquashStretch(frame, 86, 0.14, 16);

  const insideZoom = interpolate(frame, [78, 130], [0.97, 1.04], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const doorFlash = interpolate(frame, [74, 79, 88], [0, 0.85, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const bellScale = snapSpring(frame, 80, 30, "bouncy");

  return (
    <AbsoluteFill style={{ backgroundColor: EP01_PALETTE.alleySkyTop }}>
      {!isInside ? (
        <CameraRig
          frame={frame}
          zoom={interpolate(frame, [0, 76], [1, 1.09], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
          panX={interpolate(frame, [0, 76], [20, -28], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
        >
          <RainyAlleyBackground frame={frame} variant="shop-front" timeBadgeText="밤 10:00" />
          <svg
            width={EP01_WIDTH}
            height={EP01_HEIGHT}
            viewBox={`0 0 ${EP01_WIDTH} ${EP01_HEIGHT}`}
            style={{ position: "absolute", inset: 0 }}
          >
            {/* 물 튀김 효과 */}
            {frame % 7 < 4 ? (
              <g transform={`translate(${runX - 30}, ${runY + 290})`} fill="#93C5FD" opacity={0.85}>
                <ellipse cx={-40} cy={0} rx={14} ry={6} />
                <ellipse cx={30} cy={-8} rx={11} ry={5} />
                <circle cx={-62} cy={-22} r={5} />
                <circle cx={48} cy={-26} r={4} />
              </g>
            ) : null}

            <MinsuCharacter
              x={runX}
              y={runY}
              scale={runScale}
              viewAngle="side-run"
              expression="panicked"
              locomotionMode="run"
              locomotionPhase={frame * 0.44}
              blinkProgress={minsuBlink}
              lookX={4}
              holdKitten={{
                mood: "scared",
                blinkProgress: catBlink,
                tailPhase: frame * 0.28,
                isWet: true,
              }}
            />
          </svg>
        </CameraRig>
      ) : (
        <CameraRig
          frame={frame}
          zoom={insideZoom}
          shake={frame >= 82 && frame <= 93 ? 0.5 : 0}
        >
          <TimeShopInteriorBackground frame={frame} />

          {/* 카운터 안쪽 직원 */}
          <svg
            width={EP01_WIDTH}
            height={EP01_HEIGHT}
            viewBox={`0 0 ${EP01_WIDTH} ${EP01_HEIGHT}`}
            style={{ position: "absolute", inset: 0 }}
          >
            <ClerkCharacter
              x={805}
              y={975}
              scale={1.16}
              expression="deadpan"
              lookX={-8}
              blinkProgress={clerkBlink}
              leftHand={{ x: -102, y: 155 }}
              rightHand={{ x: 102, y: 155 }}
            />
          </svg>

          {/* 측면 사선 원근 계산대 (우측 x=455~1080, 바닥선 y=1485) */}
          <SidePerspectiveCounter topY={1135} />

          {/* 카운터 왼쪽 실제 마룻바닥에 급정거한 민수 */}
          <svg
            width={EP01_WIDTH}
            height={EP01_HEIGHT}
            viewBox={`0 0 ${EP01_WIDTH} ${EP01_HEIGHT}`}
            style={{ position: "absolute", inset: 0 }}
          >
            <MinsuCharacter
              x={slideX}
              y={1170}
              scale={1.16}
              squashX={squash.scaleX}
              squashY={squash.scaleY}
              expression="panicked"
              mouthOpen={minsuMouth}
              blinkProgress={minsuBlink}
              lookX={9}
              lookY={-3}
              bodyLeanDeg={interpolate(slideSpring, [0, 1], [18, 7])}
              showLegs
              leftHand={{ x: -24, y: 92 }}
              rightHand={{
                x: 195,
                y: -2 + Math.sin(frame * 0.48) * 7,
              }}
              rightHandItem="phone"
              leftArmInFront
              rightArmInFront
            />
            <KittenCharacter
              x={slideX - 42}
              y={1232}
              scale={0.84}
              mood="scared"
              blinkProgress={catBlink}
              tailPhase={frame * 0.22}
              isWet
            />
          </svg>

          <SpeedLines
            frame={frame}
            color="#FDE68A"
            opacity={frame >= 82 && frame <= 145 ? 0.34 : 0}
            centerY={940}
          />
          {frame >= 80 && frame <= 118 ? (
            <ComicSfxBadge
              text="딸랑—!"
              x={215}
              y={455}
              color="#5EEAD4"
              scale={bellScale}
              fontSize={58}
            />
          ) : null}
        </CameraRig>
      )}

      {doorFlash > 0.01 ? (
        <AbsoluteFill style={{ backgroundColor: "#FEF9C3", opacity: doorFlash }} />
      ) : null}

      <EpisodeSubtitleOverlay sceneFrame={frame} cues={SCENE.cues} />
      <SceneAudioTrack cues={SCENE.cues} sfxEvents={SFX_EVENTS} />
    </AbsoluteFill>
  );
};
