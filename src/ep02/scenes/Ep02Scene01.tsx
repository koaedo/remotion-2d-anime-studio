import type React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { MinsuCharacter } from "../../ep01/characters/MinsuCharacter";
import { getAutoBlink } from "../../ep01/rig/ik2d";
import { snapSpring } from "../../ep01/rig/motion";
import { EP01_FONT_FAMILY, EP01_HEIGHT, EP01_PALETTE, EP01_SANS_FONT, EP01_WIDTH } from "../../ep01/theme";
import { CameraRig, ComicSfxBadge, SpeedLines } from "../../ep01/ui/ComicEffects";
import { Ep02AudioTrack, type Ep02SfxEvent } from "../audio/Ep02AudioTrack";
import { DeskNightRoomBackground } from "../components/Ep02Visuals";
import { EP02_SCENES, getEp02MouthOpenAtFrame } from "../config/timeline";
import { Ep02SubtitleOverlay } from "../ui/Ep02SubtitleOverlay";

const SCENE = EP02_SCENES[0];

const SFX: readonly Ep02SfxEvent[] = [
  { id: "bgm1", src: "ep02/sfx/bgm_late_night_comic.mp3", from: 0, durationInFrames: SCENE.durationInFrames, volume: 0.24, loop: true },
  { id: "pop1", src: "ep02/sfx/tab_pop_swarm.mp3", from: 196, durationInFrames: 55, volume: 0.58 },
];

