import type React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { MinsuCharacter } from "../../ep01/characters/MinsuCharacter";
import { getAutoBlink } from "../../ep01/rig/ik2d";
import { snapSpring } from "../../ep01/rig/motion";
import { EP01_FONT_FAMILY, EP01_HEIGHT, EP01_PALETTE, EP01_SANS_FONT, EP01_WIDTH } from "../../ep01/theme";
import { CameraRig, ComicSfxBadge, GloomLines } from "../../ep01/ui/ComicEffects";
import { Ep02AudioTrack, type Ep02SfxEvent } from "../audio/Ep02AudioTrack";
import { DeskNightRoomBackground } from "../components/Ep02Visuals";
import { EP02_SCENES, getEp02MouthOpenAtFrame } from "../config/timeline";
import { Ep02SubtitleOverlay } from "../ui/Ep02SubtitleOverlay";

const SCENE = EP02_SCENES[1];

const SFX: readonly Ep02SfxEvent[] = [
  { id: "bgm1", src: "ep02/sfx/bgm_late_night_comic.mp3", from: 0, durationInFrames: SCENE.durationInFrames, volume: 0.2, loop: true },
  { id: "clock", src: "ep02/sfx/clock_tick_4am.mp3", from: 0, durationInFrames: 90, volume: 0.52 },
  { id: "stamp", src: "ep02/sfx/fact_punch_stamp.mp3", from: 225, durationInFrames: 25, volume: 0.55 },
];

export const Ep02Scene02: React.FC = () => {
  const frame = useCurrentFrame();
  const mouthOpen = getEp02MouthOpenAtFrame(frame, SCENE.cues, "minsu");
  const blink = getAutoBlink(frame, "e02s02", 70);

  // 시계 시간: 02:00 AM -> 04:48 AM 급속 경과!
  const clockStep = interpolate(frame, [0, 85], [120, 288], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const hh = String(Math.floor(clockStep / 60)).padStart(2, "0");
  const mm = String(Math.floor(clockStep % 60)).padStart(2, "0");
  const clockText = `${hh}:${mm} AM`;

  const toolZoom = interpolate(frame, [65, 130], [0.96, 1.04], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const stampPop = snapSpring(frame, 225, 30, "bouncy");
  const slumpY = interpolate(frame, [140, 200], [0, 38], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill>
      <Ep02AudioTrack cues={SCENE.cues} sfxEvents={SFX} />

      <CameraRig frame={frame} zoom={frame < 138 ? 1.02 : 1.08} panY={frame < 138 ? 0 : -40}>
        <DeskNightRoomBackground frame={frame} dawnMix={0} clockText={clockText} />

        {frame > 135 ? <GloomLines opacity={0.45} xCenter={540} topY={820} /> : null}

        {/* 모니터 확대 카드: 17종 비교 → 썸네일 폰트 2번 */}
        <div
          style={{
            position: "absolute",
            left: 82,
            top: 300,
            width: 916,
            backgroundColor: "#0F172A",
            border: "6px solid #F59E0B",
            borderRadius: 28,
            padding: "30px 36px",
            scale: `${toolZoom}`,
            boxShadow: "0 20px 54px rgba(0,0,0,0.65)",
            display: "flex",
            flexDirection: "column",
            gap: 20,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ color: "#FBBF24", fontFamily: EP01_SANS_FONT, fontWeight: 900, fontSize: 28 }}>
              ⏰ 5시간째 준비 결과 보고서
            </span>
            <span
              style={{
                backgroundColor: "#DC2626",
                color: "#FFFFFF",
                fontFamily: EP01_SANS_FONT,
                fontWeight: 900,
                fontSize: 22,
                padding: "6px 18px",
                borderRadius: 999,
              }}
            >
              완성된 결과물: 0개
            </span>
          </div>

          <div style={{ display: "flex", gap: 18 }}>
            <div
              style={{
                flex: 1,
                backgroundColor: "#1E293B",
                border: "3px solid #334155",
                borderRadius: 18,
                padding: "20px 22px",
              }}
            >
              <div style={{ color: "#94A3B8", fontFamily: EP01_SANS_FONT, fontSize: 22, fontWeight: 700 }}>
                AI 툴 비교표
              </div>
              <div style={{ color: "#F8FAFC", fontFamily: EP01_FONT_FAMILY, fontSize: 38, marginTop: 8 }}>
                17개 비교 중…
              </div>
              <div style={{ color: "#64748B", fontFamily: EP01_SANS_FONT, fontSize: 22, marginTop: 6 }}>
                (결론 못 냄)
              </div>
            </div>

            <div
              style={{
                flex: 1.25,
                backgroundColor: "rgba(250, 204, 21, 0.14)",
                border: "5px solid #FDE047",
                borderRadius: 18,
                padding: "20px 22px",
              }}
            >
              <div style={{ color: "#FDE047", fontFamily: EP01_SANS_FONT, fontSize: 23, fontWeight: 900 }}>
                ★ 유일하게 정한 것
              </div>
              <div style={{ color: "#FFFFFF", fontFamily: EP01_FONT_FAMILY, fontSize: 42, marginTop: 8 }}>
                썸네일 폰트 2번 ✓
              </div>
              <div style={{ color: "#FEF08A", fontFamily: EP01_SANS_FONT, fontSize: 22, marginTop: 6 }}>
                (제목도 아직 안 씀)
              </div>
            </div>
          </div>

          {/* 225프레임: '내일 시작' 도장 쾅 */}
          {frame >= 225 ? (
            <div
              style={{
                alignSelf: "center",
                border: "6px solid #FB7185",
                color: "#FB7185",
                backgroundColor: "rgba(15, 23, 42, 0.9)",
                padding: "10px 30px",
                borderRadius: 14,
                fontFamily: EP01_FONT_FAMILY,
                fontSize: 42,
                rotate: "-4deg",
                scale: `${stampPop}`,
              }}
            >
              [ 내일부터 진짜 시작 ] 쾅!
            </div>
          ) : null}
        </div>

        <svg width={EP01_WIDTH} height={EP01_HEIGHT} viewBox={`0 0 ${EP01_WIDTH} ${EP01_HEIGHT}`} style={{ position: "absolute", inset: 0 }}>
          <MinsuCharacter
            x={540}
            y={1148 + slumpY}
            scale={1.12}
            expression={frame < 142 ? "tired" : "despair"}
            headTiltDeg={frame < 142 ? -4 : -14}
            blinkProgress={frame > 180 ? Math.max(blink, 0.65) : blink}
            mouthOpen={mouthOpen}
            showLegs={false}
            leftHand={{ x: -85, y: 112 }}
            rightHand={{ x: 85, y: 112 }}
          />
          <g transform="translate(360, 1218)">
            <rect x={0} y={0} width={360} height={195} rx={18} fill="#94A3B8" stroke={EP01_PALETTE.ink} strokeWidth={6} />
          </g>
        </svg>

        {frame >= 145 && frame < 235 ? (
          <ComicSfxBadge text="꾸벅…" x={255} y={1020} color="#93C5FD" fontSize={54} rotateDeg={-10} />
        ) : null}
      </CameraRig>

      <Ep02SubtitleOverlay sceneFrame={frame} cues={SCENE.cues} />
    </AbsoluteFill>
  );
};
