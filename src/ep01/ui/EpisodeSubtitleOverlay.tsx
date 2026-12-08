import type React from "react";
import { Easing, interpolate } from "remotion";
import type { CueSpeaker, SceneCue } from "../config/timeline";
import { EP01_FONT_FAMILY, EP01_PALETTE, SAFE_AREA } from "../theme";

type EpisodeSubtitleOverlayProps = {
  readonly sceneFrame: number;
  readonly cues: readonly SceneCue[];
};

const SPEAKER_BADGE_COLORS: Record<CueSpeaker, string> = {
  minsu: "#FDE047",
  clerk: "#5EEAD4",
  cat: "#FDBA4D",
};

/**
 * 1080x1920 세로 영상 및 모바일 시청 환경에 최적화된 한국어 자막 컴포넌트.
 * 현재 씬 프레임에 해당하는 대사 큐를 찾아 화자 배지와 함께 하단 안전 영역에 표시한다.
 */
export const EpisodeSubtitleOverlay: React.FC<EpisodeSubtitleOverlayProps> = ({
  sceneFrame,
  cues,
}) => {
  const activeCue = cues.find(
    (c) => sceneFrame >= c.startFrame && sceneFrame < c.startFrame + c.durationInFrames
  );

  if (!activeCue) {
    return null;
  }

  const localF = sceneFrame - activeCue.startFrame;
  const dur = activeCue.durationInFrames;
  const enterEnd = Math.min(7, Math.floor(dur / 3));
  const exitStart = Math.max(enterEnd + 1, dur - 6);

  const opacity = interpolate(
    localF,
    [0, enterEnd, exitStart, dur],
    [0, 1, 1, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.bezier(0.23, 1, 0.32, 1),
    }
  );

  const translateY = interpolate(
    localF,
    [0, enterEnd, exitStart, dur],
    [10, 0, 0, 5],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );

  const badgeBg = SPEAKER_BADGE_COLORS[activeCue.speaker];

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: SAFE_AREA.subtitleBottom,
        display: "flex",
        justifyContent: "center",
        paddingLeft: 56,
        paddingRight: 56,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          backgroundColor: EP01_PALETTE.subtitleBg,
          border: `4px solid ${EP01_PALETTE.subtitleBorder}`,
          borderRadius: 26,
          padding: "20px 36px 22px 36px",
          maxWidth: 970,
          boxShadow: "0 14px 36px rgba(0, 0, 0, 0.55)",
          opacity,
          translate: `0px ${translateY}px`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 10,
        }}
      >
        <div
          style={{
            backgroundColor: badgeBg,
            color: EP01_PALETTE.ink,
            fontFamily: EP01_FONT_FAMILY,
            fontSize: 28,
            fontWeight: 900,
            padding: "4px 20px",
            borderRadius: 14,
            border: `2.5px solid ${EP01_PALETTE.ink}`,
            lineHeight: 1.25,
          }}
        >
          {activeCue.speakerLabel}
        </div>
        <div
          style={{
            fontFamily: EP01_FONT_FAMILY,
            fontSize: 50,
            lineHeight: 1.32,
            color: EP01_PALETTE.subtitleText,
            textAlign: "center",
            wordBreak: "keep-all",
            letterSpacing: "0.01em",
            textShadow: "0 3px 0 #090D16",
          }}
        >
          {activeCue.text}
        </div>
      </div>
    </div>
  );
};
