import type React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { MinsuCharacter } from "../../ep01/characters/MinsuCharacter";
import { getAutoBlink } from "../../ep01/rig/ik2d";
import { snapSpring } from "../../ep01/rig/motion";
import { EP01_FONT_FAMILY, EP01_HEIGHT, EP01_SANS_FONT, EP01_WIDTH } from "../../ep01/theme";
import { CameraRig, ComicSfxBadge } from "../../ep01/ui/ComicEffects";
import { Ep02AudioTrack, type Ep02SfxEvent } from "../audio/Ep02AudioTrack";
import { RetroPixelHero } from "../components/Ep02Visuals";
import { EP02_SCENES } from "../config/timeline";
import { Ep02SubtitleOverlay } from "../ui/Ep02SubtitleOverlay";

const SCENE = EP02_SCENES[4];

const SFX: readonly Ep02SfxEvent[] = [
  { id: "bgm3", src: "ep02/sfx/bgm_discovery_wonder.mp3", from: 0, durationInFrames: SCENE.durationInFrames, volume: 0.25, loop: true },
  { id: "mario8bit", src: "ep02/sfx/mario_8bit_jingle.mp3", from: 152, durationInFrames: 45, volume: 0.62 },
];

export const Ep02Scene05: React.FC = () => {
  const frame = useCurrentFrame();
  const blink = getAutoBlink(frame, "e02s05", 90);

  const mustacheActive = frame >= 200;
  const capActive = frame >= 268;
  const crtPop = snapSpring(frame, 10, 30, "snappy");
  const mustachePop = snapSpring(frame, 200, 30, "bouncy");
  const capPop = snapSpring(frame, 268, 30, "bouncy");

  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 34%, #1B1442 0%, #090C1C 76%)" }}>
      <Ep02AudioTrack cues={SCENE.cues} sfxEvents={SFX} />

      <CameraRig frame={frame} zoom={interpolate(frame, [0, 200, 370], [1.0, 1.05, 1.08])}>
        {/* 레트로 아케이드 뱃지 */}
        <div style={{ position: "absolute", top: 96, left: 72, right: 72, display: "flex", justifyContent: "center" }}>
          <div
            style={{
              backgroundColor: "rgba(250, 204, 21, 0.16)",
              border: "3px solid #FACC15",
              color: "#FEF08A",
              fontFamily: EP01_SANS_FONT,
              fontWeight: 900,
              fontSize: 27,
              padding: "10px 28px",
              borderRadius: 999,
            }}
          >
            💡 신기한 지식 ① · 1985년 8비트 도트 제약
          </div>
        </div>

        {/* CRT 모니터 프레임 + 16x16 픽셀 마리오 */}
        <div
          style={{
            position: "absolute",
            left: 84,
            top: 196,
            width: 912,
            height: 750,
            backgroundColor: "#0F172A",
            border: "7px solid #64748B",
            borderRadius: 34,
            boxShadow: "0 24px 64px rgba(250,204,21,0.22)",
            padding: "28px 34px",
            scale: `${crtPop}`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ color: "#38BDF8", fontFamily: EP01_SANS_FONT, fontWeight: 900, fontSize: 25 }}>
              RESOLUTION: 16 × 16 PIXEL
            </span>
            <span style={{ color: "#FACC15", fontFamily: EP01_SANS_FONT, fontWeight: 900, fontSize: 25 }}>
              1P · MARIO ORIGIN
            </span>
          </div>

          <div
            style={{
              backgroundColor: "#020617",
              border: "4px solid #334155",
              borderRadius: 24,
              width: "100%",
              padding: "30px 20px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-around",
            }}
          >
            <RetroPixelHero
              pixelSize={23}
              highlightCap={capActive}
              highlightMustache={mustacheActive}
            />

            {/* 오른쪽 비화 카드 2개 */}
            <div style={{ display: "flex", flexDirection: "column", gap: 22, width: 390 }}>
              <div
                style={{
                  backgroundColor: mustacheActive ? "rgba(250, 204, 21, 0.16)" : "#1E293B",
                  border: mustacheActive ? "4px solid #FDE047" : "3px solid #334155",
                  borderRadius: 20,
                  padding: "20px 22px",
                  opacity: mustacheActive ? 1 : 0.4,
                  scale: `${mustacheActive ? mustachePop : 1}`,
                }}
              >
                <div style={{ color: "#FDE047", fontFamily: EP01_SANS_FONT, fontWeight: 900, fontSize: 22 }}>
                  제약 1 · 입 그릴 칸 부족
                </div>
                <div style={{ color: "#FFFFFF", fontFamily: EP01_FONT_FAMILY, fontSize: 34, marginTop: 6 }}>
                  → 콧수염을 붙였다!
                </div>
              </div>

              <div
                style={{
                  backgroundColor: capActive ? "rgba(239, 68, 68, 0.2)" : "#1E293B",
                  border: capActive ? "4px solid #FB7185" : "3px solid #334155",
                  borderRadius: 20,
                  padding: "20px 22px",
                  opacity: capActive ? 1 : 0.4,
                  scale: `${capActive ? capPop : 1}`,
                }}
              >
                <div style={{ color: "#FDA4AF", fontFamily: EP01_SANS_FONT, fontWeight: 900, fontSize: 22 }}>
                  제약 2 · 머리카락 표현 불가
                </div>
                <div style={{ color: "#FFFFFF", fontFamily: EP01_FONT_FAMILY, fontSize: 34, marginTop: 6 }}>
                  → 빨간 모자를 씌웠다!
                </div>
              </div>
            </div>
          </div>

          <div style={{ color: "#CBD5E1", fontFamily: EP01_SANS_FONT, fontWeight: 800, fontSize: 26 }}>
            부족함 덕분에 → 전 세계인이 기억하는 얼굴 완성
          </div>
        </div>

        <svg width={EP01_WIDTH} height={EP01_HEIGHT} viewBox={`0 0 ${EP01_WIDTH} ${EP01_HEIGHT}`} style={{ position: "absolute", inset: 0 }}>
          <MinsuCharacter
            x={540}
            y={1210}
            scale={1.15}
            expression={capActive ? "hopeful-joy" : "confused"}
            headTiltDeg={4}
            lookY={-4}
            blinkProgress={blink}
            showLegs={false}
            leftHand={{ x: -95, y: 120 }}
            rightHand={{ x: 86, y: 80 }}
            rightHandItem="point-up"
          />
        </svg>

        {mustacheActive && !capActive ? (
          <ComicSfxBadge text="피코!" x={210} y={420} color="#FDE047" fontSize={58} rotateDeg={-12} />
        ) : null}
        {capActive ? (
          <ComicSfxBadge text="오오!!" x={860} y={1020} color="#38BDF8" fontSize={62} rotateDeg={8} />
        ) : null}
      </CameraRig>

      <Ep02SubtitleOverlay sceneFrame={frame} cues={SCENE.cues} />
    </AbsoluteFill>
  );
};
