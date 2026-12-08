import type React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { KittenCharacter } from "../../ep01/characters/KittenCharacter";
import { MinsuCharacter } from "../../ep01/characters/MinsuCharacter";
import { getAutoBlink } from "../../ep01/rig/ik2d";
import { snapSpring } from "../../ep01/rig/motion";
import { EP01_FONT_FAMILY, EP01_HEIGHT, EP01_PALETTE, EP01_SANS_FONT, EP01_WIDTH } from "../../ep01/theme";
import { CameraRig } from "../../ep01/ui/ComicEffects";
import { Ep02AudioTrack, type Ep02SfxEvent } from "../audio/Ep02AudioTrack";
import { DeskNightRoomBackground } from "../components/Ep02Visuals";
import { EP02_SCENES } from "../config/timeline";
import { Ep02SubtitleOverlay } from "../ui/Ep02SubtitleOverlay";

const SCENE = EP02_SCENES[7];

const SFX: readonly Ep02SfxEvent[] = [
  { id: "bgm4_end", src: "ep02/sfx/bgm_dawn_resolve.mp3", from: 0, durationInFrames: SCENE.durationInFrames, volume: 0.34 },
  { id: "export_ok", src: "ep02/sfx/file_export_chime.mp3", from: 12, durationInFrames: 50, volume: 0.65 },
];

export const Ep02Scene08: React.FC = () => {
  const frame = useCurrentFrame();
  const minsuBlink = getAutoBlink(frame, "e02s08m", 104);
  const catBlink = getAutoBlink(frame, "e02s08c", 82);

  const filePop = snapSpring(frame, 14, 30, "snappy");
  const endTagOpacity = interpolate(frame, [185, 210], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill>
      <Ep02AudioTrack cues={SCENE.cues} sfxEvents={SFX} />

      <CameraRig frame={frame} zoom={interpolate(frame, [0, 278], [1.0, 1.05])}>
        <DeskNightRoomBackground frame={frame} dawnMix={1.0} clockText="05:10 AM" />

        {/* 새벽 햇살 대각선 광선 */}
        <div
          style={{
            position: "absolute",
            left: -120,
            top: 80,
            width: 900,
            height: 1100,
            background: "linear-gradient(125deg, rgba(253,224,71,0.22) 0%, rgba(253,224,71,0) 68%)",
            pointerEvents: "none",
          }}
        />

        {/* 바탕화면에 황금빛 첫 작품 완성 카드 */}
        <div
          style={{
            position: "absolute",
            left: 88,
            top: 300,
            width: 904,
            background: "linear-gradient(145deg, #1E293B 0%, #0F172A 100%)",
            border: "6px solid #FDE047",
            borderRadius: 30,
            padding: "32px 38px",
            boxShadow: "0 24px 64px rgba(250, 204, 21, 0.3)",
            scale: `${filePop}`,
            display: "flex",
            flexDirection: "column",
            gap: 20,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span
              style={{
                backgroundColor: "#10B981",
                color: "#052E16",
                fontFamily: EP01_SANS_FONT,
                fontWeight: 900,
                fontSize: 24,
                padding: "8px 20px",
                borderRadius: 999,
              }}
            >
              ✓ 100% 렌더링 완료 · 내 첫 완성본
            </span>
            <span style={{ color: "#FEF08A", fontFamily: EP01_SANS_FONT, fontWeight: 900, fontSize: 26 }}>
              05:10 AM
            </span>
          </div>

          <div
            style={{
              backgroundColor: "rgba(253, 224, 71, 0.12)",
              border: "3px solid #FACC15",
              borderRadius: 20,
              padding: "24px 28px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div>
              <div style={{ color: "#FFFFFF", fontFamily: EP01_FONT_FAMILY, fontSize: 44 }}>
                🎬 나의_첫_작품_v1.mp4
              </div>
              <div style={{ color: "#CBD5E1", fontFamily: EP01_SANS_FONT, fontWeight: 700, fontSize: 24, marginTop: 6 }}>
                어제와 달라진 건 단 하나 — 완벽 대신 시작을 눌렀다.
              </div>
            </div>
            <div style={{ fontSize: 56 }}>✨</div>
          </div>
        </div>

        {/* 민수 & 책상 위 식빵 굽는 치즈 고양이 */}
        <svg width={EP01_WIDTH} height={EP01_HEIGHT} viewBox={`0 0 ${EP01_WIDTH} ${EP01_HEIGHT}`} style={{ position: "absolute", inset: 0 }}>
          <MinsuCharacter
            x={465}
            y={1145}
            scale={1.12}
            expression="warm-smile"
            headTiltDeg={3}
            lookX={3}
            blinkProgress={minsuBlink}
            showLegs={false}
            leftHand={{ x: -85, y: 120 }}
            rightHand={{ x: 82, y: 118 }}
          />
          <g transform="translate(285, 1218)">
            <rect x={0} y={0} width={350} height={190} rx={18} fill="#F8FAFC" stroke={EP01_PALETTE.ink} strokeWidth={6} />
            <circle cx={175} cy={95} r={22} fill="#10B981" />
          </g>
          {/* 옆에서 같이 해 뜨는 걸 보는 치즈 고양이 */}
          <KittenCharacter
            x={805}
            y={1285}
            scale={0.95}
            mood="cozy"
            blinkProgress={catBlink}
            tailPhase={frame * 0.14}
          />
        </svg>

        {/* 종이 끝 인사 배지 */}
        <div
          style={{
            position: "absolute",
            top: 98,
            left: 72,
            opacity: endTagOpacity,
            backgroundColor: "rgba(15, 23, 42, 0.85)",
            border: "3px solid #FDE047",
            borderRadius: 16,
            padding: "10px 22px",
            color: "#FEF08A",
            fontFamily: EP01_FONT_FAMILY,
            fontSize: 30,
          }}
        >
          선택의 역설 · EP.02 END.
        </div>
      </CameraRig>

      <Ep02SubtitleOverlay sceneFrame={frame} cues={SCENE.cues} />
    </AbsoluteFill>
  );
};
