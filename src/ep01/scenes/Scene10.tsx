import type React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { SceneAudioTrack, type SfxEvent } from "../audio/SceneAudioTrack";
import { RainyAlleyBackground } from "../backgrounds/RainyAlleyBackground";
import { MinsuCharacter } from "../characters/MinsuCharacter";
import { getSceneByNumber } from "../config/timeline";
import { getAutoBlink, getMouthOpenAtFrame } from "../rig/ik2d";
import { EP01_HEIGHT, EP01_PALETTE, EP01_WIDTH } from "../theme";
import {
  CameraRig,
  ComicSfxBadge,
  GloomLines,
} from "../ui/ComicEffects";
import { EpisodeSubtitleOverlay } from "../ui/EpisodeSubtitleOverlay";
import { KakaoMessengerCard } from "../ui/KakaoMessengerCard";

const SCENE = getSceneByNumber(10);

// 주의: frame 230~320 (90프레임 = 3.00초)는 완전 무음(-91 dB)을 유지하기 위해
// 모든 SFX durationInFrames 합산 종료 시각이 반드시 frame 229 이하가 되도록 배치한다.
const SFX_EVENTS: readonly SfxEvent[] = [
  { id: "s10_rain", src: "ep01/sfx/rain_alley.mp3", from: 0, durationInFrames: 220, volume: 0.22, loop: true },
  { id: "s10_ping1", src: "ep01/sfx/kakao_ping.mp3", from: 34, durationInFrames: 24, volume: 0.72 },
  { id: "s10_sparkle", src: "ep01/sfx/warm_sparkle.mp3", from: 82, durationInFrames: 42, volume: 0.5 },
  { id: "s10_ping2", src: "ep01/sfx/kakao_ping.mp3", from: 158, durationInFrames: 22, volume: 0.76 },
  { id: "s10_boom", src: "ep01/sfx/record_scratch_boom.mp3", from: 180, durationInFrames: 46, volume: 0.85 },
];

/**
 * SCENE 10 (V3):
 * 팀장 반전 메시지 가독성과 3초 무음 석화 코미디 타이밍을 극대화한 연출.
 * Beat 1 (0..80): 좋은 답장 카드 + 희망찬 기쁨 시작
 * Beat 2 (80..156): 민수 "어…? 진짜요?" 희망 가득 클로즈업
 * Beat 3 (156..230): 대형 카톡 카드 단독 확대 판독 타임 ("내일 아침 8시부터 3시간...")
 * Beat 4 (230..320 = 3.0초): UI 완전 소거 -> 민수 극화 석화 하드 컷 + 3초 절대 무음 (-91 dB)
 */
