import type React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { MinsuCharacter } from "../../ep01/characters/MinsuCharacter";
import { getAutoBlink } from "../../ep01/rig/ik2d";
import { snapSpring } from "../../ep01/rig/motion";
import { EP01_FONT_FAMILY, EP01_HEIGHT, EP01_SANS_FONT, EP01_WIDTH } from "../../ep01/theme";
import { CameraRig, ComicSfxBadge } from "../../ep01/ui/ComicEffects";
import { Ep02AudioTrack, type Ep02SfxEvent } from "../audio/Ep02AudioTrack";
import { EP02_SCENES } from "../config/timeline";
import { Ep02SubtitleOverlay } from "../ui/Ep02SubtitleOverlay";

const SCENE = EP02_SCENES[2];

const SFX: readonly Ep02SfxEvent[] = [
  { id: "bgm2", src: "ep02/sfx/bgm_fact_tension.mp3", from: 0, durationInFrames: SCENE.durationInFrames, volume: 0.28, loop: true },
  { id: "punch1", src: "ep02/sfx/fact_punch_stamp.mp3", from: 102, durationInFrames: 25, volume: 0.65 },
];

export const Ep02Scene03: React.FC = () => {
  const frame = useCurrentFrame();
  const blink = getAutoBlink(frame, "e02s03", 95);

  const prepPct = Math.round(interpolate(frame, [10, 88], [15, 99], { extrapolateRight: "clamp" }));
  const execPct = Math.round(interpolate(frame, [100, 160], [0, 0], { extrapolateRight: "clamp" }));
  const cardPop = snapSpring(frame, 12, 30, "snappy");
  const stampPop = snapSpring(frame, 102, 30, "bouncy");

  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 34%, #1E293B 0%, #070B16 74%)" }}>
      <Ep02AudioTrack cues={SCENE.cues} sfxEvents={SFX} />

      <CameraRig frame={frame} zoom={interpolate(frame, [0, 246], [1.0, 1.07])} shake={frame > 100 && frame < 118 ? 0.32 : 0}>
        {/* 상단 뜨끔 배지 */}
        <div
          style={{
            position: "absolute",
            top: 96,
            left: 72,
            right: 72,
            display: "flex",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              backgroundColor: "rgba(244, 63, 94, 0.16)",
              border: "3px solid #FB7185",
              color: "#FDA4AF",
              fontFamily: EP01_SANS_FONT,
              fontWeight: 900,
              fontSize: 28,
              padding: "10px 28px",
              borderRadius: 999,
            }}
          >
            FACT CHECK · 우리가 진짜 미루는 이유
          </div>
        </div>

        {/* 비교 바 차트 카드: 완벽한 준비 vs 실제 실행량 */}
        <div
          style={{
            position: "absolute",
            left: 84,
            top: 215,
            width: 912,
            backgroundColor: "rgba(15, 23, 42, 0.94)",
            border: "5px solid #38BDF8",
            borderRadius: 28,
            padding: "36px 40px",
            scale: `${cardPop}`,
            display: "flex",
            flexDirection: "column",
            gap: 28,
            boxShadow: "0 24px 60px rgba(0,0,0,0.65)",
          }}
        >
          {/* 바 1: 준비/정보수집 */}
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
              <span style={{ color: "#7DD3FC", fontFamily: EP01_FONT_FAMILY, fontSize: 38 }}>
                📚 완벽한 준비 · 비교 탐색
              </span>
              <span style={{ color: "#38BDF8", fontFamily: EP01_SANS_FONT, fontWeight: 900, fontSize: 40 }}>
                {prepPct}%
              </span>
            </div>
            <div style={{ height: 34, backgroundColor: "#1E293B", borderRadius: 17, overflow: "hidden" }}>
              <div
                style={{
                  width: `${prepPct}%`,
                  height: "100%",
                  background: "linear-gradient(90deg, #0284C7, #38BDF8)",
                  borderRadius: 17,
                }}
              />
            </div>
          </div>

          {/* 바 2: 실제 실행량 */}
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
              <span style={{ color: "#FDA4AF", fontFamily: EP01_FONT_FAMILY, fontSize: 38 }}>
                🚀 실제 실행 · 첫 한 줄 쓰기
              </span>
              <span style={{ color: "#F43F5E", fontFamily: EP01_SANS_FONT, fontWeight: 900, fontSize: 40 }}>
                {execPct}%
              </span>
            </div>
            <div
              style={{
                height: 34,
                backgroundColor: "#1E293B",
                border: "3px solid #F43F5E",
                borderRadius: 17,
                overflow: "hidden",
              }}
            >
              <div style={{ width: "4%", height: "100%", backgroundColor: "#F43F5E" }} />
            </div>
          </div>

          {frame >= 102 ? (
            <div
              style={{
                backgroundColor: "rgba(244, 63, 94, 0.14)",
                border: "4px solid #FB7185",
                borderRadius: 18,
                padding: "18px 24px",
                textAlign: "center",
                color: "#FEF08A",
                fontFamily: EP01_FONT_FAMILY,
                fontSize: 38,
                scale: `${stampPop}`,
              }}
            >
              선택지가 많을수록 → 시작 버튼이 무거워진다
            </div>
          ) : null}
        </div>

        {/* 아래 민수: 양손 고민하며 땀 */}
        <svg width={EP01_WIDTH} height={EP01_HEIGHT} viewBox={`0 0 ${EP01_WIDTH} ${EP01_HEIGHT}`} style={{ position: "absolute", inset: 0 }}>
          <MinsuCharacter
            x={540}
            y={1210}
            scale={1.16}
            expression="hesitant"
            headTiltDeg={6}
            blinkProgress={blink}
            showLegs={false}
            leftHand={{ x: -75, y: 125 }}
            rightHand={{ x: 75, y: 125 }}
            sweatDropProgress={(frame % 50) / 50}
          />
        </svg>

        {frame >= 102 && frame < 195 ? (
          <ComicSfxBadge text="팩폭!" x={855} y={840} color="#FB7185" fontSize={64} rotateDeg={8} />
        ) : null}
      </CameraRig>

      <Ep02SubtitleOverlay sceneFrame={frame} cues={SCENE.cues} />
    </AbsoluteFill>
  );
};
