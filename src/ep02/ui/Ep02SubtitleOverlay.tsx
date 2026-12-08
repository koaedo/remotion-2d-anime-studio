import type React from "react";
import { interpolate } from "remotion";
import {
  EP01_FONT_FAMILY,
  EP01_SANS_FONT,
  EP01_WIDTH,
  SAFE_AREA,
} from "../../ep01/theme";
import type { Ep02Cue } from "../config/timeline";

type Ep02SubtitleOverlayProps = {
  readonly sceneFrame: number;
  readonly cues: readonly Ep02Cue[];
  readonly bottomOffset?: number;
};

/**
 * 9:16 모바일 시청 환경에 최적화된 EP.02 한국어 자막 바.
 * - 민수 대사: 따뜻한 크림 옐로우 강조 + [민수] 배지
 * - 나레이션: 선명한 화이트 + [내레이션] 배지
 * - 쿠키 자막(action): 틸-골드 감성 포스트스크립트 카드
 */
export const Ep02SubtitleOverlay: React.FC<Ep02SubtitleOverlayProps> = ({
  sceneFrame,
  cues,
  bottomOffset = SAFE_AREA.subtitleBottom,
}) => {
  const active = cues.find(
    (c) => sceneFrame >= c.startFrame && sceneFrame < c.startFrame + c.durationInFrames
  );
  if (!active) {
    return null;
  }

  const localF = sceneFrame - active.startFrame;
  const opacity = interpolate(
    localF,
    [0, 5, Math.max(6, active.durationInFrames - 6), active.durationInFrames],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const liftY = interpolate(localF, [0, 7], [14, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const isCookie = active.speaker === "action";
  const isMinsu = active.speaker === "minsu";

  const speakerLabel = isMinsu ? "민수" : isCookie ? "오늘의 한 줄" : "나레이션";
  const badgeBg = isMinsu
    ? "#FDE047"
    : isCookie
      ? "#5EEAD4"
      : "#93C5FD";
  const textColor = isMinsu
    ? "#FEF08A"
    : isCookie
      ? "#A7F3D0"
      : "#F8FAFC";

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: bottomOffset,
        display: "flex",
        justifyContent: "center",
        paddingLeft: 44,
        paddingRight: 44,
        pointerEvents: "none",
        opacity,
        translate: `0px ${liftY}px`,
      }}
    >
      <div
        style={{
          maxWidth: EP01_WIDTH - 88,
          backgroundColor: "rgba(9, 13, 24, 0.88)",
          border: `3px solid ${badgeBg}`,
          borderRadius: 24,
          padding: "20px 30px",
          boxShadow: "0 14px 36px rgba(0,0,0,0.55)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 10,
        }}
      >
        <div
          style={{
            backgroundColor: badgeBg,
            color: "#0F172A",
            fontFamily: EP01_SANS_FONT,
            fontWeight: 900,
            fontSize: 22,
            letterSpacing: "0.02em",
            padding: "4px 16px",
            borderRadius: 999,
          }}
        >
          {speakerLabel}
        </div>
        <div
          style={{
            color: textColor,
            fontFamily: isCookie ? EP01_SANS_FONT : EP01_FONT_FAMILY,
            fontWeight: isCookie ? 800 : 700,
            fontSize: isCookie ? 36 : 44,
            lineHeight: 1.32,
            textAlign: "center",
            wordBreak: "keep-all",
            textShadow: "0 3px 0 #090D16",
          }}
        >
          {active.text}
        </div>
      </div>
    </div>
  );
};
