import type React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { SceneAudioTrack, type SfxEvent } from "../audio/SceneAudioTrack";
import { RainyAlleyBackground } from "../backgrounds/RainyAlleyBackground";
import { MinsuCharacter } from "../characters/MinsuCharacter";
import { getSceneByNumber } from "../config/timeline";
import { getAutoBlink, getMouthOpenAtFrame } from "../rig/ik2d";
import { EP01_HEIGHT, EP01_PALETTE, EP01_WIDTH } from "../theme";
import { CameraRig } from "../ui/ComicEffects";
import { EpisodeSubtitleOverlay } from "../ui/EpisodeSubtitleOverlay";
import { KakaoMessengerCard } from "../ui/KakaoMessengerCard";

const SCENE = getSceneByNumber(9);

const APOLOGY_TEXT =
  "팀장님, 아까 말투는 죄송합니다. 하지만 회의 때문에 업무 시간이 부족한 건 사실입니다.";

const SFX_EVENTS: readonly SfxEvent[] = [
  { id: "s09_rain", src: "ep01/sfx/rain_alley.mp3", from: 0, durationInFrames: 320, volume: 0.22, loop: true },
  { id: "s09_typing", src: "ep01/sfx/phone_typing.mp3", from: 24, durationInFrames: 120, volume: 0.45, loop: true },
  { id: "s09_send", src: "ep01/sfx/kakao_send.mp3", from: 162, durationInFrames: 18, volume: 0.72 },
];

/**
 * SCENE 09 (V2):
 * 전경 소매 외곽선이 선명한 폰 파지 + 고양이 머리를 쓰다듬으며 안도의 한숨을 쉬는 민수.
 */
export const Scene09: React.FC = () => {
  const frame = useCurrentFrame();
  const minsuMouth = getMouthOpenAtFrame(frame, SCENE.cues, "minsu");
  const minsuBlink = getAutoBlink(frame, "s09-minsu", 88);
  const catBlink = getAutoBlink(frame, "s09-cat", 76);

  const isCut2 = frame >= 195;
  const typingProgress = interpolate(frame, [20, 152], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const walkInX = interpolate(frame, [0, 42], [650, 445], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const isWalking = frame < 42;

  const sighOpacity =
    frame >= 205 && frame <= 265 ? Math.sin(((frame - 205) / 60) * Math.PI) : 0;
  const sighOffset = Math.max(0, frame - 205) * 1.4;

  return (
    <AbsoluteFill style={{ backgroundColor: EP01_PALETTE.alleySkyTop }}>
      <CameraRig
        frame={frame}
        zoom={
          isCut2
            ? interpolate(frame, [195, 320], [1.1, 1.2], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
            : 1.02
        }
        panY={isCut2 ? -25 : 0}
      >
        <RainyAlleyBackground frame={frame} variant="shop-front" rainIntensity={0.35} timeBadgeText="22:02 · 가게 앞" />

        {!isCut2 ? (
          <>
            <div
              style={{
                position: "absolute",
                top: 190,
                left: 0,
                right: 0,
                display: "flex",
                justifyContent: "center",
              }}
            >
              <KakaoMessengerCard
                roomTitle="마케팅1팀 공지방"
                memberCount={13}
                width={900}
                frame={frame}
                draftText={frame < 162 ? APOLOGY_TEXT : ""}
                typingProgress={frame < 162 ? typingProgress : 0}
                bubbles={[
                  {
                    id: "prev-boss",
                    sender: "boss",
                    senderName: "박 팀장",
                    text: "내일 얘기하자.",
                    appearFrame: 0,
                    currentFrame: frame,
                  },
                  {
                    id: "m-apology",
                    sender: "minsu",
                    text: APOLOGY_TEXT,
                    unreadCount: 12,
                    appearFrame: 162,
                    currentFrame: frame,
                  },
                ]}
              />
            </div>

            <svg
              width={EP01_WIDTH}
              height={EP01_HEIGHT}
              viewBox={`0 0 ${EP01_WIDTH} ${EP01_HEIGHT}`}
              style={{ position: "absolute", inset: 0 }}
            >
              <MinsuCharacter
                x={walkInX}
                y={1320}
                scale={1.25}
                expression={frame >= 162 ? "relieved" : "tired"}
                blinkProgress={minsuBlink}
                locomotionMode={isWalking ? "walk" : "idle"}
                locomotionPhase={frame * 0.25}
                lookY={5}
                leftHand={{ x: -34, y: 78 + Math.sin(frame * 0.8) * (frame < 162 ? 4 : 0) }}
                rightHand={{ x: 54, y: 66 + Math.cos(frame * 0.9) * (frame < 162 ? 5 : 0) }}
                leftHandItem="relaxed"
                rightHandItem="phone"
                leftArmInFront
                rightArmInFront
                kittenInPocket={{
                  mood: "cozy",
                  blinkProgress: catBlink,
                }}
              />
            </svg>
          </>
        ) : (
          <svg
            width={EP01_WIDTH}
            height={EP01_HEIGHT}
            viewBox={`0 0 ${EP01_WIDTH} ${EP01_HEIGHT}`}
            style={{ position: "absolute", inset: 0 }}
          >
            <MinsuCharacter
              x={480}
              y={1190}
              scale={1.52}
              expression="relieved"
              mouthOpen={minsuMouth}
              blinkProgress={minsuBlink}
              headTiltDeg={-5}
              lookY={-4}
              showLegs
              leftHand={{ x: -95, y: 155 }}
              rightHand={{ x: 26, y: 42 + Math.sin(frame * 0.16) * 7 }}
              rightHandItem="relaxed"
              rightArmInFront
              kittenInPocket={{
                mood: "cozy",
                blinkProgress: catBlink,
              }}
            />
            {sighOpacity > 0.02 ? (
              <g
                transform={`translate(${545 + sighOffset * 0.7}, ${1030 - sighOffset})`}
                opacity={sighOpacity * 0.78}
              >
                <ellipse cx={0} cy={0} rx={26} ry={16} fill="#E2E8F0" />
                <ellipse cx={26} cy={-12} rx={36} ry={20} fill="#F1F5F9" />
              </g>
            ) : null}
          </svg>
        )}
      </CameraRig>

      <EpisodeSubtitleOverlay sceneFrame={frame} cues={SCENE.cues} />
      <SceneAudioTrack cues={SCENE.cues} sfxEvents={SFX_EVENTS} />
    </AbsoluteFill>
  );
};
