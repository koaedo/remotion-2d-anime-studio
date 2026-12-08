import type React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { MinsuCharacter } from "../../ep01/characters/MinsuCharacter";
import { getAutoBlink } from "../../ep01/rig/ik2d";
import { snapSpring } from "../../ep01/rig/motion";
import { EP01_FONT_FAMILY, EP01_HEIGHT, EP01_SANS_FONT, EP01_WIDTH } from "../../ep01/theme";
import { CameraRig, ComicSfxBadge } from "../../ep01/ui/ComicEffects";
import { Ep02AudioTrack, type Ep02SfxEvent } from "../audio/Ep02AudioTrack";
import { EP02_SCENES, getEp02MouthOpenAtFrame } from "../config/timeline";
import { Ep02SubtitleOverlay } from "../ui/Ep02SubtitleOverlay";

const SCENE = EP02_SCENES[3];

const SFX: readonly Ep02SfxEvent[] = [
  { id: "bgm2", src: "ep02/sfx/bgm_fact_tension.mp3", from: 0, durationInFrames: SCENE.durationInFrames, volume: 0.25, loop: true },
  { id: "stamp_folder", src: "ep02/sfx/fact_punch_stamp.mp3", from: 222, durationInFrames: 25, volume: 0.72 },
];

export const Ep02Scene04: React.FC = () => {
  const frame = useCurrentFrame();
  const mouthOpen = getEp02MouthOpenAtFrame(frame, SCENE.cues, "minsu");
  const blink = getAutoBlink(frame, "e02s04", 82);

  const isFolderBeat = frame >= 220;
  const folderPop = snapSpring(frame, 220, 30, "bouncy");
  const zoom = isFolderBeat
    ? interpolate(frame, [220, 260], [1.02, 1.1], { extrapolateRight: "clamp" })
    : interpolate(frame, [0, 190], [1.0, 1.04], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ background: isFolderBeat ? "#140F1C" : "#0A1020" }}>
      <Ep02AudioTrack cues={SCENE.cues} sfxEvents={SFX} />

      <CameraRig frame={frame} zoom={zoom} shake={frame >= 222 && frame <= 242 ? 0.35 : 0}>
        {!isFolderBeat ? (
          /* Part A: 시나 아이엔가의 잼 실험 (6종 30% vs 24종 3%) */
          <div
            style={{
              position: "absolute",
              left: 68,
              top: 140,
              width: 944,
              display: "flex",
              flexDirection: "column",
              gap: 24,
            }}
          >
            <div style={{ textAlign: "center" }}>
              <span
                style={{
                  backgroundColor: "#F59E0B",
                  color: "#0F172A",
                  fontFamily: EP01_SANS_FONT,
                  fontWeight: 900,
                  fontSize: 25,
                  padding: "8px 22px",
                  borderRadius: 999,
                }}
              >
                심리학 실험 · 선택의 역설 (시나 아이엔가)
              </span>
              <h2
                style={{
                  color: "#F8FAFC",
                  fontFamily: EP01_FONT_FAMILY,
                  fontSize: 54,
                  margin: "18px 0 0",
                }}
              >
                진열된 잼 종류에 따른 실제 구매율
              </h2>
            </div>

            <div style={{ display: "flex", gap: 22 }}>
              {/* 6개 잼 카드 */}
              <div
                style={{
                  flex: 1,
                  backgroundColor: "rgba(16, 185, 129, 0.14)",
                  border: "5px solid #10B981",
                  borderRadius: 28,
                  padding: "30px 26px",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 18,
                  scale: `${snapSpring(frame, 10, 30, "snappy")}`,
                }}
              >
                <div style={{ fontSize: 54 }}>🍓 🍊 🍇 🍑 🫐 🍎</div>
                <div style={{ color: "#A7F3D0", fontFamily: EP01_FONT_FAMILY, fontSize: 40 }}>
                  잼 6종 진열
                </div>
                <div style={{ color: "#34D399", fontFamily: EP01_SANS_FONT, fontWeight: 900, fontSize: 82 }}>
                  30%
                </div>
                <div style={{ color: "#ECFDF5", fontFamily: EP01_SANS_FONT, fontWeight: 800, fontSize: 28 }}>
                  바로 골라서 구매 ✓
                </div>
              </div>

              {/* 24개 잼 카드 */}
              <div
                style={{
                  flex: 1,
                  backgroundColor: "rgba(244, 63, 94, 0.14)",
                  border: "5px solid #FB7185",
                  borderRadius: 28,
                  padding: "30px 26px",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 18,
                  scale: `${snapSpring(frame, 88, 30, "snappy")}`,
                }}
              >
                <div style={{ fontSize: 38, lineHeight: 1.25, textAlign: "center" }}>
                  🍓🍊🍇🍑🫐🍎🍓🍊🍇🍑🫐🍎
                  <br />
                  🥝🍍🥭🍒🍈🍋🥥🍐🍓🍊🍇🍑
                </div>
                <div style={{ color: "#FDA4AF", fontFamily: EP01_FONT_FAMILY, fontSize: 40 }}>
                  잼 24종 진열
                </div>
                <div style={{ color: "#FB7185", fontFamily: EP01_SANS_FONT, fontWeight: 900, fontSize: 82 }}>
                  3%
                </div>
                <div style={{ color: "#FFF1F2", fontFamily: EP01_SANS_FONT, fontWeight: 800, fontSize: 28 }}>
                  고민하다 그냥 나감 ✕
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Part B: 민수 바탕화면 폴더 직격탄 */
          <div
            style={{
              position: "absolute",
              left: 88,
              top: 155,
              width: 904,
              backgroundColor: "#1E1B2E",
              border: "6px solid #FB7185",
              borderRadius: 28,
              padding: "32px 38px",
              scale: `${folderPop}`,
              boxShadow: "0 24px 60px rgba(244,63,94,0.35)",
              display: "flex",
              flexDirection: "column",
              gap: 18,
            }}
          >
            <div style={{ color: "#FDA4AF", fontFamily: EP01_SANS_FONT, fontWeight: 900, fontSize: 26 }}>
              📁 내 PC &gt; 바탕화면 &gt; 언젠가_시작할_폴더
            </div>
            {[
              { icon: "📁", name: "새 폴더 (7) — 올해 목표 모음", size: "수정됨 3개월 전" },
              { icon: "📊", name: "AI툴_비교_최종_진짜최종.xlsx", size: "242 KB" },
              { icon: "🎬", name: "제목_미정_1편.mp4", size: "0 KB (빈 파일)" },
            ].map((item) => (
              <div
                key={item.name}
                style={{
                  backgroundColor: "#0F172A",
                  border: "3px solid #475569",
                  borderRadius: 16,
                  padding: "16px 22px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <span style={{ color: "#F8FAFC", fontFamily: EP01_SANS_FONT, fontWeight: 800, fontSize: 28 }}>
                  {item.icon} {item.name}
                </span>
                <span style={{ color: "#FB7185", fontFamily: EP01_SANS_FONT, fontWeight: 900, fontSize: 22 }}>
                  {item.size}
                </span>
              </div>
            ))}
          </div>
        )}

        <svg width={EP01_WIDTH} height={EP01_HEIGHT} viewBox={`0 0 ${EP01_WIDTH} ${EP01_HEIGHT}`} style={{ position: "absolute", inset: 0 }}>
          <MinsuCharacter
            x={540}
            y={1210}
            scale={1.16}
            expression={isFolderBeat ? "panicked" : "confused"}
            headTiltDeg={isFolderBeat ? -6 : 3}
            blinkProgress={blink}
            mouthOpen={mouthOpen}
            showLegs={false}
            leftHand={{ x: -86, y: 128 }}
            rightHand={{ x: 86, y: 128 }}
            sweatDropProgress={isFolderBeat ? 0.65 : 0}
          />
        </svg>

        {isFolderBeat ? (
          <ComicSfxBadge text="뜨끔!!" x={820} y={840} color="#FDE047" fontSize={74} rotateDeg={-8} scale={folderPop} />
        ) : null}
      </CameraRig>

      <Ep02SubtitleOverlay sceneFrame={frame} cues={SCENE.cues} />
    </AbsoluteFill>
  );
};
