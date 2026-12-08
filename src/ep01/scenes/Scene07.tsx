import type React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { SceneAudioTrack, type SfxEvent } from "../audio/SceneAudioTrack";
import { RainyAlleyBackground } from "../backgrounds/RainyAlleyBackground";
import { TimeShopInteriorBackground } from "../backgrounds/TimeShopInteriorBackground";
import { KittenCharacter } from "../characters/KittenCharacter";
import { getSceneByNumber } from "../config/timeline";
import { ReverseClockOverlay } from "../props/ReverseClockOverlay";
import { getAutoBlink, getMouthOpenAtFrame } from "../rig/ik2d";
import { EP01_HEIGHT, EP01_PALETTE, EP01_STROKE, EP01_WIDTH } from "../theme";
import { CameraRig, FlashbackVignette } from "../ui/ComicEffects";
import { EpisodeSubtitleOverlay } from "../ui/EpisodeSubtitleOverlay";

const SCENE = getSceneByNumber(7);

const SFX_EVENTS: readonly SfxEvent[] = [
  { id: "s07_ripple", src: "ep01/sfx/flashback_ripple.mp3", from: 0, durationInFrames: 45, volume: 0.52 },
  { id: "s07_clock", src: "ep01/sfx/clock_rewind.mp3", from: 8, durationInFrames: 185, volume: 0.56 },
  { id: "s07_rain", src: "ep01/sfx/rain_alley.mp3", from: 90, durationInFrames: 255, volume: 0.36, loop: true },
];

/**
 * SCENE 07 (V3):
 * 시간 역행 회상: 민수의 우산·따뜻한 손길이 거꾸로 사라지며 빗속에 홀로 남는 새끼 고양이를 감정적으로 연출.
 */
