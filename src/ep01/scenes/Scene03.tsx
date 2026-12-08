import type React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { SceneAudioTrack, type SfxEvent } from "../audio/SceneAudioTrack";
import { RainyAlleyBackground } from "../backgrounds/RainyAlleyBackground";
import { MinsuCharacter } from "../characters/MinsuCharacter";
import { getSceneByNumber } from "../config/timeline";
import { getAutoBlink, getMouthOpenAtFrame } from "../rig/ik2d";
import { getSquashStretch } from "../rig/motion";
import { EP01_FONT_FAMILY, EP01_HEIGHT, EP01_PALETTE, EP01_WIDTH } from "../theme";
import {
  CameraRig,
  ComicSfxBadge,
  FlashbackVignette,
  SpeedLines,
} from "../ui/ComicEffects";
import { EpisodeSubtitleOverlay } from "../ui/EpisodeSubtitleOverlay";
import { KakaoMessengerCard } from "../ui/KakaoMessengerCard";

const SCENE = getSceneByNumber(3);

const SFX_EVENTS: readonly SfxEvent[] = [
  { id: "s03_ripple", src: "ep01/sfx/flashback_ripple.mp3", from: 0, durationInFrames: 38, volume: 0.5 },
  { id: "s03_rain", src: "ep01/sfx/rain_alley.mp3", from: 0, durationInFrames: 320, volume: 0.25, loop: true },
  { id: "s03_typing", src: "ep01/sfx/phone_typing.mp3", from: 18, durationInFrames: 55, volume: 0.6 },
  { id: "s03_send", src: "ep01/sfx/kakao_send.mp3", from: 74, durationInFrames: 18, volume: 0.72 },
  { id: "s03_ping", src: "ep01/sfx/kakao_ping.mp3", from: 152, durationInFrames: 25, volume: 0.78 },
  { id: "s03_shock", src: "ep01/sfx/shock_hit.mp3", from: 156, durationInFrames: 60, volume: 0.78 },
];

/**
 * SCENE 03 (V2):
 * 전경 팔 외곽선으로 선명히 폰을 쥔 민수와 하관 붕괴·지진 동공 'scream' 절규.
 */
