import type React from "react";
import { AbsoluteFill, random } from "remotion";
import {
  EP01_FONT_FAMILY,
  EP01_HEIGHT,
  EP01_PALETTE,
  EP01_WIDTH,
} from "../theme";

type CameraRigProps = {
  readonly zoom?: number;
  readonly panX?: number;
  readonly panY?: number;
  readonly shake?: number;
  readonly frame: number;
  readonly children: React.ReactNode;
};

/**
 * 씬 전체 카메라 줌/패닝/흔들림 제어 래퍼.
 * Remotion 권장사항에 따라 transform 문자열 대신 scale/translate 속성을 사용한다.
 */
export const CameraRig: React.FC<CameraRigProps> = ({
  zoom = 1,
  panX = 0,
  panY = 0,
  shake = 0,
  frame,
  children,
}) => {
  const sx =
    shake > 0.05 ? (random(`cam-sx-${frame}`) - 0.5) * 26 * shake : 0;
  const sy =
    shake > 0.05 ? (random(`cam-sy-${frame}`) - 0.5) * 26 * shake : 0;

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          scale: `${zoom}`,
          translate: `${panX + sx}px ${panY + sy}px`,
          transformOrigin: "center center",
        }}
      >
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/**
 * 한국형 코믹 썰툰 집중선 오버레이.
 */
export const SpeedLines: React.FC<{
  readonly frame: number;
  readonly color?: string;
  readonly opacity?: number;
  readonly centerY?: number;
}> = ({ frame, color = "#FFFFFF", opacity = 0.55, centerY = 820 }) => {
  const pulse = Math.floor(frame / 2);
  return (
    <svg
      width={EP01_WIDTH}
      height={EP01_HEIGHT}
      viewBox={`0 0 ${EP01_WIDTH} ${EP01_HEIGHT}`}
      style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
      opacity={opacity}
    >
      {Array.from({ length: 28 }).map((_, i) => {
        const angle = (i / 28) * Math.PI * 2 + (pulse % 3) * 0.04;
        const innerR = 320 + random(`sl-in-${i}-${pulse}`) * 140;
        const outerR = 1150;
        const x1 = EP01_WIDTH / 2 + Math.cos(angle) * innerR;
        const y1 = centerY + Math.sin(angle) * innerR;
        const x2 = EP01_WIDTH / 2 + Math.cos(angle) * outerR;
        const y2 = centerY + Math.sin(angle) * outerR;
        return (
          <line
            key={i}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke={color}
            strokeWidth={i % 2 === 0 ? 6 : 3.5}
            strokeLinecap="round"
          />
        );
      })}
    </svg>
  );
};

/**
 * 절망/석화/멘붕 상태 시 화면 상단에서 내려오는 어두운 수직 빗살선.
 */
export const GloomLines: React.FC<{
  readonly opacity?: number;
  readonly xCenter?: number;
  readonly topY?: number;
}> = ({ opacity = 0.85, xCenter = 540, topY = 210 }) => {
  return (
    <svg
      width={EP01_WIDTH}
      height={EP01_HEIGHT}
      viewBox={`0 0 ${EP01_WIDTH} ${EP01_HEIGHT}`}
      style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
      opacity={opacity}
    >
      <defs>
        <linearGradient id="gloomGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#090D16" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#090D16" stopOpacity="0" />
        </linearGradient>
      </defs>
      {Array.from({ length: 17 }).map((_, i) => {
        const lx = xCenter - 260 + i * 32;
        const len = 180 + (i % 3) * 55;
        return (
          <rect
            key={i}
            x={lx}
            y={topY + (i % 2) * 18}
            width={6}
            height={len}
            rx={3}
            fill="url(#gloomGrad)"
          />
        );
      })}
    </svg>
  );
};

/**
 * 만화적 효과음 텍스트 배지 (두둥!, 띠링!, 할짝, 철컹! 등).
 */
export const ComicSfxBadge: React.FC<{
  readonly text: string;
  readonly x: number;
  readonly y: number;
  readonly color?: string;
  readonly rotateDeg?: number;
  readonly scale?: number;
  readonly fontSize?: number;
  readonly opacity?: number;
}> = ({
  text,
  x,
  y,
  color = "#FDE047",
  rotateDeg = -6,
  scale = 1,
  fontSize = 68,
  opacity = 1,
}) => {
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        translate: "-50% -50%",
        rotate: `${rotateDeg}deg`,
        scale: `${scale}`,
        opacity,
        pointerEvents: "none",
        fontFamily: EP01_FONT_FAMILY,
        fontSize,
        fontWeight: 900,
        color,
        WebkitTextStroke: `12px ${EP01_PALETTE.ink}`,
        paintOrder: "stroke fill",
        textShadow: "0 8px 0 rgba(0,0,0,0.42)",
        whiteSpace: "nowrap",
        letterSpacing: "0.02em",
      }}
    >
      {text}
    </div>
  );
};

/**
 * 회상 씬(03, 07)용 판타지 물결 비네트 프레임.
 */
export const FlashbackVignette: React.FC<{
  readonly label: string;
  readonly color?: string;
}> = ({ label, color = "#5EEAD4" }) => {
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          inset: 16,
          borderRadius: 34,
          border: `5px dashed ${color}`,
          boxShadow: "inset 0 0 110px rgba(8, 15, 35, 0.72)",
          opacity: 0.72,
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 86,
          right: 64,
          backgroundColor: "rgba(12, 18, 36, 0.92)",
          border: `4px solid ${color}`,
          borderRadius: 28,
          padding: "12px 28px",
          fontFamily: EP01_FONT_FAMILY,
          fontSize: 36,
          fontWeight: 900,
          color,
        }}
      >
        {label}
      </div>
    </AbsoluteFill>
  );
};
