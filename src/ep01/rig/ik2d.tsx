import type React from "react";
import { random } from "remotion";
import { VOICE_DATA } from "../config/audioGeneratedData";
import type { CueSpeaker, SceneCue } from "../config/timeline";
import { EP01_PALETTE, EP01_STROKE } from "../theme";

export type Point2D = {
  readonly x: number;
  readonly y: number;
};

/**
 * 2-관절 해석적 역운동학(2-Bone Analytical IK) 솔버.
 * 팔(어깨-팔꿈치-손) 및 다리(골반-무릎-발)에 공통으로 사용하며 거리 클램핑으로 NaN을 방지한다.
 */
export function solveLimbIK(
  origin: Point2D,
  target: Point2D,
  upperLen: number,
  lowerLen: number,
  bendDir: readonly [number, number]
): { joint: Point2D; end: Point2D } {
  const dx = target.x - origin.x;
  const dy = target.y - origin.y;
  const rawDist = Math.hypot(dx, dy);

  const minDist = Math.abs(upperLen - lowerLen) + 1;
  const maxDist = upperLen + lowerLen - 1;
  const d = Math.min(Math.max(rawDist, minDist), maxDist);

  const ux = rawDist > 0.0001 ? dx / rawDist : 0;
  const uy = rawDist > 0.0001 ? dy / rawDist : 1;

  const a = (upperLen * upperLen - lowerLen * lowerLen + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, upperLen * upperLen - a * a));

  const mx = origin.x + a * ux;
  const my = origin.y + a * uy;

  const j1: Point2D = { x: mx - uy * h, y: my + ux * h };
  const j2: Point2D = { x: mx + uy * h, y: my - ux * h };

  const dot1 = (j1.x - origin.x) * bendDir[0] + (j1.y - origin.y) * bendDir[1];
  const dot2 = (j2.x - origin.x) * bendDir[0] + (j2.y - origin.y) * bendDir[1];

  const clampedEnd: Point2D =
    rawDist > maxDist
      ? { x: origin.x + ux * maxDist, y: origin.y + uy * maxDist }
      : target;

  return {
    joint: dot1 >= dot2 ? j1 : j2,
    end: clampedEnd,
  };
}

type SegmentedLimbProps = {
  readonly origin: Point2D;
  readonly joint: Point2D;
  readonly end: Point2D;
  readonly color: string;
  readonly cuffColor?: string;
  readonly thickness?: number;
  readonly strokeWidth?: number;
  readonly renderPart?: "all" | "silhouette" | "fill";
};

/**
 * 둥근 카툰 관절 팔/다리 컴포넌트.
 * silhouette 패스와 fill 패스를 분리하면 몸통과 외곽선이 끊김 없이 매끄럽게 합쳐진다.
 */