export const Scene03: React.FC = () => {
  const frame = useCurrentFrame();
  const minsuMouth = getMouthOpenAtFrame(frame, SCENE.cues, "minsu");
  const minsuBlink = getAutoBlink(frame, "s03-minsu", 84);

  const isCut3 = frame >= 200;
  const typingProgress = interpolate(frame, [16, 70], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const unreadVal = Math.max(
    0,
    Math.round(interpolate(frame, [95, 120], [12, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }))
  );
  const unreadLabel =
    frame >= 74 && frame < 118
      ? unreadVal > 0
        ? `읽음 ${12 - unreadVal}`
        : "읽음 12"
      : frame >= 118
        ? "읽음 12 (전원 확인)"
        : undefined;

  const lightningFlash =
    (frame >= 156 && frame <= 162) || (frame >= 202 && frame <= 207) ? 0.55 : 0;
  const shakePower =
    frame >= 156 && frame <= 174 ? 0.9 : frame >= 204 && frame <= 260 ? 0.65 : 0;

  const screamSquash = getSquashStretch(frame, 202, 0.18, 14);

  return (
    <AbsoluteFill style={{ backgroundColor: EP01_PALETTE.alleySkyTop }}>
      <CameraRig
        frame={frame}
        zoom={
          isCut3
            ? interpolate(frame, [200, 230], [1.02, 1.14], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: Easing.out(Easing.cubic),
              })
            : 1
        }
        shake={shakePower}
      >
        <RainyAlleyBackground frame={frame} variant="alley-wall" rainIntensity={0.85} />

        {!isCut3 ? (
          <>
            <div
              style={{
                position: "absolute",
                top: 195,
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
                typingProgress={frame < 74 ? typingProgress : 0}
                draftText={
                  frame < 74
                    ? "팀장님, 회의 좀 그만하시면 안 돼요? 일 좀 합시다!"
                    : ""
                }
                isTypingBoss={frame >= 124 && frame < 152}
                shakeX={frame >= 152 && frame <= 166 ? Math.sin(frame * 2.5) * 14 : 0}
                bubbles={[
                  {
                    id: "m-err",
                    sender: "minsu",
                    text: "팀장님, 회의 좀 그만하시면 안 돼요? 일 좀 합시다!",
                    unreadLabel,
                    appearFrame: 74,
                    currentFrame: frame,
                    highlightDanger: frame >= 90,
                  },
                  {
                    id: "b-reply",
                    sender: "boss",
                    senderName: "박 팀장",
                    text: "내일 얘기하자.",
                    appearFrame: 152,
                    currentFrame: frame,
                    highlightDanger: true,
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
                y={1310}
                scale={1.32}
                expression={
                  frame < 88 ? "tired" : frame < 154 ? "panicked" : "petrified"
                }
                blinkProgress={minsuBlink}
                lookY={frame < 95 ? 5 : 2}
                headTiltDeg={frame >= 154 ? -6 : 4}
                leftHand={{ x: -24, y: 84 + Math.sin(frame * 0.9) * (frame < 74 ? 5 : 0) }}
                rightHand={{ x: 48, y: 74 + Math.cos(frame * 1.1) * (frame < 74 ? 6 : 0) }}
                leftHandItem="relaxed"
                rightHandItem="phone"
                leftArmInFront
                rightArmInFront
                sweatDropProgress={
                  frame >= 95
                    ? interpolate(frame, [95, 195], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
                    : 0
                }
              />
            </svg>

            {frame >= 154 && frame <= 198 ? (
              <ComicSfxBadge text="두둥!!" x={820} y={895} color="#EF4444" rotateDeg={8} fontSize={82} />
            ) : null}
          </>
        ) : (
          <>
            <SpeedLines frame={frame} color="#FCA5A5" opacity={0.62} centerY={860} />
            <svg
              width={EP01_WIDTH}
              height={EP01_HEIGHT}
              viewBox={`0 0 ${EP01_WIDTH} ${EP01_HEIGHT}`}
              style={{ position: "absolute", inset: 0 }}
            >
              <MinsuCharacter
                x={540}
                y={1315}
                scale={1.82}
                squashX={screamSquash.scaleX}
                squashY={screamSquash.scaleY}
                expression="scream"
                mouthOpen={minsuMouth}
                blinkProgress={0}
                headTiltDeg={Math.sin(frame * 0.85) * 4}
                showLegs
                leftHand={{ x: -104, y: -115 + Math.sin(frame * 0.9) * 8 }}
                rightHand={{ x: 104, y: -115 - Math.sin(frame * 0.9) * 8 }}
                leftHandItem="spread"
                rightHandItem="spread"
                leftArmInFront
                rightArmInFront
              />
            </svg>
            <div
              style={{
                position: "absolute",
                top: 270,
                left: 0,
                right: 0,
                display: "flex",
                justifyContent: "center",
              }}
            >
              <div
                style={{
                  width: 840,
                  backgroundColor: "rgba(127, 29, 29, 0.94)",
                  border: `6px solid ${EP01_PALETTE.ink}`,
                  borderRadius: 28,
                  padding: "24px 32px",
                  boxShadow: "0 16px 40px rgba(0, 0, 0, 0.6)",
                  display: "flex",
                  flexDirection: "column",
                  gap: 12,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 16,
                  }}
                >
                  <span
                    style={{
                      fontFamily: EP01_FONT_FAMILY,
                      fontSize: 32,
                      fontWeight: 900,
                      color: "#FEF08A",
                    }}
                  >
                    마케팅1팀 공지방
                  </span>
                  <span
                    style={{
                      backgroundColor: "#FEF08A",
                      color: "#991B1B",
                      fontFamily: EP01_FONT_FAMILY,
                      fontSize: 28,
                      fontWeight: 900,
                      padding: "4px 16px",
                      borderRadius: 14,
                      border: `3px solid ${EP01_PALETTE.ink}`,
                    }}
                  >
                    읽음 12
                  </span>
                </div>
                <div
                  style={{
                    backgroundColor: "#FFFFFF",
                    border: `4px solid ${EP01_PALETTE.ink}`,
                    borderRadius: 20,
                    padding: "16px 24px",
                    fontFamily: EP01_FONT_FAMILY,
                    fontSize: 40,
                    fontWeight: 900,
                    color: EP01_PALETTE.ink,
                    textAlign: "center",
                  }}
                >
                  박 팀장: &ldquo;내일 얘기하자.&rdquo;
                </div>
              </div>
            </div>
            <ComicSfxBadge text="아아악!!" x={810} y={680} color="#FDE047" rotateDeg={-10} fontSize={74} />
          </>
        )}
      </CameraRig>

      {lightningFlash > 0 ? (
        <AbsoluteFill style={{ backgroundColor: "#FFFFFF", opacity: lightningFlash }} />
      ) : null}

      <FlashbackVignette label="7분 전 · 21:53" color="#5EEAD4" />
      <EpisodeSubtitleOverlay sceneFrame={frame} cues={SCENE.cues} />
      <SceneAudioTrack cues={SCENE.cues} sfxEvents={SFX_EVENTS} />
    </AbsoluteFill>
  );
};
