import type React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { KOREAN_FONT_FAMILY, PALETTE } from "../styles/theme";

type KoreanSubtitleProps = {
  readonly text: string;
};

/**
 * 한국 역사 교육 애니메이션용 하단 자막 컴포넌트.
 * 시퀀스 시작과 끝에 맞춰 부드럽게 페이드 인/아웃된다.
 */
export const KoreanSubtitle: React.FC<KoreanSubtitleProps> = ({ text }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const enterEnd = Math.min(10, Math.floor(durationInFrames / 3));
  const exitStart = Math.max(enterEnd + 1, durationInFrames - 10);

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 62,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        paddingLeft: 80,
        paddingRight: 80,
      }}
    >
      <div
        style={{
          backgroundColor: PALETTE.subtitleBg,
          border: `3.5px solid ${PALETTE.gold}`,
          borderRadius: 22,
          padding: "16px 44px",
          fontFamily: KOREAN_FONT_FAMILY,
          fontSize: 46,
          lineHeight: 1.3,
          color: PALETTE.subtitleText,
          textAlign: "center",
          letterSpacing: "0.01em",
          opacity: interpolate(
            frame,
            [0, enterEnd, exitStart, durationInFrames],
            [0, 1, 1, 0],
            {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.bezier(0.23, 1, 0.32, 1),
            }
          ),
          translate: `0px ${interpolate(
            frame,
            [0, enterEnd, exitStart, durationInFrames],
            [10, 0, 0, 6],
            {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.bezier(0.23, 1, 0.32, 1),
            }
          )}px`,
        }}
      >
        {text}
      </div>
    </div>
  );
};
