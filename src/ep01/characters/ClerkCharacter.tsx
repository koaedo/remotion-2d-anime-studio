import type React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { CartoonHand, type CartoonHandPose } from "../rig/CartoonHand";
import { SegmentedLimb, solveLimbIK, type Point2D } from "../rig/ik2d";
import { EP01_PALETTE, EP01_STROKE } from "../theme";

export type ClerkExpression =
  | "deadpan"
  | "speaking-calm"
  | "glance-down"
  | "meaningful-smile";

export type ClerkHandGesture = "rest" | "point-one" | "point-side" | "open";

export type ClerkCharacterProps = {
  readonly x?: number;
  readonly y?: number;
  readonly scale?: number;
  readonly flipX?: boolean;
  readonly expression?: ClerkExpression;
  readonly headTiltDeg?: number;
  readonly lookX?: number;
  readonly lookY?: number;
  readonly blinkProgress?: number;
  readonly mouthOpen?: number;
  readonly leftHand?: Point2D;
  readonly rightHand?: Point2D;
  readonly leftGesture?: ClerkHandGesture;
  readonly rightGesture?: ClerkHandGesture;
  readonly swayDeg?: number;
  readonly enableIdleMotion?: boolean;
};

function mapGestureToPose(gesture: ClerkHandGesture): CartoonHandPose {
  switch (gesture) {
    case "point-one":
      return "point-up";
    case "point-side":
      return "point-side";
    case "open":
      return "spread";
    default:
      return "relaxed";
  }
}

/**
 * V2 리메이크 시간 반품점 직원 캐릭터.
 * 세련된 턱선, 레이어드 중성 보브컷, 재단된 남색 유니폼, 관절 손 작화를 지원한다.
 */
