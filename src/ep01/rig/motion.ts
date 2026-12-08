import { interpolate, spring } from "remotion";

export type SnapPreset = "snappy" | "bouncy" | "heavy";

const PRESET_CONFIG: Record<
  SnapPreset,
  { readonly stiffness: number; readonly damping: number; readonly mass: number }
> = {
  snappy: { stiffness: 260, damping: 18, mass: 0.7 },
  bouncy: { stiffness: 220, damping: 11, mass: 0.8 },
  heavy: { stiffness: 160, damping: 16, mass: 1.3 },
};

/**
 * 예비동작(Anticipation) 후 스냅과 잔진동을 주는 Remotion spring() 래퍼.
 */
export function snapSpring(
  frame: number,
  startFrame: number,
  fps = 30,
  preset: SnapPreset = "snappy"
): number {
  if (frame < startFrame) {
    return 0;
  }
  return spring({
    frame: frame - startFrame,
    fps,
    config: PRESET_CONFIG[preset],
  });
}

/**
 * 충격/급정거/점프 시 면적(부피)을 보존하며 찌그러졌다 복원되는 스쿼시 & 스트레치 계수 계산.
 */
export function getSquashStretch(
  frame: number,
  impactFrame: number,
  amplitude = 0.18,
  durationFrames = 14
): { readonly scaleX: number; readonly scaleY: number } {
  const local = frame - impactFrame;
  if (local < 0 || local > durationFrames) {
    return { scaleX: 1, scaleY: 1 };
  }
  const progress = local / durationFrames;
  // 초반 빠르게 압축(-amplitude), 이후 반대 방향 탄성(+0.45*amplitude) 후 0 수렴
  const wave =
    Math.sin(progress * Math.PI * 2.2) * Math.exp(-progress * 3.4);
  const sy = 1 - amplitude * wave;
  const sx = 1 / Math.max(0.75, sy);
  return { scaleX: sx, scaleY: sy };
}

/**
 * 머리카락/후드끈/꼬리 등 2차 움직임의 시간차 관성(Follow-through) 계산 헬퍼.
 */
export function lagValue(
  evalFn: (f: number) => number,
  frame: number,
  delayFrames = 3
): number {
  return evalFn(Math.max(0, frame - delayFrames));
}

/**
 * 짧은 예비동작(살짝 움츠림) 후 목표값으로 스냅 이동하는 3단 커브.
 */
export function anticipateAndSnap(
  frame: number,
  startFrame: number,
  fromVal: number,
  toVal: number,
  anticipationRatio = 0.12,
  fps = 30
): number {
  const prepFrames = 5;
  if (frame < startFrame) {
    return fromVal;
  }
  if (frame < startFrame + prepFrames) {
    const dir = toVal >= fromVal ? -1 : 1;
    const dip = Math.abs(toVal - fromVal) * anticipationRatio * dir;
    return interpolate(
      frame,
      [startFrame, startFrame + prepFrames],
      [fromVal, fromVal + dip],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
    );
  }
  const sp = spring({
    frame: frame - (startFrame + prepFrames),
    fps,
    config: { stiffness: 240, damping: 16, mass: 0.75 },
  });
  const dipStart =
    fromVal +
    Math.abs(toVal - fromVal) * anticipationRatio * (toVal >= fromVal ? -1 : 1);
  return interpolate(sp, [0, 1], [dipStart, toVal]);
}