export const SegmentedLimb: React.FC<SegmentedLimbProps> = ({
  origin,
  joint,
  end,
  color,
  cuffColor,
  thickness = 34,
  strokeWidth = EP01_STROKE.outer,
  renderPart = "all",
}) => {
  const pathD = `M ${origin.x} ${origin.y} L ${joint.x} ${joint.y} L ${end.x} ${end.y}`;

  const vx = end.x - joint.x;
  const vy = end.y - joint.y;
  const len = Math.hypot(vx, vy) || 1;
  const ux = vx / len;
  const uy = vy / len;
  const px = -uy;
  const py = ux;

  const halfW = thickness * 0.54;
  const cuffStart = { x: end.x - ux * 15, y: end.y - uy * 15 };
  const cuffEnd = { x: end.x - ux * 1, y: end.y - uy * 1 };

  const p1 = `${cuffStart.x + px * halfW},${cuffStart.y + py * halfW}`;
  const p2 = `${cuffEnd.x + px * (halfW * 0.92)},${cuffEnd.y + py * (halfW * 0.92)}`;
  const p3 = `${cuffEnd.x - px * (halfW * 0.92)},${cuffEnd.y - py * (halfW * 0.92)}`;
  const p4 = `${cuffStart.x - px * halfW},${cuffStart.y - py * halfW}`;

  return (
    <g>
      {renderPart === "all" || renderPart === "silhouette" ? (
        <path
          d={pathD}
          fill="none"
          stroke={EP01_PALETTE.ink}
          strokeWidth={thickness + strokeWidth * 2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : null}
      {renderPart === "all" || renderPart === "fill" ? (
        <>
          <path
            d={pathD}
            fill="none"
            stroke={color}
            strokeWidth={thickness}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {cuffColor ? (
            <polygon
              points={`${p1} ${p2} ${p3} ${p4}`}
              fill={cuffColor}
              stroke={EP01_PALETTE.ink}
              strokeWidth={EP01_STROKE.inner}
              strokeLinejoin="round"
            />
          ) : null}
        </>
      ) : null}
    </g>
  );
};

/**
 * 씬 내부 프레임과 화자 정보를 기반으로 실측 음성 엔벨로프(0..1)를 읽어 입 벌림 정도를 반환한다.
 */
export function getMouthOpenAtFrame(
  sceneFrame: number,
  cues: readonly SceneCue[],
  speaker: CueSpeaker
): number {
  for (const cue of cues) {
    if (cue.speaker !== speaker || !cue.voiceId) {
      continue;
    }
    const localF = Math.floor(sceneFrame - cue.startFrame);
    if (localF < 0 || localF >= cue.durationInFrames) {
      continue;
    }
    const meta = VOICE_DATA[cue.voiceId];
    if (!meta || localF >= meta.envelope.length) {
      return 0;
    }
    const raw = meta.envelope[localF] ?? 0;
    return raw < 0.08 ? 0 : Math.min(1, raw * 1.15);
  }
  return 0;
}

/**
 * Remotion deterministic random()을 이용한 자연스러운 주기적 눈 깜빡임(0=열림, 1=감김).
 */
export function getAutoBlink(
  frame: number,
  seed: string,
  intervalFrames = 96
): number {
  const bucket = Math.floor(frame / intervalFrames);
  const offset = Math.floor(random(`${seed}-${bucket}`) * (intervalFrames * 0.45));
  const local = (frame % intervalFrames) - offset;
  if (local < 0 || local > 6) {
    return 0;
  }
  if (local <= 3) {
    return local / 3;
  }
  return 1 - (local - 3) / 3;
}

/**
 * 달리기/걷기 사이클용 발 IK 타겟 및 몸통 바운스 계산기.
 */
export function computeLocomotionPose(
  phaseRad: number,
  mode: "idle" | "walk" | "run",
  hipY = 165
): {
  leftFoot: Point2D;
  rightFoot: Point2D;
  bodyBobY: number;
  bodyLeanDeg: number;
} {
  if (mode === "idle") {
    return {
      leftFoot: { x: -42, y: hipY + 148 },
      rightFoot: { x: 42, y: hipY + 148 },
      bodyBobY: 0,
      bodyLeanDeg: 0,
    };
  }

  const strideX = mode === "run" ? 86 : 48;
  const liftY = mode === "run" ? 56 : 24;
  const bobAmp = mode === "run" ? 13 : 5;

  const ls = Math.sin(phaseRad);
  const lc = Math.cos(phaseRad);
  const rs = Math.sin(phaseRad + Math.PI);
  const rc = Math.cos(phaseRad + Math.PI);

  return {
    leftFoot: {
      x: -24 + ls * strideX,
      y: hipY + 142 - Math.max(0, lc) * liftY,
    },
    rightFoot: {
      x: 24 + rs * strideX,
      y: hipY + 142 - Math.max(0, rc) * liftY,
    },
    bodyBobY: -Math.abs(Math.cos(phaseRad)) * bobAmp,
    bodyLeanDeg: mode === "run" ? 12 : 3,
  };
}
