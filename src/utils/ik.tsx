import type React from "react";
import { PALETTE, STROKE } from "../styles/theme";

export type Point = {
  readonly x: number;
  readonly y: number;
};

/**
 * 2-관절 해석적 역운동학(2-Bone Analytical IK) 솔버.
 * 어깨와 목표 손 좌표 사이의 거리를 안전하게 클램핑하여 NaN 없이 팔꿈치와 손 좌표를 계산한다.
 */
export function solveArmIK(
  shoulder: Point,
  target: Point,
  upperLen: number,
  lowerLen: number,
  preferredDir: readonly [number, number]
): { elbow: Point; hand: Point } {
  const dx = target.x - shoulder.x;
  const dy = target.y - shoulder.y;
  const rawDist = Math.hypot(dx, dy);

  const minDist = Math.abs(upperLen - lowerLen) + 1;
  const maxDist = upperLen + lowerLen - 1;
  const d = Math.min(Math.max(rawDist, minDist), maxDist);

  const ux = rawDist > 0.0001 ? dx / rawDist : 0;
  const uy = rawDist > 0.0001 ? dy / rawDist : 1;

  const a = (upperLen * upperLen - lowerLen * lowerLen + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, upperLen * upperLen - a * a));

  const mx = shoulder.x + a * ux;
  const my = shoulder.y + a * uy;

  const e1: Point = { x: mx - uy * h, y: my + ux * h };
  const e2: Point = { x: mx + uy * h, y: my - ux * h };

  const dot1 =
    (e1.x - shoulder.x) * preferredDir[0] +
    (e1.y - shoulder.y) * preferredDir[1];
  const dot2 =
    (e2.x - shoulder.x) * preferredDir[0] +
    (e2.y - shoulder.y) * preferredDir[1];

  const clampedHand: Point =
    rawDist > maxDist
      ? { x: shoulder.x + ux * maxDist, y: shoulder.y + uy * maxDist }
      : target;

  return {
    elbow: dot1 >= dot2 ? e1 : e2,
    hand: clampedHand,
  };
}

type CartoonArmSleeveProps = {
  readonly shoulder: Point;
  readonly elbow: Point;
  readonly hand: Point;
  readonly sleeveColor: string;
  readonly cuffColor: string;
  readonly cuffTrimColor?: string;
  readonly thickness?: number;
  readonly renderPart?: "all" | "silhouette" | "fill";
};

/**
 * 둥근 카툰 스타일 한복/갑옷 소매와 소매 끝단을 두꺼운 검은 외곽선과 평면 색감으로 렌더링한다.
 * renderPart를 분리하면 몸통과 외곽선 패스를 합쳐 어깨 이음새가 매끄럽게 이어진다.
 */
export const CartoonArmSleeve: React.FC<CartoonArmSleeveProps> = ({
  shoulder,
  elbow,
  hand,
  sleeveColor,
  cuffColor,
  cuffTrimColor,
  thickness = 46,
  renderPart = "all",
}) => {
  const pathD = `M ${shoulder.x} ${shoulder.y} L ${elbow.x} ${elbow.y} L ${hand.x} ${hand.y}`;

  const vx = hand.x - elbow.x;
  const vy = hand.y - elbow.y;
  const len = Math.hypot(vx, vy) || 1;
  const ux = vx / len;
  const uy = vy / len;
  const px = -uy;
  const py = ux;

  const cuffHalfW = thickness * 0.54;
  const cuffStart = {
    x: hand.x - ux * 16,
    y: hand.y - uy * 16,
  };
  const cuffEnd = {
    x: hand.x - ux * 2,
    y: hand.y - uy * 2,
  };

  const p1 = `${cuffStart.x + px * cuffHalfW},${cuffStart.y + py * cuffHalfW}`;
  const p2 = `${cuffEnd.x + px * (cuffHalfW * 0.92)},${cuffEnd.y + py * (cuffHalfW * 0.92)}`;
  const p3 = `${cuffEnd.x - px * (cuffHalfW * 0.92)},${cuffEnd.y - py * (cuffHalfW * 0.92)}`;
  const p4 = `${cuffStart.x - px * cuffHalfW},${cuffStart.y - py * cuffHalfW}`;

  return (
    <g>
      {renderPart === "all" || renderPart === "silhouette" ? (
        <path
          d={pathD}
          fill="none"
          stroke={PALETTE.ink}
          strokeWidth={thickness + STROKE.outer * 2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : null}

      {renderPart === "all" || renderPart === "fill" ? (
        <>
          <path
            d={pathD}
            fill="none"
            stroke={sleeveColor}
            strokeWidth={thickness}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <polygon
            points={`${p1} ${p2} ${p3} ${p4}`}
            fill={cuffColor}
            stroke={PALETTE.ink}
            strokeWidth={STROKE.inner}
            strokeLinejoin="round"
          />
          {cuffTrimColor ? (
            <line
              x1={cuffStart.x + px * (cuffHalfW * 0.92)}
              y1={cuffStart.y + py * (cuffHalfW * 0.92)}
              x2={cuffStart.x - px * (cuffHalfW * 0.92)}
              y2={cuffStart.y - py * (cuffHalfW * 0.92)}
              stroke={cuffTrimColor}
              strokeWidth={4}
              strokeLinecap="round"
            />
          ) : null}
        </>
      ) : null}
    </g>
  );
};