export const Scene07: React.FC = () => {
  const frame = useCurrentFrame();
  const catMeow = getMouthOpenAtFrame(frame, SCENE.cues, "cat");
  const catBlink = getAutoBlink(frame, "s07-cat", 104);

  const isTransitionPhase = frame < 85;
  const alleyReveal = interpolate(frame, [28, 88], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  // 민수가 고양이를 감싸 안아주던 기억(우산+손+온기)이 118~185f 사이 역재생되며 서서히 사라짐
  const withdrawProgress = interpolate(frame, [118, 185], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const warmOpacity = interpolate(frame, [95, 178], [0.85, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const isWetPhase = frame >= 152;
  const reverseRain = frame < 192;

  const shiverAmount =
    frame >= 152
      ? interpolate(frame, [152, 238], [0.22, 1.0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;

  const cameraZoom =
    frame >= 195
      ? interpolate(frame, [195, 345], [1.02, 1.32], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.out(Easing.cubic),
        })
      : interpolate(frame, [0, 85], [1.0, 1.04], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

  const cameraPanY =
    frame >= 195
      ? interpolate(frame, [195, 345], [0, -110], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.out(Easing.cubic),
        })
      : 0;

  const clockProgress = interpolate(frame, [0, 192], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const clockOpacity = interpolate(frame, [0, 18, 175, 210], [0.2, 1, 0.9, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: EP01_PALETTE.alleySkyTop }}>
      <CameraRig frame={frame} zoom={cameraZoom} panY={cameraPanY}>
        {/* Act 1: 상점 인테리어에서 골목으로 회상 전환 */}
        {alleyReveal < 1 ? (
          <div style={{ position: "absolute", inset: 0, opacity: 1 - alleyReveal }}>
            <TimeShopInteriorBackground
              frame={Math.max(0, 60 - frame * 2)}
              showSign={false}
            />
          </div>
        ) : null}

        {/* Act 2 & 3: 비 오는 골목 구석 + 젖은 종이 상자 + 우산/손 철회 + 아기 고양이 */}
        {alleyReveal > 0 ? (
          <div style={{ position: "absolute", inset: 0, opacity: alleyReveal }}>
            <RainyAlleyBackground
              frame={frame}
              variant="box-corner"
              reverseRain={reverseRain}
              rainIntensity={isWetPhase ? 1.12 : 0.72}
            />

            {/* 따뜻한 기억의 황금빛 잔광 (우산이 물러나면 차가운 비로 전환) */}
            {warmOpacity > 0.02 ? (
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  background:
                    "radial-gradient(circle at 50% 62%, rgba(251,191,36,0.34) 0%, rgba(15,23,42,0) 68%)",
                  opacity: warmOpacity,
                  pointerEvents: "none",
                }}
              />
            ) : null}

            <svg
              width={EP01_WIDTH}
              height={EP01_HEIGHT}
              viewBox={`0 0 ${EP01_WIDTH} ${EP01_HEIGHT}`}
              style={{ position: "absolute", inset: 0 }}
            >
              {/* 젖은 종이 상자 */}
              <g transform="translate(540, 1275)">
                <ellipse cx={0} cy={130} rx={210} ry={34} fill="#070B14" opacity={0.62} />
                {/* 상자 안쪽 */}
                <polygon
                  points="-155,-45 155,-45 135,95 -135,95"
                  fill={isWetPhase ? "#5C4026" : "#785535"}
                  stroke={EP01_PALETTE.ink}
                  strokeWidth={EP01_STROKE.outer}
                  strokeLinejoin="round"
                />
                {/* 상자 좌우 날개 */}
                <polygon
                  points="-155,-45 -205,-10 -150,25 -135,-45"
                  fill={isWetPhase ? "#6D4C2F" : "#8D6642"}
                  stroke={EP01_PALETTE.ink}
                  strokeWidth={EP01_STROKE.inner}
                  strokeLinejoin="round"
                />
                <polygon
                  points="155,-45 205,-10 150,25 135,-45"
                  fill={isWetPhase ? "#6D4C2F" : "#8D6642"}
                  stroke={EP01_PALETTE.ink}
                  strokeWidth={EP01_STROKE.inner}
                  strokeLinejoin="round"
                />
              </g>

              {/* 새끼 고양이 */}
              <KittenCharacter
                x={540}
                y={1235}
                scale={1.45}
                mood={isWetPhase ? "scared" : "curious"}
                isWet={isWetPhase}
                tailDroop={isWetPhase ? 0.9 : 0.25}
                tailPhase={frame * 0.14}
                shiverFrame={frame}
                shiverAmount={shiverAmount}
                blinkProgress={catBlink}
                meowOpen={catMeow}
              />

              {/* 상자 앞면(고양이 하체를 자연스럽게 가림) */}
              <g transform="translate(540, 1275)">
                <rect
                  x={-148}
                  y={-8}
                  width={296}
                  height={118}
                  rx={6}
                  fill={isWetPhase ? "#714E30" : "#966E49"}
                  stroke={EP01_PALETTE.ink}
                  strokeWidth={EP01_STROKE.outer}
                />
                {/* 상자 앞 젖은 얼룩 */}
                {isWetPhase ? (
                  <path
                    d="M -110 -6 Q -70 28 -35 -6 M 20 -6 Q 65 36 115 -6"
                    fill="#4A321F"
                    opacity={0.72}
                  />
                ) : null}
              </g>

              {/* 시간이 거꾸로 돌아가며 물러나는 민수의 손과 우산 (V3 감정 핵심 디테일) */}
              {withdrawProgress < 0.98 ? (
                <g
                  transform={`translate(${-withdrawProgress * 220}, ${-withdrawProgress * 190})`}
                  opacity={1 - withdrawProgress}
                >
                  {/* 고양이 위로 비를 가려주던 우산 */}
                  <g transform="translate(390, 910) rotate(-14)">
                    <path
                      d="M -210 20 C -170 -110, 170 -110, 210 20 Q 140 0, 70 20 Q 0 0, -70 20 Q -140 0, -210 20 Z"
                      fill="#1E293B"
                      stroke={EP01_PALETTE.ink}
                      strokeWidth={EP01_STROKE.outer}
                      strokeLinejoin="round"
                    />
                    <path
                      d="M -135 -48 C -65 -88, 65 -88, 135 -48"
                      fill="none"
                      stroke="#64748B"
                      strokeWidth={5}
                      strokeLinecap="round"
                    />
                    <line
                      x1={0}
                      y1={14}
                      x2={0}
                      y2={195}
                      stroke={EP01_PALETTE.ink}
                      strokeWidth={8}
                      strokeLinecap="round"
                    />
                  </g>

                  {/* 고양이를 들어 올리려다 거꾸로 물러나는 회색 후드 소매 + 다정한 손가락 */}
                  <g transform="translate(215, 1130) rotate(-10)">
                    <path
                      d="M -220 -30 L 112 6 L 108 66 L -220 46 Z"
                      fill={EP01_PALETTE.minsuHoodie}
                      stroke={EP01_PALETTE.ink}
                      strokeWidth={EP01_STROKE.outer}
                      strokeLinejoin="round"
                    />
                    <rect
                      x={94}
                      y={4}
                      width={24}
                      height={64}
                      rx={8}
                      fill={EP01_PALETTE.minsuHoodieShadow}
                      stroke={EP01_PALETTE.ink}
                      strokeWidth={EP01_STROKE.inner}
                    />
                    <path
                      d="M 116 6 C 146 -8, 174 -4, 178 12 C 194 14, 198 30, 184 36 C 190 48, 178 58, 158 58 C 144 64, 124 62, 112 60 Z"
                      fill={EP01_PALETTE.minsuSkin}
                      stroke={EP01_PALETTE.ink}
                      strokeWidth={EP01_STROKE.outer}
                      strokeLinejoin="round"
                    />
                    <path
                      d="M 148 16 L 176 18 M 148 34 L 182 35 M 144 49 L 172 50"
                      stroke={EP01_PALETTE.ink}
                      strokeWidth={3}
                      strokeLinecap="round"
                    />
                  </g>
                </g>
              ) : null}
            </svg>
          </div>
        ) : null}

        {/* 시간 역행 대형 시계 오버레이 */}
        {clockOpacity > 0.02 ? (
          <svg
            width={EP01_WIDTH}
            height={EP01_HEIGHT}
            viewBox={`0 0 ${EP01_WIDTH} ${EP01_HEIGHT}`}
            style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
          >
            <ReverseClockOverlay
              x={540}
              y={isTransitionPhase ? 880 : 495}
              scale={isTransitionPhase ? 1.08 : 0.72}
              progress={clockProgress}
              opacity={clockOpacity}
            />
          </svg>
        ) : null}
      </CameraRig>

      {/* 차가운 빗속 고립 비네트 */}
      {isWetPhase ? (
        <AbsoluteFill
          style={{
            boxShadow: "inset 0 0 180px rgba(7, 11, 22, 0.78)",
            pointerEvents: "none",
          }}
        />
      ) : null}

      <FlashbackVignette
        label={isTransitionPhase ? "시간 역행 중" : "21:54 · 그날의 골목"}
        color={isWetPhase ? "#93C5FD" : "#5EEAD4"}
      />
      <EpisodeSubtitleOverlay sceneFrame={frame} cues={SCENE.cues} />
      <SceneAudioTrack cues={SCENE.cues} sfxEvents={SFX_EVENTS} />
    </AbsoluteFill>
  );
};