export const Ep02Scene01: React.FC = () => {
  const frame = useCurrentFrame();
  const mouthOpen = getEp02MouthOpenAtFrame(frame, SCENE.cues, "minsu");
  const blink = getAutoBlink(frame, "e02s01", 84);

  // 탭 개수: 4개에서 후반 42개까지 팡팡 늘어남
  const tabCount =
    frame < 196
      ? Math.min(18, 4 + Math.floor(frame / 14))
      : Math.min(42, 18 + Math.floor((frame - 196) / 4));

  const zoom = interpolate(frame, [0, 195, 225, SCENE.durationInFrames], [1.0, 1.04, 1.11, 1.07], {
    extrapolateRight: "clamp",
  });
  const cardPop = snapSpring(frame, 8, 30, "snappy");
  const choiceIdx = frame < 96 ? 0 : frame < 196 ? 1 : 2;
  const labels = ["🎬 유튜브 첫 영상", "📝 네이버 블로그", "⚡ 쇼츠 10초 인트로"];

  return (
    <AbsoluteFill>
      <Ep02AudioTrack cues={SCENE.cues} sfxEvents={SFX} />

      <CameraRig frame={frame} zoom={zoom} shake={frame > 205 && frame < 232 ? 0.25 : 0}>
        <DeskNightRoomBackground frame={frame} dawnMix={0} clockText="02:00 AM" />

        {frame > 198 ? <SpeedLines frame={frame} color="#38BDF8" opacity={0.22} centerY={620} /> : null}

        {/* 상단 모니터 브라우저 창 */}
        <div
          style={{
            position: "absolute",
            left: 72,
            top: 300,
            width: 936,
            height: 540,
            backgroundColor: "#0F172A",
            border: "6px solid #38BDF8",
            borderRadius: 28,
            boxShadow: "0 20px 56px rgba(56,189,248,0.28)",
            overflow: "hidden",
            scale: `${cardPop}`,
            display: "flex",
            flexDirection: "column",
          }}
        >
          {/* 브라우저 상단 탭 바 (미친 듯이 증식하는 탭) */}
          <div
            style={{
              backgroundColor: "#1E293B",
              padding: "16px 22px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              borderBottom: "3px solid #334155",
            }}
          >
            <div style={{ display: "flex", gap: 6, overflow: "hidden", maxWidth: 670 }}>
              {Array.from({ length: Math.min(12, Math.max(4, Math.ceil(tabCount / 3))) }).map((_, i) => (
                <div
                  key={i}
                  style={{
                    backgroundColor: i === choiceIdx % 4 ? "#38BDF8" : "#334155",
                    color: i === choiceIdx % 4 ? "#0F172A" : "#CBD5E1",
                    padding: "6px 14px",
                    borderRadius: "10px 10px 0 0",
                    fontFamily: EP01_SANS_FONT,
                    fontWeight: 800,
                    fontSize: 19,
                    whiteSpace: "nowrap",
                  }}
                >
                  {i % 3 === 0 ? "AI비교" : i % 3 === 1 ? "무료툴" : "꿀팁영상"}
                </div>
              ))}
            </div>
            <div
              style={{
                backgroundColor: tabCount >= 30 ? "#EF4444" : "#F59E0B",
                color: "#FFFFFF",
                fontFamily: EP01_SANS_FONT,
                fontWeight: 900,
                fontSize: 24,
                padding: "6px 18px",
                borderRadius: 999,
              }}
            >
              열린 탭 {tabCount}개
            </div>
          </div>

          {/* 창 내부 내용: 오늘의 할 일 vs 3중 고민 카드 */}
          <div style={{ padding: "28px 34px", display: "flex", flexDirection: "column", gap: 22 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span style={{ color: "#94A3B8", fontFamily: EP01_SANS_FONT, fontWeight: 700, fontSize: 26 }}>
                오늘의 할 일 (1개만 정하기)
              </span>
              <span style={{ color: "#F87171", fontFamily: EP01_SANS_FONT, fontWeight: 900, fontSize: 28 }}>
                진행률: 0%
              </span>
            </div>

            <div style={{ display: "flex", gap: 18 }}>
              {labels.map((lbl, idx) => {
                const isSel = choiceIdx === idx;
                return (
                  <div
                    key={lbl}
                    style={{
                      flex: 1,
                      backgroundColor: isSel ? "rgba(56, 189, 248, 0.18)" : "#1E293B",
                      border: isSel ? "4px solid #FDE047" : "3px solid #334155",
                      borderRadius: 20,
                      padding: "24px 16px",
                      textAlign: "center",
                      color: isSel ? "#FEF08A" : "#CBD5E1",
                      fontFamily: EP01_FONT_FAMILY,
                      fontSize: 30,
                      lineHeight: 1.3,
                      wordBreak: "keep-all",
                    }}
                  >
                    {lbl}
                    <div
                      style={{
                        marginTop: 12,
                        fontSize: 21,
                        fontFamily: EP01_SANS_FONT,
                        fontWeight: 800,
                        color: isSel ? "#FDE047" : "#64748B",
                      }}
                    >
                      {isSel ? "이거 먼저 할까?" : "고민 중…"}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* 검색창 폭주 바 */}
            <div
              style={{
                backgroundColor: "#020617",
                border: "3px solid #475569",
                borderRadius: 16,
                padding: "16px 24px",
                color: "#7DD3FC",
                fontFamily: EP01_SANS_FONT,
                fontWeight: 800,
                fontSize: 27,
              }}
            >
              🔍 {frame < 185 ? "2026 초보자 최고 AI 영상 툴 TOP 20 비교…" : "무료 vs 유료 요금제 · 화질 · 속도 비교표.xlsx"}
            </div>
          </div>
        </div>

        {/* 민수 캐릭터 + 책상 앞 노트북 실루엣 */}
        <svg width={EP01_WIDTH} height={EP01_HEIGHT} viewBox={`0 0 ${EP01_WIDTH} ${EP01_HEIGHT}`} style={{ position: "absolute", inset: 0 }}>
          <MinsuCharacter
            x={540}
            y={1145}
            scale={1.08}
            expression={frame < 196 ? "confused" : "panicked"}
            headTiltDeg={Math.sin(frame * 0.12) * 5}
            lookX={frame < 96 ? -5 : frame < 196 ? 5 : 0}
            blinkProgress={blink}
            mouthOpen={mouthOpen}
            showLegs={false}
            leftHand={{ x: -95, y: 125 }}
            rightHand={{ x: 95, y: 125 }}
            leftHandItem="open"
            rightHandItem="open"
          />
          {/* 노트북 뒷면 (책상 위 민수 앞) */}
          <g transform="translate(360, 1215)">
            <rect x={0} y={0} width={360} height={195} rx={18} fill="#CBD5E1" stroke={EP01_PALETTE.ink} strokeWidth={6} />
            <circle cx={180} cy={96} r={22} fill="#38BDF8" opacity={0.85} />
          </g>
        </svg>

        {frame >= 198 && frame < 260 ? (
          <ComicSfxBadge
            text="팝! 팝! 팝!"
            x={245}
            y={955}
            color="#38BDF8"
            fontSize={58}
            scale={snapSpring(frame, 198, 30, "bouncy")}
          />
        ) : null}
      </CameraRig>

      <Ep02SubtitleOverlay sceneFrame={frame} cues={SCENE.cues} />
    </AbsoluteFill>
  );
};
