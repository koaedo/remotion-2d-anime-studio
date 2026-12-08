import type React from "react";
import { EP01_FONT_FAMILY, EP01_PALETTE, EP01_STROKE } from "../theme";

type ReverseClockOverlayProps = {
  readonly x: number;
  readonly y: number;
  readonly progress: number; // 0 ~ 1
  readonly opacity?: number;
  readonly scale?: number;
};

/**
 * 씬 07 시간 역행 연출용 대형 황동 시계.
 * 분침과 시침이 반시계 방향으로 빠르게 회전하며 시각을 22:00에서 21:54로 되돌린다.
 */
export const ReverseClockOverlay: React.FC<ReverseClockOverlayProps> = ({
  x,
  y,
  progress,
  opacity = 1,
  scale = 1,
}) => {
  const clamped = Math.max(0, Math.min(1, progress));
  const minuteDeg = -(clamped * 420);
  const hourDeg = -60 - clamped * 45;
  const totalMinutes = Math.round(22 * 60 - clamped * 7);
  const hh = String(Math.floor(totalMinutes / 60)).padStart(2, "0");
  const mm = String(totalMinutes % 60).padStart(2, "0");

  return (
    <g
      transform={`translate(${x}, ${y}) scale(${scale})`}
      opacity={opacity}
    >
      {/* 빛의 링 */}
      <circle
        cx={0}
        cy={0}
        r={245}
        fill="none"
        stroke={EP01_PALETTE.shopNeonMint}
        strokeWidth={6}
        strokeDasharray="18 14"
        transform={`rotate(${-clamped * 180})`}
        opacity={0.75}
      />

      {/* 시계 본체 */}
      <circle
        cx={0}
        cy={0}
        r={205}
        fill="#FEF9E7"
        stroke={EP01_PALETTE.shopBrass}
        strokeWidth={14}
      />
      <circle
        cx={0}
        cy={0}
        r={194}
        fill="none"
        stroke={EP01_PALETTE.ink}
        strokeWidth={EP01_STROKE.outer}
      />

      {/* 시계 눈금 */}
      {Array.from({ length: 12 }).map((_, i) => (
        <line
          key={i}
          x1={0}
          y1={-172}
          x2={0}
          y2={i % 3 === 0 ? -148 : -160}
          stroke={EP01_PALETTE.ink}
          strokeWidth={i % 3 === 0 ? 7 : 4}
          strokeLinecap="round"
          transform={`rotate(${i * 30})`}
        />
      ))}

      {/* 역방향 회전 화살표 궤적 */}
      <path
        d="M 110 -80 A 136 136 0 0 0 -110 -80"
        fill="none"
        stroke="#0D9488"
        strokeWidth={8}
        strokeLinecap="round"
        opacity={0.85}
      />
      <polygon points="-122,-88 -94,-96 -104,-64" fill="#0D9488" />

      {/* 시침과 분침 */}
      <line
        x1={0}
        y1={16}
        x2={0}
        y2={-98}
        stroke={EP01_PALETTE.ink}
        strokeWidth={11}
        strokeLinecap="round"
        transform={`rotate(${hourDeg})`}
      />
      <line
        x1={0}
        y1={24}
        x2={0}
        y2={-144}
        stroke="#DC2626"
        strokeWidth={7}
        strokeLinecap="round"
        transform={`rotate(${minuteDeg})`}
      />
      <circle cx={0} cy={0} r={12} fill={EP01_PALETTE.shopBrass} stroke={EP01_PALETTE.ink} strokeWidth={4} />

      {/* 디지털 역행 시각 표시 배지 */}
      <g transform="translate(0, 260)">
        <rect
          x={-110}
          y={-34}
          width={220}
          height={68}
          rx={34}
          fill="#0F172A"
          stroke={EP01_PALETTE.shopNeonMint}
          strokeWidth={4}
        />
        <text
          x={0}
          y={13}
          textAnchor="middle"
          fill="#5EEAD4"
          fontFamily={EP01_FONT_FAMILY}
          fontSize={38}
          letterSpacing="0.06em"
        >
          {`${hh}:${mm}`}
        </text>
      </g>
    </g>
  );
};