export const Scene10: React.FC = () => {
  const frame = useCurrentFrame();
  const minsuMouth = getMouthOpenAtFrame(frame, SCENE.cues, "minsu");
  const minsuBlink = getAutoBlink(frame, "s10-minsu", 90);

  const isBeat1 = frame < 80;
  const isBeat2 = frame >= 80 && frame < 156;
  const isBeat3 = frame >= 156 && frame < 230;
  const isFreezeCut = frame >= 230;

  // 3초 무음 석화 컷 고양이 깜빡임 (단 한 번 무표정 깜빡임)
  const freezeCatBlink =
    frame >= 272 && frame <= 278 ? 1 : 0;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: isFreezeCut ? "#090D16" : EP01_PALETTE.alleySkyTop,
      }}
    >
      <CameraRig
        frame={frame}
        zoom={
          isFreezeCut
            ? 1.0
            : isBeat2
              ? interpolate(frame, [80, 156], [1.0, 1.06], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                })
              : 1.0
        }
        shake={frame >= 180 && frame <= 198 ? 0.85 : 0}
      >
        {!isFreezeCut ? (
          <RainyAlleyBackground
            frame={frame}
            variant="alley-wall"
            rainIntensity={isBeat3 ? 0.25 : 0.42}
          />
        ) : null}

        {/* Beat 1: 긍정적 답장 도착 */}
        {isBeat1 ? (
          <>
            <div
              style={{
                position: "absolute",
                top: 230,
                left: 0,
                right: 0,
                display: "flex",
                justifyContent: "center",
              }}
            >
              <KakaoMessengerCard
                roomTitle="박 팀장님"
                width={930}
                frame={frame}
                isTypingBoss={frame >= 6 && frame < 34}
                bubbles={[
                  {
                    id: "s10-m0",
                    sender: "minsu",
                    text: "팀장님, 아까 말투는 죄송합니다. 하지만 회의 때문에 업무 시간이 부족한 건 사실입니다.",
                    appearFrame: 0,
                    currentFrame: frame,
                  },
                  {
                    id: "s10-b1",
                    sender: "boss",
                    senderName: "박 팀장",
                    text: "맞는 말이야. 회의 좀 줄여야지.",
                    appearFrame: 34,
                    currentFrame: frame,
                  },
                ]}
              />
            </div>

            <svg
              width={EP01_WIDTH}
              height={EP01_HEIGHT}
              viewBox={`0 0 ${EP01_WIDTH} ${EP01_HEIGHT}`}
              style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
            >
              <MinsuCharacter
                x={540}
                y={1495}
                scale={1.5}
                expression={frame >= 38 ? "hopeful-joy" : "tired"}
                blinkProgress={minsuBlink}
                leftHand={{ x: -75, y: 120 }}
                rightHand={{ x: 64, y: 82 }}
                leftHandItem="relaxed"
                rightHandItem="phone"
                rightArmInFront
                kittenInPocket={{ mood: "cozy", blinkProgress: minsuBlink }}
              />
            </svg>
          </>
        ) : null}

        {/* Beat 2: "어…? 진짜요?" 희망찬 클로즈업 */}
        {isBeat2 ? (
          <>
            <svg
              width={EP01_WIDTH}
              height={EP01_HEIGHT}
              viewBox={`0 0 ${EP01_WIDTH} ${EP01_HEIGHT}`}
              style={{ position: "absolute", inset: 0 }}
            >
              <circle cx={540} cy={780} r={430} fill="#FDE047" opacity={0.14} />
              <MinsuCharacter
                x={540}
                y={1210}
                scale={2.36}
                expression="hopeful-joy"
                mouthOpen={minsuMouth}
                blinkProgress={minsuBlink}
                headTiltDeg={4}
                leftHand={{ x: -85, y: 112 }}
                rightHand={{ x: 74, y: 84 }}
                leftHandItem="relaxed"
                rightHandItem="phone"
                rightArmInFront
                kittenInPocket={{ mood: "cozy", blinkProgress: minsuBlink }}
              />
            </svg>
            <ComicSfxBadge
              text="진짜?!"
              x={770}
              y={690}
              color="#FDE047"
              rotateDeg={9}
              fontSize={74}
            />
          </>
        ) : null}

        {/* Beat 3: 팀장의 두 번째 반전 메시지 확대 판독 타임 */}
        {isBeat3 ? (
          <>
            <AbsoluteFill
              style={{
                backgroundColor: "rgba(7, 11, 22, 0.78)",
                pointerEvents: "none",
              }}
            />
            <div
              style={{
                position: "absolute",
                top: 395,
                left: 0,
                right: 0,
                display: "flex",
                justifyContent: "center",
              }}
            >
              <KakaoMessengerCard
                roomTitle="박 팀장님"
                width={940}
                frame={frame}
                shakeX={
                  frame >= 180 && frame <= 198
                    ? Math.sin(frame * 2.9) * 16
                    : 0
                }
                bubbles={[
                  {
                    id: "s10-b1-ref",
                    sender: "boss",
                    senderName: "박 팀장",
                    text: "맞는 말이야. 회의 좀 줄여야지.",
                    appearFrame: 0,
                    currentFrame: frame,
                  },
                  {
                    id: "s10-b2-twist",
                    sender: "boss",
                    senderName: "박 팀장",
                    text: "내일 아침 8시부터 3시간 동안 회의 줄이는 방법 회의하자.",
                    appearFrame: 158,
                    currentFrame: frame,
                    highlightDanger: true,
                  },
                ]}
              />
            </div>
            {frame >= 158 && frame < 180 ? (
              <ComicSfxBadge
                text="띠링!"
                x={800}
                y={330}
                color="#FDE047"
                rotateDeg={10}
                fontSize={64}
              />
            ) : null}
            {frame >= 180 ? (
              <ComicSfxBadge
                text="충격!!"
                x={805}
                y={330}
                color="#EF4444"
                rotateDeg={-6}
                fontSize={76}
              />
            ) : null}
          </>
        ) : null}

        {/* Beat 4: 메신저·자막·음향 완전 소거 — 3.0초 절대 정적 석화 하드 컷 */}
        {isFreezeCut ? (
          <>
            <AbsoluteFill
              style={{
                background:
                  "radial-gradient(circle at 50% 44%, #1E293B 0%, #090D16 74%)",
              }}
            />
            {/* 완전 정적 고정을 위해 정적 빗살선 오버레이 */}
            <svg
              width={EP01_WIDTH}
              height={EP01_HEIGHT}
              viewBox={`0 0 ${EP01_WIDTH} ${EP01_HEIGHT}`}
              style={{ position: "absolute", inset: 0 }}
            >
              <MinsuCharacter
                x={540}
                y={1315}
                scale={2.95}
                expression="petrified"
                enableIdleMotion={false}
                blinkProgress={0}
                lookX={0}
                lookY={0}
                headTiltDeg={0}
                leftHand={{ x: -112, y: 176 }}
                rightHand={{ x: 112, y: 176 }}
                kittenInPocket={{
                  mood: "deadpan",
                  blinkProgress: freezeCatBlink,
                }}
              />
              {/* 정적 끝 직전, 반짝 눈빛 하이라이트 */}
              {frame >= 311 ? (
                <polygon
                  points="456,954 462,970 478,976 462,982 456,998 450,982 434,976 450,970"
                  fill="#FFFFFF"
                />
              ) : null}
            </svg>
            <GloomLines opacity={0.92} topY={640} />
          </>
        ) : null}
      </CameraRig>

      {/* Beat 4에서는 자막조차 없도록 큐 구간(84~157) 외에는 렌더링되지 않음 */}
      <EpisodeSubtitleOverlay sceneFrame={frame} cues={SCENE.cues} />
      <SceneAudioTrack cues={SCENE.cues} sfxEvents={SFX_EVENTS} />
    </AbsoluteFill>
  );
};
