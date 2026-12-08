import type React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { MinsuCharacter } from "../../ep01/characters/MinsuCharacter";
import { getAutoBlink } from "../../ep01/rig/ik2d";
import { snapSpring } from "../../ep01/rig/motion";
import { EP01_FONT_FAMILY, EP01_HEIGHT, EP01_PALETTE, EP01_SANS_FONT, EP01_WIDTH } from "../../ep01/theme";
import { CameraRig, ComicSfxBadge } from "../../ep01/ui/ComicEffects";
import { Ep02AudioTrack, type Ep02SfxEvent } from "../audio/Ep02AudioTrack";
import { DeskNightRoomBackground } from "../components/Ep02Visuals";
import { EP02_SCENES, getEp02MouthOpenAtFrame } from "../config/timeline";
import { Ep02SubtitleOverlay } from "../ui/Ep02SubtitleOverlay";

const SCENE = EP02_SCENES[6];

const SFX: readonly Ep02SfxEvent[] = [
  { id: "bgm4", src: "ep02/sfx/bgm_dawn_resolve.mp3", from: 0, durationInFrames: SCENE.durationInFrames, volume: 0.28, loop: true },
  { id: "close_tabs", src: "ep02/sfx/tab_close_sweep.mp3", from: 130, durationInFrames: 56, volume: 0.68 },
];

export const Ep02Scene07: React.FC = () => {
  const frame = useCurrentFrame();
  const mouthOpen = getEp02MouthOpenAtFrame(frame, SCENE.cues, "minsu");
  const blink = getAutoBlink(frame, "e02s07", 96);

  // 탭 42 -> 1개로 쭉 줄어들기!
  const remainingTabs =
    frame < 130
      ? 42
      : frame < 148
        ? 18
        : frame < 164
          ? 5
          : 1;

  const isOneLeft = remainingTabs === 1;
  const enterPressed = frame >= 220;
  const onePop = snapSpring(frame, 164, 30, "bouncy");
  const dawnMix = interpolate(frame, [160, 286], [0.1, 0.65], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill>
      <Ep02AudioTrack cues={SCENE.cues} sfxEvents={SFX} />

      <CameraRig frame={frame} zoom={interpolate(frame, [0, 170, 230], [1.0, 1.04, 1.1], { extrapolateRight: "clamp" })} shake={enterPressed && frame < 236 ? 0.28 : 0}>
        <DeskNightRoomBackground frame={frame} dawnMix={dawnMix} clockText="04:55 AM" />

        {/* 모니터: 42개 탭 닫히고 1개만 남기 */}
        <div
          style={{
            position: "absolute",
            left: 82,
            top: 298,
            width: 916,
            backgroundColor: isOneLeft ? "rgba(15, 23, 42, 0.94)" : "#0F172A",
            border: isOneLeft ? "6px solid #FACC15" : "5px solid #475569",
            borderRadius: 28,
            padding: "30px 36px",
            boxShadow: isOneLeft ? "0 20px 64px rgba(250,204,21,0.34)" : "0 16px 40px rgba(0,0,0,0.55)",
            display: "flex",
            flexDirection: "column",
            gap: 24,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ color: isOneLeft ? "#FEF08A" : "#94A3B8", fontFamily: EP01_SANS_FONT, fontWeight: 900, fontSize: 28 }}>
              {isOneLeft ? "✨ 불필요한 선택지 정리 완료" : "열린 브라우저 탭 정리 중…"}
            </span>
            <span
              style={{
                backgroundColor: isOneLeft ? "#10B981" : "#EF4444",
                color: "#FFFFFF",
                fontFamily: EP01_SANS_FONT,
                fontWeight: 900,
                fontSize: 26,
                padding: "8px 22px",
                borderRadius: 999,
              }}
            >
              남은 탭: {remainingTabs}개
            </span>
          </div>

          {isOneLeft ? (
            <div
              style={{
                backgroundColor: "rgba(250, 204, 21, 0.14)",
                border: "4px solid #FACC15",
                borderRadius: 22,
                padding: "30px 28px",
                textAlign: "center",
                scale: `${onePop}`,
              }}
            >
              <div style={{ color: "#FEF08A", fontFamily: EP01_SANS_FONT, fontWeight: 900, fontSize: 25 }}>
                ★ 오늘 내가 고른 단 하나의 도구
              </div>
              <div style={{ color: "#FFFFFF", fontFamily: EP01_FONT_FAMILY, fontSize: 48, marginTop: 10 }}>
                [ 나의 첫 영상 만들기 ]
              </div>
              <div
                style={{
                  marginTop: 22,
                  display: "inline-block",
                  backgroundColor: enterPressed ? "#10B981" : "#F59E0B",
                  color: "#0F172A",
                  fontFamily: EP01_SANS_FONT,
                  fontWeight: 900,
                  fontSize: 30,
                  padding: "14px 40px",
                  borderRadius: 16,
                  scale: enterPressed ? "0.94" : "1",
                }}
              >
                {enterPressed ? "실행 시작됨! ✓" : "지금 시작하기 [ ENTER ↵ ]"}
              </div>
            </div>
          ) : (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10, padding: "12px 0" }}>
              {Array.from({ length: Math.min(12, remainingTabs) }).map((_, i) => (
                <div
                  key={i}
                  style={{
                    backgroundColor: "#1E293B",
                    border: "2px solid #475569",
                    color: "#94A3B8",
                    fontFamily: EP01_SANS_FONT,
                    fontSize: 21,
                    padding: "10px 18px",
                    borderRadius: 12,
                  }}
                >
                  비교 탭 #{i + 1} ✕
                </div>
              ))}
            </div>
          )}
        </div>

        <svg width={EP01_WIDTH} height={EP01_HEIGHT} viewBox={`0 0 ${EP01_WIDTH} ${EP01_HEIGHT}`} style={{ position: "absolute", inset: 0 }}>
          <MinsuCharacter
            x={540}
            y={1145}
            scale={1.12}
            expression={isOneLeft ? "warm-smile" : "hesitant"}
            headTiltDeg={0}
            blinkProgress={blink}
            mouthOpen={mouthOpen}
            showLegs={false}
            leftHand={{ x: -95, y: 112 }}
            rightHand={enterPressed ? { x: 40, y: 120 } : { x: 95, y: 112 }}
            rightHandItem={enterPressed ? "fist" : "open"}
          />
          <g transform="translate(360, 1215)">
            <rect x={0} y={0} width={360} height={195} rx={18} fill="#F8FAFC" stroke={EP01_PALETTE.ink} strokeWidth={6} />
            <circle cx={180} cy={96} r={24} fill="#FACC15" opacity={isOneLeft ? 0.95 : 0.45} />
          </g>
        </svg>

        {enterPressed ? (
          <ComicSfxBadge text="탁! (엔터)" x={795} y={840} color="#6EE7B7" fontSize={58} rotateDeg={-5} />
        ) : null}
      </CameraRig>

      <Ep02SubtitleOverlay sceneFrame={frame} cues={SCENE.cues} />
    </AbsoluteFill>
  );
};
