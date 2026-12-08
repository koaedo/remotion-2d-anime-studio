import type React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { MinsuCharacter } from "../../ep01/characters/MinsuCharacter";
import { getAutoBlink } from "../../ep01/rig/ik2d";
import { snapSpring } from "../../ep01/rig/motion";
import { EP01_FONT_FAMILY, EP01_HEIGHT, EP01_SANS_FONT, EP01_WIDTH } from "../../ep01/theme";
import { CameraRig, ComicSfxBadge } from "../../ep01/ui/ComicEffects";
import { Ep02AudioTrack, type Ep02SfxEvent } from "../audio/Ep02AudioTrack";
import { JawsFinStage } from "../components/Ep02Visuals";
import { EP02_SCENES, getEp02MouthOpenAtFrame } from "../config/timeline";
import { Ep02SubtitleOverlay } from "../ui/Ep02SubtitleOverlay";

const SCENE = EP02_SCENES[5];

const SFX: readonly Ep02SfxEvent[] = [
  { id: "bgm3", src: "ep02/sfx/bgm_discovery_wonder.mp3", from: 0, durationInFrames: SCENE.durationInFrames, volume: 0.2, loop: true },
  { id: "jaws2note", src: "ep02/sfx/jaws_two_note.mp3", from: 82, durationInFrames: 98, volume: 0.65 },
];

export const Ep02Scene06: React.FC = () => {
  const frame = useCurrentFrame();
  const mouthOpen = getEp02MouthOpenAtFrame(frame, SCENE.cues, "minsu");
  const blink = getAutoBlink(frame, "e02s06", 88);

  const finProg = interpolate(frame, [55, 255], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const cardPop = snapSpring(frame, 10, 30, "snappy");

  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 34%, #0C3454 0%, #040914 78%)" }}>
      <Ep02AudioTrack cues={SCENE.cues} sfxEvents={SFX} />

      <CameraRig frame={frame} zoom={interpolate(frame, [0, 360], [1.0, 1.07])}>
        <div style={{ position: "absolute", top: 96, left: 72, right: 72, display: "flex", justifyContent: "center" }}>
          <div
            style={{
              backgroundColor: "rgba(56, 189, 248, 0.16)",
              border: "3px solid #38BDF8",
              color: "#BAE6FD",
              fontFamily: EP01_SANS_FONT,
              fontWeight: 900,
              fontSize: 27,
              padding: "10px 28px",
              borderRadius: 999,
            }}
          >
            🎬 신기한 지식 ② · 1975년 영화 〈죠스〉 촬영장
          </div>
        </div>

        {/* 상단 오류 태그 (로봇 상어 고장) */}
        <div
          style={{
            position: "absolute",
            left: 100,
            top: 185,
            width: 880,
            backgroundColor: frame < 90 ? "rgba(244, 63, 94, 0.2)" : "rgba(16, 185, 129, 0.16)",
            border: frame < 90 ? "4px solid #FB7185" : "4px solid #34D399",
            borderRadius: 20,
            padding: "16px 26px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            scale: `${cardPop}`,
          }}
        >
          <span style={{ color: "#FFFFFF", fontFamily: EP01_FONT_FAMILY, fontSize: 34 }}>
            {frame < 90 ? "🦈 모형 상어 로봇: 침수 고장 ❌" : "✨ 상어를 숨기고 ‘수면 위 지느러미’만!"}
          </span>
          <span
            style={{
              color: frame < 90 ? "#FDA4AF" : "#6EE7B7",
              fontFamily: EP01_SANS_FONT,
              fontWeight: 900,
              fontSize: 24,
            }}
          >
            {frame < 90 ? "촬영 중단 위기" : "시그니처 탄생 ✓"}
          </span>
        </div>

        {/* 심해 지느러미 + 2음 서스펜스 스테이지 */}
        <div
          style={{
            position: "absolute",
            left: 100,
            top: 292,
            width: 880,
            height: 470,
          }}
        >
          <JawsFinStage frame={frame} finProgress={finProg} />
        </div>

        <svg width={EP01_WIDTH} height={EP01_HEIGHT} viewBox={`0 0 ${EP01_WIDTH} ${EP01_HEIGHT}`} style={{ position: "absolute", inset: 0 }}>
          <MinsuCharacter
            x={540}
            y={1195}
            scale={1.16}
            expression={frame >= 240 ? "hopeful-joy" : "confused"}
            headTiltDeg={frame >= 240 ? -4 : 5}
            lookY={-3}
            blinkProgress={blink}
            mouthOpen={mouthOpen}
            showLegs={false}
            leftHand={{ x: -88, y: 120 }}
            rightHand={{ x: 88, y: 120 }}
          />
        </svg>

        {frame >= 85 && frame < 190 ? (
          <ComicSfxBadge text="빠밤… 빠밤…" x={775} y={845} color="#FB7185" fontSize={54} rotateDeg={-6} />
        ) : null}
      </CameraRig>

      <Ep02SubtitleOverlay sceneFrame={frame} cues={SCENE.cues} />
    </AbsoluteFill>
  );
};