export const ClerkCharacter: React.FC<ClerkCharacterProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  flipX = false,
  expression = "deadpan",
  headTiltDeg = 0,
  lookX = 0,
  lookY = 0,
  blinkProgress = 0,
  mouthOpen = 0,
  leftHand = { x: -102, y: 175 },
  rightHand = { x: 102, y: 175 },
  leftGesture = "rest",
  rightGesture = "rest",
  swayDeg = 0,
  enableIdleMotion = true,
}) => {
  const sceneFrame = useCurrentFrame();
  const idleBreath = enableIdleMotion ? Math.sin(sceneFrame * 0.08 + 0.4) * 1.5 : 0;
  const idleTilt = enableIdleMotion ? Math.sin(sceneFrame * 0.055) * 1.1 : 0;
  const idleEyeX = enableIdleMotion ? Math.sin(sceneFrame * 0.04 + 1.1) * 1.2 : 0;
  const idleHandY = enableIdleMotion ? Math.sin(sceneFrame * 0.085) * 2.8 : 0;

  const idleLeftHand: Point2D = { x: leftHand.x, y: leftHand.y + idleHandY };
  const idleRightHand: Point2D = { x: rightHand.x, y: rightHand.y - idleHandY * 0.7 };

  const leftShoulder: Point2D = { x: -80, y: 16 };
  const rightShoulder: Point2D = { x: 80, y: 16 };

  const leftIK = solveLimbIK(leftShoulder, idleLeftHand, 95, 92, [-1, 0.35]);
  const rightIK = solveLimbIK(rightShoulder, idleRightHand, 95, 92, [1, 0.35]);

  const leftIsFront =
    idleLeftHand.x > -72 || idleLeftHand.y < 85 || leftGesture !== "rest";
  const rightIsFront =
    idleRightHand.x < 72 || idleRightHand.y < 85 || rightGesture !== "rest";

  const clampedBlink = Math.min(Math.max(blinkProgress, 0), 1);
  const eyeRy = interpolate(clampedBlink, [0, 1], [6.5, 0.9]);
  const isClosed = clampedBlink > 0.72;
  const isSmile = expression === "meaningful-smile";

  const glanceY = expression === "glance-down" ? 6 : 0;
  const effectiveLookY = lookY + glanceY;

  const bodyPath =
    "M -88 18 C -92 -10, -52 -18, 0 -18 C 52 -18, 92 -10, 88 18 L 96 238 L -96 238 Z";

  const renderArm = (
    shoulder: Point2D,
    ik: { joint: Point2D; end: Point2D },
    gesture: ClerkHandGesture,
    isRight: boolean,
    part: "silhouette" | "fill" | "all"
  ) => (
    <g>
      <SegmentedLimb
        origin={shoulder}
        joint={ik.joint}
        end={ik.end}
        color={EP01_PALETTE.clerkUniform}
        cuffColor={part === "silhouette" ? undefined : EP01_PALETTE.clerkShirt}
        thickness={31}
        renderPart={part}
      />
      {part !== "silhouette" ? (
        <CartoonHand
          pos={ik.end}
          skinColor={EP01_PALETTE.clerkSkin}
          skinShadow={EP01_PALETTE.clerkSkinShadow}
          pose={mapGestureToPose(gesture)}
          flipX={!isRight}
          angleDeg={gesture === "point-side" && !isRight ? 180 : 0}
        />
      ) : null}
    </g>
  );

  return (
    <g
      transform={`translate(${x}, ${y + idleBreath}) rotate(${swayDeg}) scale(${flipX ? -scale : scale}, ${scale})`}
    >
      {/* 뒷머리 (매끄러운 중성 단발 보브컷 실루엣) */}
      <g transform={`translate(0, -108) rotate(${headTiltDeg + idleTilt})`}>
        <path
          d="M -86 -18 C -96 34, -92 84, -66 96 C -48 92, -46 72, -44 64 L 44 64 C 46 72, 48 92, 66 96 C 92 84, 96 34, 86 -18 C 80 -92, -80 -92, -86 -18 Z"
          fill={EP01_PALETTE.clerkHair}
          stroke={EP01_PALETTE.ink}
          strokeWidth={EP01_STROKE.outer}
          strokeLinejoin="round"
        />
      </g>

      {/* 뒤쪽 레이어 팔 외곽선 */}
      {!leftIsFront ? renderArm(leftShoulder, leftIK, leftGesture, false, "silhouette") : null}
      {!rightIsFront ? renderArm(rightShoulder, rightIK, rightGesture, true, "silhouette") : null}

      {/* 목 & 몸통 외곽선 */}
      <rect
        x={-18}
        y={-88}
        width={36}
        height={96}
        rx={14}
        fill={EP01_PALETTE.ink}
        stroke={EP01_PALETTE.ink}
        strokeWidth={EP01_STROKE.outer * 2}
      />
      <path
        d={bodyPath}
        fill={EP01_PALETTE.ink}
        stroke={EP01_PALETTE.ink}
        strokeWidth={EP01_STROKE.outer * 2}
        strokeLinejoin="round"
      />

      {/* 목 채색 + 턱 그림자 */}
      <rect x={-18} y={-88} width={36} height={96} rx={14} fill={EP01_PALETTE.clerkSkin} />
      <path d="M -18 -46 Q 0 -34 18 -46 L 18 -62 L -18 -62 Z" fill={EP01_PALETTE.clerkSkinShadow} />

      {/* 뒤쪽 레이어 팔 채색 */}
      {!leftIsFront ? renderArm(leftShoulder, leftIK, leftGesture, false, "fill") : null}
      {!rightIsFront ? renderArm(rightShoulder, rightIK, rightGesture, true, "fill") : null}

      {/* 짙은 남색 유니폼 몸통 + 2단 셀 명암 */}
      <path d={bodyPath} fill={EP01_PALETTE.clerkUniform} />
      <path
        d="M -88 18 L -66 18 L -74 238 L -96 238 Z"
        fill={EP01_PALETTE.clerkUniformDark}
      />
      <path
        d="M 66 18 L 88 18 L 96 238 L 74 238 Z"
        fill={EP01_PALETTE.clerkUniformDark}
      />

      {/* 흰 셔츠 V넥 카라 */}
      <path
        d="M -30 -16 L 0 68 L 30 -16 Z"
        fill={EP01_PALETTE.clerkShirt}
        stroke={EP01_PALETTE.ink}
        strokeWidth={EP01_STROKE.inner}
        strokeLinejoin="round"
      />
      {/* 황동 타이 */}
      <path
        d="M -7 4 L 7 4 L 10 56 L 0 70 L -10 56 Z"
        fill={EP01_PALETTE.clerkTie}
        stroke={EP01_PALETTE.ink}
        strokeWidth={EP01_STROKE.fine}
        strokeLinejoin="round"
      />
      {/* 조끼 라펠 라인 */}
      <path
        d="M -32 -16 L -48 48 L -14 66 L 0 92 L 14 66 L 48 48 L 32 -16"
        fill="none"
        stroke={EP01_PALETTE.ink}
        strokeWidth={EP01_STROKE.inner}
        strokeLinejoin="round"
      />
      <circle cx={0} cy={126} r={5.5} fill={EP01_PALETTE.clerkBadge} stroke={EP01_PALETTE.ink} strokeWidth={2.5} />
      <circle cx={0} cy={170} r={5.5} fill={EP01_PALETTE.clerkBadge} stroke={EP01_PALETTE.ink} strokeWidth={2.5} />

      {/* 모래시계 황동 명찰 */}
      <g transform="translate(46, 74)">
        <rect
          x={-22}
          y={-13}
          width={44}
          height={26}
          rx={6}
          fill={EP01_PALETTE.clerkUniformDark}
          stroke={EP01_PALETTE.clerkBadge}
          strokeWidth={3}
        />
        <polygon points="-8,-6 8,-6 0,0" fill={EP01_PALETTE.clerkBadge} />
        <polygon points="-8,6 8,6 0,0" fill={EP01_PALETTE.clerkBadge} />
      </g>

      {/* 전경 레이어 팔 (몸통 앞으로 올 때 소매 외곽선이 살아있게 렌더링) */}
      {leftIsFront ? renderArm(leftShoulder, leftIK, leftGesture, false, "all") : null}
      {rightIsFront ? renderArm(rightShoulder, rightIK, rightGesture, true, "all") : null}

      {/* 머리 및 표정 */}
      <g transform={`translate(0, -108) rotate(${headTiltDeg + idleTilt})`}>
        {/* 귀 */}
        <g transform={`translate(${-lookX * 0.2}, ${-effectiveLookY * 0.15})`}>
          <ellipse
            cx={-72}
            cy={6}
            rx={11}
            ry={16}
            fill={EP01_PALETTE.clerkSkin}
            stroke={EP01_PALETTE.ink}
            strokeWidth={EP01_STROKE.outer}
          />
          <ellipse
            cx={72}
            cy={6}
            rx={11}
            ry={16}
            fill={EP01_PALETTE.clerkSkin}
            stroke={EP01_PALETTE.ink}
            strokeWidth={EP01_STROKE.outer}
          />
        </g>

        {/* 웹툰형 세련된 턱선 얼굴 윤곽 */}
        <path
          d="M -71 -16 C -72 -68, 72 -68, 71 -16 C 70 36, 42 66, 0 74 C -42 66, -70 36, -71 -16 Z"
          fill={EP01_PALETTE.clerkSkin}
          stroke={EP01_PALETTE.ink}
          strokeWidth={EP01_STROKE.outer}
          strokeLinejoin="round"
        />

        {/* 이목구비 */}
        <g transform={`translate(${lookX + idleEyeX}, ${effectiveLookY})`}>
          <line
            x1={-38}
            y1={isSmile ? -22 : -18}
            x2={-14}
            y2={isSmile ? -24 : -18}
            stroke={EP01_PALETTE.ink}
            strokeWidth={4.2}
            strokeLinecap="round"
          />
          <line
            x1={14}
            y1={isSmile ? -24 : -18}
            x2={38}
            y2={isSmile ? -22 : -18}
            stroke={EP01_PALETTE.ink}
            strokeWidth={4.2}
            strokeLinecap="round"
          />

          {isClosed ? (
            <g>
              <path d="M -38 -2 Q -26 4 -14 -2" fill="none" stroke={EP01_PALETTE.ink} strokeWidth={4.5} strokeLinecap="round" />
              <path d="M 14 -2 Q 26 4 38 -2" fill="none" stroke={EP01_PALETTE.ink} strokeWidth={4.5} strokeLinecap="round" />
            </g>
          ) : isSmile ? (
            <g>
              <path d="M -38 0 Q -26 -11 -14 0" fill="none" stroke={EP01_PALETTE.ink} strokeWidth={5} strokeLinecap="round" />
              <path d="M 14 0 Q 26 -11 38 0" fill="none" stroke={EP01_PALETTE.ink} strokeWidth={5} strokeLinecap="round" />
              <ellipse cx={-42} cy={14} rx={11} ry={5.5} fill={EP01_PALETTE.blush} opacity={0.48} />
              <ellipse cx={42} cy={14} rx={11} ry={5.5} fill={EP01_PALETTE.blush} opacity={0.48} />
            </g>
          ) : (
            <g>
              <ellipse cx={-26} cy={0} rx={7.5} ry={eyeRy} fill={EP01_PALETTE.ink} />
              <ellipse cx={26} cy={0} rx={7.5} ry={eyeRy} fill={EP01_PALETTE.ink} />
              {/* 홍채 미세 하이라이트 */}
              <circle cx={-28} cy={1} r={2} fill="#FFFFFF" opacity={0.85} />
              <circle cx={24} cy={1} r={2} fill="#FFFFFF" opacity={0.85} />
              {/* 나른한 윗눈꺼풀 + 속눈썹 */}
              <rect x={-38} y={-11} width={24} height={9} fill={EP01_PALETTE.clerkSkin} />
              <rect x={14} y={-11} width={24} height={9} fill={EP01_PALETTE.clerkSkin} />
              <path d="M -40 -4 Q -26 -1 -13 -3" fill="none" stroke={EP01_PALETTE.ink} strokeWidth={4.8} strokeLinecap="round" />
              <path d="M 13 -3 Q 26 -1 40 -4" fill="none" stroke={EP01_PALETTE.ink} strokeWidth={4.8} strokeLinecap="round" />
            </g>
          )}

          {/* 단정한 코 */}
          <path d="M -1 9 L 2 16 L -2 18" fill="none" stroke={EP01_PALETTE.ink} strokeWidth={2.8} strokeLinecap="round" />

          {/* 입 (립싱크) */}
          {mouthOpen > 0.14 ? (
            <ellipse
              cx={0}
              cy={36}
              rx={8.5 + mouthOpen * 4}
              ry={3 + mouthOpen * 8}
              fill="#B91C1C"
              stroke={EP01_PALETTE.ink}
              strokeWidth={3.6}
            />
          ) : isSmile ? (
            <path
              d="M -16 33 Q 0 44 16 33"
              fill="none"
              stroke={EP01_PALETTE.ink}
              strokeWidth={4.4}
              strokeLinecap="round"
            />
          ) : (
            <line
              x1={-11}
              y1={36}
              x2={11}
              y2={36}
              stroke={EP01_PALETTE.ink}
              strokeWidth={4}
              strokeLinecap="round"
            />
          )}
        </g>

        {/* 레이어드 가르마 앞머리 & 옆머리 결 */}
        <path
          d="M -78 -14 C -82 -78, 82 -78, 78 -14 C 74 16, 68 38, 60 44 C 60 12, 54 -18, 42 -28 C 26 -14, 14 -14, 8 -34 C -4 -12, -18 -14, -32 -32 C -46 -18, -56 12, -60 44 C -68 38, -74 16, -78 -14 Z"
          fill={EP01_PALETTE.clerkHair}
          stroke={EP01_PALETTE.ink}
          strokeWidth={EP01_STROKE.outer}
          strokeLinejoin="round"
        />
        {/* 2단 머리카락 하이라이트 결 */}
        <path
          d="M -42 -48 Q -10 -62 40 -48"
          fill="none"
          stroke={EP01_PALETTE.clerkHairHighlight}
          strokeWidth={5.5}
          strokeLinecap="round"
        />
      </g>
    </g>
  );
};
