import type React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { CartoonHand, type CartoonHandPose } from "../rig/CartoonHand";
import {
  computeLocomotionPose,
  SegmentedLimb,
  solveLimbIK,
  type Point2D,
} from "../rig/ik2d";
import { EP01_PALETTE, EP01_STROKE } from "../theme";
import { KittenCharacter, type KittenMood } from "./KittenCharacter";

export type MinsuExpression =
  | "tired"
  | "panicked"
  | "confused"
  | "scream"
  | "pleading"
  | "outraged"
  | "hesitant"
  | "warm-smile"
  | "relieved"
  | "hopeful-joy"
  | "petrified"
  | "despair";

export type MinsuHandItem =
  | "none"
  | "phone"
  | "fist"
  | "open"
  | CartoonHandPose;

export type MinsuCharacterProps = {
  readonly x?: number;
  readonly y?: number;
  readonly scale?: number;
  readonly flipX?: boolean;
  readonly viewAngle?: "front" | "side-run";
  readonly expression?: MinsuExpression;
  readonly headTiltDeg?: number;
  readonly lookX?: number;
  readonly lookY?: number;
  readonly blinkProgress?: number;
  readonly mouthOpen?: number;
  readonly locomotionMode?: "idle" | "walk" | "run";
  readonly locomotionPhase?: number;
  readonly showLegs?: boolean;
  readonly leftHand?: Point2D;
  readonly rightHand?: Point2D;
  readonly leftHandItem?: MinsuHandItem;
  readonly rightHandItem?: MinsuHandItem;
  readonly leftArmInFront?: boolean;
  readonly rightArmInFront?: boolean;
  readonly bodyLeanDeg?: number;
  readonly squashX?: number;
  readonly squashY?: number;
  readonly soulFloatOffset?: number;
  readonly holdKitten?: {
    readonly mood?: KittenMood;
    readonly blinkProgress?: number;
    readonly tailPhase?: number;
    readonly meowOpen?: number;
    readonly isWet?: boolean;
  };
  readonly kittenInPocket?: {
    readonly mood?: KittenMood;
    readonly blinkProgress?: number;
    readonly meowOpen?: number;
  };
  readonly sweatDropProgress?: number;
  readonly enableIdleMotion?: boolean;
};

function mapHandPose(item: MinsuHandItem): CartoonHandPose {
  if (item === "none") return "relaxed";
  if (item === "open") return "spread";
  return item;
}

/**
 * V2 리메이크 주인공 '민수' 캐릭터 컴포넌트.
 * - 몸통 앞/뒤 팔 레이어 분리로 가슴 위 손 부양 버그 원천 제거
 * - 3/4 측면 질주 포즈(viewAngle="side-run") 지원
 * - 하관 붕괴, 핏대, 극화 석화(균열+해칭), 영혼 가출 등 썰툰 특화 표정 구현
 * - 스쿼시 & 스트레치, 관절 손 작화(CartoonHand) 적용
 */
export const MinsuCharacter: React.FC<MinsuCharacterProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  flipX = false,
  viewAngle = "front",
  expression = "tired",
  headTiltDeg = 0,
  lookX = 0,
  lookY = 0,
  blinkProgress = 0,
  mouthOpen = 0,
  locomotionMode = "idle",
  locomotionPhase = 0,
  showLegs = true,
  leftHand = { x: -104, y: 168 },
  rightHand = { x: 104, y: 168 },
  leftHandItem = "none",
  rightHandItem = "none",
  leftArmInFront,
  rightArmInFront,
  bodyLeanDeg,
  squashX = 1,
  squashY = 1,
  soulFloatOffset = 0,
  holdKitten,
  kittenInPocket,
  sweatDropProgress = 0,
  enableIdleMotion = true,
}) => {
  const sceneFrame = useCurrentFrame();
  const isIdleActive =
    enableIdleMotion &&
    locomotionMode === "idle" &&
    expression !== "petrified";
  const idleBreath = isIdleActive ? Math.sin(sceneFrame * 0.085) * 1.8 : 0;
  const idleTilt = isIdleActive ? Math.sin(sceneFrame * 0.06 + 0.7) * 1.4 : 0;
  const idleEyeX = isIdleActive ? Math.sin(sceneFrame * 0.045) * 1.4 : 0;
  const idleHandY = isIdleActive ? Math.sin(sceneFrame * 0.09 + 1.2) * 3.5 : 0;

  const isSideRun = viewAngle === "side-run";
  const loco = computeLocomotionPose(locomotionPhase, locomotionMode, 162);
  const leanDeg = bodyLeanDeg ?? (isSideRun ? 16 : loco.bodyLeanDeg);

  // 다리 IK
  const leftHip: Point2D = isSideRun ? { x: -16, y: 162 } : { x: -38, y: 162 };
  const rightHip: Point2D = isSideRun ? { x: 18, y: 162 } : { x: 38, y: 162 };
  const leftLegIK = solveLimbIK(leftHip, loco.leftFoot, 78, 76, [1, 0.25]);
  const rightLegIK = solveLimbIK(rightHip, loco.rightFoot, 78, 76, [1, 0.25]);

  // 팔 IK
  const leftShoulder: Point2D = isSideRun
    ? { x: -46, y: 18 }
    : { x: -82, y: 20 };
  const rightShoulder: Point2D = isSideRun
    ? { x: 42, y: 22 }
    : { x: 82, y: 20 };

  const sideSwing = Math.sin(locomotionPhase);
  const effectiveLeftHand: Point2D = isSideRun
    ? holdKitten
      ? { x: 18, y: 98 }
      : { x: -64 - sideSwing * 52, y: 104 - Math.max(0, -sideSwing) * 28 }
    : { x: leftHand.x, y: leftHand.y + idleHandY };
  const effectiveRightHand: Point2D = isSideRun
    ? holdKitten
      ? { x: 48, y: 102 }
      : { x: 58 + sideSwing * 52, y: 98 - Math.max(0, sideSwing) * 28 }
    : { x: rightHand.x, y: rightHand.y - idleHandY * 0.7 };

  const leftArmIK = solveLimbIK(
    leftShoulder,
    effectiveLeftHand,
    92,
    88,
    isSideRun ? [-1, 0.6] : [-1, 0.4]
  );
  const rightArmIK = solveLimbIK(
    rightShoulder,
    effectiveRightHand,
    92,
    88,
    isSideRun ? [-0.6, 0.8] : [1, 0.4]
  );

  // 몸통 앞으로 들어오는 팔 자동 판별 (소매 외곽선 유지!)
  const isLeftFront =
    leftArmInFront ??
    (isSideRun
      ? false
      : effectiveLeftHand.x > -72 ||
        effectiveLeftHand.y < 60 ||
        leftHandItem !== "none");
  const isRightFront =
    rightArmInFront ??
    (isSideRun
      ? true
      : effectiveRightHand.x < 72 ||
        effectiveRightHand.y < 60 ||
        rightHandItem !== "none");

  const isPetrified = expression === "petrified";
  const isDespair = expression === "despair";
  const skinColor = isPetrified ? "#CBD5E1" : EP01_PALETTE.minsuSkin;
  const skinShadow = isPetrified ? "#94A3B8" : EP01_PALETTE.minsuSkinShadow;
  const hoodieColor = isPetrified ? "#94A3B8" : EP01_PALETTE.minsuHoodie;
  const hoodieShadow = isPetrified ? "#64748B" : EP01_PALETTE.minsuHoodieShadow;

  const clampedBlink = Math.min(Math.max(blinkProgress, 0), 1);
  const eyeRy = interpolate(clampedBlink, [0, 1], [10.5, 1.2]);
  const isEyeClosed =
    clampedBlink > 0.72 || expression === "warm-smile" || expression === "relieved";

  // 자연스럽게 좁아지는 후드티 실루엣
  const bodyPath = isSideRun
    ? "M -66 18 C -72 -12, -32 -20, 4 -20 C 44 -20, 74 -8, 68 22 L 72 174 C 42 184, -36 184, -68 174 Z"
    : "M -92 20 C -98 -10, -52 -20, 0 -20 C 52 -20, 98 -10, 92 20 L 96 176 C 58 186, -58 186, -96 176 Z";

  const stringSwing =
    Math.sin(Math.max(0, locomotionPhase - 0.5)) *
    (locomotionMode === "run" ? 16 : 3);

  const renderArm = (
    shoulder: Point2D,
    ik: { joint: Point2D; end: Point2D },
    item: MinsuHandItem,
    isRight: boolean,
    part: "silhouette" | "fill" | "all"
  ) => {
    const forearmAngle =
      (Math.atan2(ik.end.y - ik.joint.y, ik.end.x - ik.joint.x) * 180) /
        Math.PI +
      90;
    const handAngle =
      item === "phone" || item === "pray"
        ? 0
        : Math.max(-38, Math.min(38, forearmAngle * 0.32));

    return (
      <g>
        <SegmentedLimb
          origin={shoulder}
          joint={ik.joint}
          end={ik.end}
          color={hoodieColor}
          cuffColor={part === "silhouette" ? undefined : hoodieShadow}
          thickness={34}
          renderPart={part}
        />
        {part !== "silhouette" ? (
          <CartoonHand
            pos={ik.end}
            angleDeg={handAngle}
            skinColor={skinColor}
            skinShadow={skinShadow}
            pose={mapHandPose(item)}
            flipX={!isRight}
          />
        ) : null}
      </g>
    );
  };

  return (
    <g
      transform={`translate(${x}, ${y + loco.bodyBobY + idleBreath}) scale(${(flipX ? -scale : scale) * squashX}, ${scale * squashY}) rotate(${leanDeg})`}
    >
      {/* 다리 (테이퍼드 팬츠 + 디테일 운동화) */}
      {showLegs ? (
        <g>
          <SegmentedLimb
            origin={leftHip}
            joint={leftLegIK.joint}
            end={leftLegIK.end}
            color={EP01_PALETTE.minsuPants}
            thickness={33}
            renderPart="all"
          />
          <SegmentedLimb
            origin={rightHip}
            joint={rightLegIK.joint}
            end={rightLegIK.end}
            color={EP01_PALETTE.minsuPants}
            thickness={33}
            renderPart="all"
          />
          {[leftLegIK.end, rightLegIK.end].map((foot, fi) => (
            <g key={fi} transform={`translate(${foot.x}, ${foot.y})`}>
              <path
                d="M -22 6 C -22 -4, 4 -6, 26 2 C 36 6, 38 16, 28 18 L -20 18 C -25 18, -24 10, -22 6 Z"
                fill={EP01_PALETTE.minsuShoe}
                stroke={EP01_PALETTE.ink}
                strokeWidth={EP01_STROKE.outer}
                strokeLinejoin="round"
              />
              {/* 밑창 + 앞코 라인 */}
              <path
                d="M -20 14 L 30 14"
                stroke={EP01_PALETTE.minsuShoeSole}
                strokeWidth={6}
                strokeLinecap="round"
              />
              <path
                d="M 4 1 L 12 4 M 12 4 L 18 7"
                stroke={EP01_PALETTE.ink}
                strokeWidth={2.5}
                strokeLinecap="round"
              />
            </g>
          ))}
        </g>
      ) : null}

      {/* 등 뒤 후드 모자 천 (측면 달리기 시 뒤로 펄럭임) */}
      <path
        d={
          isSideRun
            ? `M -48 -14 C ${-94 - Math.abs(stringSwing)} -2, ${-98 - Math.abs(stringSwing)} 34, -52 38 L 16 32 Z`
            : "M -74 -14 C -94 12, -82 42, -46 34 L 46 34 C 82 42, 94 12, 74 -14 Z"
        }
        fill={hoodieShadow}
        stroke={EP01_PALETTE.ink}
        strokeWidth={EP01_STROKE.outer}
        strokeLinejoin="round"
      />

      {/* 뒤쪽 레이어 팔 외곽선 (몸통과 매끄럽게 합침) */}
      {!holdKitten && !isLeftFront
        ? renderArm(leftShoulder, leftArmIK, leftHandItem, false, "silhouette")
        : null}
      {!holdKitten && !isRightFront
        ? renderArm(rightShoulder, rightArmIK, rightHandItem, true, "silhouette")
        : null}

      {/* 목 & 몸통 외곽선 */}
      <rect
        x={-20}
        y={-86}
        width={40}
        height={96}
        rx={16}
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

      {/* 목 채색 + 턱 밑 음영 */}
      <rect x={-20} y={-86} width={40} height={96} rx={16} fill={skinColor} />
      <path d="M -20 -46 Q 0 -32 20 -46 L 20 -64 L -20 -64 Z" fill={skinShadow} />

      {/* 뒤쪽 레이어 팔 채색 */}
      {!holdKitten && !isLeftFront
        ? renderArm(leftShoulder, leftArmIK, leftHandItem, false, "fill")
        : null}
      {!holdKitten && !isRightFront
        ? renderArm(rightShoulder, rightArmIK, rightHandItem, true, "fill")
        : null}

      {/* 회색 후드티 몸통 + 2단 셀 명암 */}
      <path d={bodyPath} fill={hoodieColor} />
      {!isSideRun ? (
        <>
          <path
            d="M -92 20 L -70 20 L -76 176 L -96 176 Z"
            fill={hoodieShadow}
          />
          <path
            d="M 70 20 L 92 20 L 96 176 L 76 176 Z"
            fill={hoodieShadow}
          />
        </>
      ) : (
        <path d="M -66 18 L -42 18 L -46 174 L -68 174 Z" fill={hoodieShadow} />
      )}

      {/* 후드 목깃 V자 겹침 */}
      <path
        d={
          isSideRun
            ? "M -34 -18 Q 8 24 38 -14"
            : "M -40 -18 Q 0 26 40 -18"
        }
        fill="none"
        stroke={EP01_PALETTE.ink}
        strokeWidth={EP01_STROKE.inner}
        strokeLinecap="round"
      />

      {/* 시보리 밑단 곡선 */}
      <path
        d={
          isSideRun
            ? "M -68 156 Q 2 164 72 156 L 72 178 Q 2 186 -68 178 Z"
            : "M -96 154 Q 0 164 96 154 L 96 178 Q 0 188 -96 178 Z"
        }
        fill={hoodieShadow}
        stroke={EP01_PALETTE.ink}
        strokeWidth={EP01_STROKE.inner}
        strokeLinejoin="round"
      />

      {/* 캥거루 앞주머니 */}
      {!isSideRun ? (
        <path
          d="M -58 94 L 58 94 L 68 156 L -68 156 Z"
          fill={hoodieShadow}
          stroke={EP01_PALETTE.ink}
          strokeWidth={EP01_STROKE.inner}
          strokeLinejoin="round"
        />
      ) : null}

      {/* 후드 끈 2줄 (고양이가 주머니에 있을 땐 양옆으로 벌림) */}
      <path
        d={
          isSideRun
            ? `M 8 -2 Q ${26 + stringSwing} 36, ${18 + stringSwing * 1.2} 68`
            : kittenInPocket
              ? `M -28 6 Q ${-52 + stringSwing} 38, ${-48 + stringSwing} 72`
              : `M -18 6 Q ${-22 + stringSwing} 40, ${-16 + stringSwing} 72`
        }
        fill="none"
        stroke={EP01_PALETTE.minsuHoodieString}
        strokeWidth={5.5}
        strokeLinecap="round"
      />
      {!isSideRun ? (
        <path
          d={
            kittenInPocket
              ? `M 28 6 Q ${52 + stringSwing} 38, ${48 + stringSwing} 72`
              : `M 18 6 Q ${22 + stringSwing} 40, ${16 + stringSwing} 72`
          }
          fill="none"
          stroke={EP01_PALETTE.minsuHoodieString}
          strokeWidth={5.5}
          strokeLinecap="round"
        />
      ) : null}

      {/* 후드 주머니 안 고양이 */}
      {kittenInPocket ? (
        <KittenCharacter
          x={0}
          y={94}
          scale={0.62}
          mood={kittenInPocket.mood}
          blinkProgress={kittenInPocket.blinkProgress}
          meowOpen={kittenInPocket.meowOpen}
          pocketMode
          enableIdleMotion={enableIdleMotion && !isPetrified}
        />
      ) : null}

      {/* 전경 레이어 팔 (몸통 위에 그려지므로 소매 외곽선이 절대 사라지지 않음!) */}
      {!holdKitten && isLeftFront
        ? renderArm(leftShoulder, leftArmIK, leftHandItem, false, "all")
        : null}
      {!holdKitten && isRightFront
        ? renderArm(rightShoulder, rightArmIK, rightHandItem, true, "all")
        : null}

      {/* 품에 안은 고양이 + 감싸는 전경 팔 */}
      {holdKitten ? (
        <g>
          <KittenCharacter
            x={isSideRun ? 42 : 6}
            y={isSideRun ? 76 : 78}
            scale={isSideRun ? 0.68 : 0.72}
            mood={holdKitten.mood}
            blinkProgress={holdKitten.blinkProgress}
            tailPhase={holdKitten.tailPhase}
            meowOpen={holdKitten.meowOpen}
            isWet={holdKitten.isWet}
            enableIdleMotion={enableIdleMotion && !isPetrified}
          />
          <SegmentedLimb
            origin={leftShoulder}
            joint={isSideRun ? { x: -12, y: 108 } : { x: -86, y: 102 }}
            end={isSideRun ? { x: 32, y: 112 } : { x: -16, y: 112 }}
            color={hoodieColor}
            cuffColor={hoodieShadow}
            thickness={34}
            renderPart="all"
          />
          {!isSideRun ? (
            <SegmentedLimb
              origin={rightShoulder}
              joint={{ x: 86, y: 102 }}
              end={{ x: 24, y: 112 }}
              color={hoodieColor}
              cuffColor={hoodieShadow}
              thickness={34}
              renderPart="all"
            />
          ) : null}
          <CartoonHand
            pos={isSideRun ? { x: 32, y: 112 } : { x: -16, y: 112 }}
            skinColor={skinColor}
            skinShadow={skinShadow}
            pose="relaxed"
            flipX
          />
          {!isSideRun ? (
            <CartoonHand
              pos={{ x: 24, y: 112 }}
              skinColor={skinColor}
              skinShadow={skinShadow}
              pose="relaxed"
            />
          ) : null}
        </g>
      ) : null}

      {/* 머리 및 표정 */}
      <g transform={`translate(${isSideRun ? 8 : 0}, -112) rotate(${headTiltDeg + idleTilt})`}>
        {/* 귀 (측면일 때는 뒤쪽 귀 하나만 크게) */}
        <g transform={`translate(${-lookX * 0.22}, ${-lookY * 0.16})`}>
          <ellipse
            cx={isSideRun ? -72 : -80}
            cy={10}
            rx={13}
            ry={18}
            fill={skinColor}
            stroke={EP01_PALETTE.ink}
            strokeWidth={EP01_STROKE.outer}
          />
          {!isSideRun ? (
            <ellipse
              cx={80}
              cy={10}
              rx={13}
              ry={18}
              fill={skinColor}
              stroke={EP01_PALETTE.ink}
              strokeWidth={EP01_STROKE.outer}
            />
          ) : null}
        </g>

        {/* 얼굴 윤곽 (절규 시 하관이 길어지는 썰툰 데포르메 + 측면 시 앞코 돌출!) */}
        <path
          d={
            expression === "scream"
              ? "M -80 -10 C -84 -78, 84 -78, 80 -10 C 76 48, 52 94, 0 96 C -52 94, -76 48, -80 -10 Z"
              : isSideRun
                ? "M -74 -12 C -78 -76, 72 -76, 76 -12 L 82 14 C 80 56, 46 78, 0 78 C -46 78, -74 52, -74 -12 Z"
                : "M -80 -10 C -82 -76, 82 -76, 80 -10 C 78 46, 48 76, 0 78 C -48 76, -78 46, -80 -10 Z"
          }
          fill={skinColor}
          stroke={EP01_PALETTE.ink}
          strokeWidth={EP01_STROKE.outer}
          strokeLinejoin="round"
        />

        {/* 절망 / 석화 극화 상단 그림자 그라데이션 */}
        {isDespair || isPetrified ? (
          <path
            d="M -76 -24 Q 0 -2 76 -24 A 80 72 0 0 0 -76 -24 Z"
            fill={isDespair ? "#1E1B4B" : "#334155"}
            opacity={isDespair ? 0.56 : 0.44}
          />
        ) : null}

        {/* 극화체 석화: 먹선 해칭 + 돌 균열 (씬 10 전용) */}
        {isPetrified ? (
          <g>
            {/* 광대/볼 먹선 해칭 */}
            <g stroke="#334155" strokeWidth={2.5} strokeLinecap="round" opacity={0.75}>
              <line x1={-60} y1={16} x2={-48} y2={28} />
              <line x1={-52} y1={18} x2={-40} y2={30} />
              <line x1={-44} y1={20} x2={-32} y2={32} />
              <line x1={60} y1={16} x2={48} y2={28} />
              <line x1={52} y1={18} x2={40} y2={30} />
              <line x1={44} y1={20} x2={32} y2={32} />
            </g>
            {/* 돌 균열(Crack) 선 */}
            <path
              d="M -42 -42 L -32 -24 L -40 -14 L -28 -2 M 46 18 L 36 32 L 42 46"
              fill="none"
              stroke={EP01_PALETTE.ink}
              strokeWidth={3.2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        ) : null}

        {/* 이목구비 (측면 질주 시 앞쪽으로 시프트) */}
        <g transform={`translate(${lookX + (isSideRun ? 20 : 0) + idleEyeX}, ${lookY})`}>
          {expression === "warm-smile" || expression === "hopeful-joy" ? (
            <>
              <ellipse cx={-44} cy={18} rx={14} ry={7} fill={EP01_PALETTE.blush} opacity={0.68} />
              <ellipse cx={44} cy={18} rx={14} ry={7} fill={EP01_PALETTE.blush} opacity={0.68} />
            </>
          ) : null}

          {/* 다크서클 */}
          <g stroke="#64748B" strokeWidth={2.6} strokeLinecap="round" opacity={0.65}>
            <path d="M -38 14 Q -28 19 -18 14" fill="none" />
            <path d="M 16 14 Q 26 19 36 14" fill="none" />
          </g>

          {/* 이마/관자놀이 핏대 (씬 05 억울/분노) */}
          {expression === "outraged" ? (
            <g transform="translate(52, -16)" stroke="#DC2626" strokeWidth={4} strokeLinecap="round" fill="none">
              <path d="M -8 -8 Q -2 -2 -8 4" />
              <path d="M 8 -8 Q 2 -2 8 4" />
              <path d="M -10 -10 Q -2 -4 6 -10" />
              <path d="M -6 8 Q 2 2 10 8" />
            </g>
          ) : null}

          <MinsuEyebrows expression={expression} />
          <MinsuEyes
            expression={expression}
            eyeRy={eyeRy}
            isClosed={isEyeClosed}
            skinColor={skinColor}
          />

          {/* 코 (측면일 때 뾰족 코 강조) */}
          <path
            d={isSideRun ? "M 8 4 L 20 14 L 8 18" : "M -3 11 L 2 16 L -2 18"}
            fill="none"
            stroke={EP01_PALETTE.ink}
            strokeWidth={3.2}
            strokeLinecap="round"
          />

          <MinsuMouth expression={expression} mouthOpen={mouthOpen} />

          {/* 식은땀 방울 */}
          {(expression === "panicked" ||
            expression === "pleading" ||
            expression === "petrified" ||
            sweatDropProgress > 0) && (
            <path
              d={`M 54 ${-18 + sweatDropProgress * 40} C 47 ${-6 + sweatDropProgress * 40}, 49 ${6 + sweatDropProgress * 40}, 55 ${6 + sweatDropProgress * 40} C 61 ${6 + sweatDropProgress * 40}, 63 ${-6 + sweatDropProgress * 40}, 54 ${-18 + sweatDropProgress * 40} Z`}
              fill={EP01_PALETTE.sweatBlue}
              stroke={EP01_PALETTE.ink}
              strokeWidth={3}
            />
          )}
        </g>

        {/* 짧은 검은 머리 + 2차 관성 바보털 */}
        <path
          d={
            isSideRun
              ? "M -84 -10 C -88 -84, 78 -86, 76 -22 C 62 -46, 38 -42, 22 -22 C 6 -48, -22 -46, -42 -22 C -58 -36, -72 -28, -84 -10 Z"
              : "M -86 -12 C -88 -86, 88 -86, 86 -12 C 72 -44, 48 -46, 34 -24 C 20 -50, 4 -48, -6 -22 C -22 -48, -46 -46, -60 -24 C -70 -42, -80 -34, -86 -12 Z"
          }
          fill={EP01_PALETTE.minsuHair}
          stroke={EP01_PALETTE.ink}
          strokeWidth={EP01_STROKE.outer}
          strokeLinejoin="round"
        />
        <path
          d={
            isSideRun
              ? `M -16 -74 Q ${-38 - stringSwing * 0.4} -104 ${-52 - stringSwing * 0.5} -86 Q -28 -76 -10 -72 Z`
              : `M -4 -76 Q ${8 + stringSwing * 0.35} -106 ${24 + stringSwing * 0.45} -94 Q 10 -84 6 -74 Z`
          }
          fill={EP01_PALETTE.minsuHair}
          stroke={EP01_PALETTE.ink}
          strokeWidth={EP01_STROKE.inner}
          strokeLinejoin="round"
        />

        {/* 엔딩 영혼 가출 효과 (머리 앞·위쪽 여백으로 선명하게 떠오름) */}
        {isDespair ? (
          <g
            transform={`translate(46, ${-98 - soulFloatOffset * 88})`}
            opacity={0.88}
          >
            <path
              d="M 0 58 C -16 42, -26 16, -24 -6 C -22 -30, 22 -30, 24 -6 C 26 16, 12 42, 0 58 Z"
              fill="#E0F2FE"
              stroke="#38BDF8"
              strokeWidth={3.5}
            />
            <circle cx={-8} cy={-8} r={3} fill="#0F172A" />
            <circle cx={8} cy={-8} r={3} fill="#0F172A" />
            <ellipse cx={0} cy={4} rx={4} ry={5} fill="#0F172A" />
          </g>
        ) : null}
      </g>
    </g>
  );
};

const MinsuEyebrows: React.FC<{ readonly expression: MinsuExpression }> = ({
  expression,
}) => {
  if (expression === "scream" || expression === "outraged") {
    return (
      <g stroke={EP01_PALETTE.ink} strokeWidth={6.5} strokeLinecap="round">
        <line x1={-44} y1={-32} x2={-14} y2={-16} />
        <line x1={14} y1={-16} x2={44} y2={-32} />
      </g>
    );
  }
  if (expression === "pleading" || expression === "hesitant" || expression === "despair") {
    return (
      <g stroke={EP01_PALETTE.ink} strokeWidth={5.5} strokeLinecap="round">
        <line x1={-42} y1={-14} x2={-14} y2={-26} />
        <line x1={14} y1={-26} x2={42} y2={-14} />
      </g>
    );
  }
  if (expression === "confused" || expression === "hopeful-joy") {
    return (
      <g stroke={EP01_PALETTE.ink} strokeWidth={5.5} strokeLinecap="round">
        <path d="M -42 -24 Q -29 -34 -16 -24" fill="none" />
        <path d="M 16 -24 Q 29 -34 42 -24" fill="none" />
      </g>
    );
  }
  return (
    <g stroke={EP01_PALETTE.ink} strokeWidth={5.5} strokeLinecap="round">
      <line x1={-42} y1={-22} x2={-16} y2={-22} />
      <line x1={16} y1={-22} x2={42} y2={-22} />
    </g>
  );
};

const MinsuEyes: React.FC<{
  readonly expression: MinsuExpression;
  readonly eyeRy: number;
  readonly isClosed: boolean;
  readonly skinColor: string;
}> = ({ expression, eyeRy, isClosed, skinColor }) => {
  if (expression === "scream") {
    // 톱니형 충격 눈 + 지진 동공
    return (
      <g>
        <ellipse cx={-28} cy={-2} rx={16} ry={17} fill="#FFFFFF" stroke={EP01_PALETTE.ink} strokeWidth={4.5} />
        <ellipse cx={28} cy={-2} rx={16} ry={17} fill="#FFFFFF" stroke={EP01_PALETTE.ink} strokeWidth={4.5} />
        <circle cx={-27} cy={-2} r={3.8} fill={EP01_PALETTE.ink} />
        <circle cx={29} cy={0} r={2.8} fill={EP01_PALETTE.ink} />
        <circle cx={-28} cy={-2} r={8} fill="none" stroke={EP01_PALETTE.ink} strokeWidth={1.8} strokeDasharray="3 3" />
        <circle cx={28} cy={-2} r={8} fill="none" stroke={EP01_PALETTE.ink} strokeWidth={1.8} strokeDasharray="3 3" />
      </g>
    );
  }

  if (expression === "outraged") {
    // 억울하게 치켜뜬 반달 눈
    return (
      <g>
        <path d="M -42 -6 A 14 14 0 0 0 -14 -6 Z" fill="#FFFFFF" stroke={EP01_PALETTE.ink} strokeWidth={4} strokeLinejoin="round" />
        <circle cx={-26} cy={-1} r={4.5} fill={EP01_PALETTE.ink} />
        <path d="M 14 -6 A 14 14 0 0 0 42 -6 Z" fill="#FFFFFF" stroke={EP01_PALETTE.ink} strokeWidth={4} strokeLinejoin="round" />
        <circle cx={26} cy={-1} r={4.5} fill={EP01_PALETTE.ink} />
      </g>
    );
  }

  if (expression === "petrified") {
    // 초점 잃은 비대칭 점눈
    return (
      <g>
        <ellipse cx={-28} cy={-2} rx={15} ry={15} fill="#F8FAFC" stroke={EP01_PALETTE.ink} strokeWidth={4.5} />
        <ellipse cx={28} cy={-2} rx={15} ry={15} fill="#F8FAFC" stroke={EP01_PALETTE.ink} strokeWidth={4.5} />
        <circle cx={-29} cy={-3} r={2.2} fill={EP01_PALETTE.ink} />
        <circle cx={26} cy={2} r={2.2} fill={EP01_PALETTE.ink} />
      </g>
    );
  }

  if (expression === "despair") {
    // 푹 꺼진 눈자위 + 쌍눈물 폭포
    return (
      <g>
        <path d="M -42 -2 Q -28 10 -14 -2" fill="none" stroke={EP01_PALETTE.ink} strokeWidth={5} strokeLinecap="round" />
        <path d="M 14 -2 Q 28 10 42 -2" fill="none" stroke={EP01_PALETTE.ink} strokeWidth={5} strokeLinecap="round" />
        <path d="M -34 4 L -38 48 M -24 6 L -26 52" stroke="#60A5FA" strokeWidth={5} strokeLinecap="round" opacity={0.85} />
        <path d="M 34 4 L 38 48 M 24 6 L 26 52" stroke="#60A5FA" strokeWidth={5} strokeLinecap="round" opacity={0.85} />
      </g>
    );
  }

  if (expression === "pleading") {
    return (
      <g>
        <circle cx={-28} cy={-2} r={13} fill={EP01_PALETTE.ink} />
        <circle cx={-32} cy={-6} r={5} fill="#FFFFFF" />
        <ellipse cx={-26} cy={7} rx={6} ry={3.5} fill="#93C5FD" />
        <circle cx={28} cy={-2} r={13} fill={EP01_PALETTE.ink} />
        <circle cx={24} cy={-6} r={5} fill="#FFFFFF" />
        <ellipse cx={30} cy={7} rx={6} ry={3.5} fill="#93C5FD" />
      </g>
    );
  }

  if (expression === "hopeful-joy") {
    return (
      <g>
        <circle cx={-28} cy={-2} r={13} fill={EP01_PALETTE.ink} />
        <circle cx={-32} cy={-6} r={4.8} fill="#FFFFFF" />
        <polygon points="-24,2 -22,6 -18,4 -22,8 -24,12 -26,8 -30,4 -26,6" fill="#FDE047" />
        <circle cx={28} cy={-2} r={13} fill={EP01_PALETTE.ink} />
        <circle cx={24} cy={-6} r={4.8} fill="#FFFFFF" />
        <polygon points="32,2 34,6 38,4 34,8 32,12 30,8 26,4 30,6" fill="#FDE047" />
      </g>
    );
  }

  if (isClosed) {
    const isHappy = expression === "warm-smile";
    return (
      <g fill="none" stroke={EP01_PALETTE.ink} strokeWidth={4.8} strokeLinecap="round">
        <path d={isHappy ? "M -40 0 Q -28 -12 -16 0" : "M -40 -2 Q -28 5 -16 -2"} />
        <path d={isHappy ? "M 16 0 Q 28 -12 40 0" : "M 16 -2 Q 28 5 40 -2"} />
      </g>
    );
  }

  const isTired = expression === "tired" || expression === "hesitant";
  return (
    <g>
      <ellipse cx={-28} cy={-2} rx={11} ry={eyeRy} fill="#FFFFFF" stroke={EP01_PALETTE.ink} strokeWidth={4} />
      <circle cx={-28} cy={-1} r={Math.min(5.5, eyeRy * 0.7)} fill={EP01_PALETTE.ink} />
      <ellipse cx={28} cy={-2} rx={11} ry={eyeRy} fill="#FFFFFF" stroke={EP01_PALETTE.ink} strokeWidth={4} />
      <circle cx={28} cy={-1} r={Math.min(5.5, eyeRy * 0.7)} fill={EP01_PALETTE.ink} />
      {isTired ? (
        <>
          <rect x={-42} y={-15} width={28} height={11} fill={skinColor} />
          <line x1={-41} y1={-4} x2={-15} y2={-4} stroke={EP01_PALETTE.ink} strokeWidth={4.5} strokeLinecap="round" />
          <rect x={14} y={-15} width={28} height={11} fill={skinColor} />
          <line x1={15} y1={-4} x2={41} y2={-4} stroke={EP01_PALETTE.ink} strokeWidth={4.5} strokeLinecap="round" />
        </>
      ) : null}
    </g>
  );
};

const MinsuMouth: React.FC<{
  readonly expression: MinsuExpression;
  readonly mouthOpen: number;
}> = ({ expression, mouthOpen }) => {
  if (expression === "scream") {
    // 턱 빠짐 대형 절규 입 + 치아 + 혀
    const h = 38 + mouthOpen * 18;
    return (
      <g>
        <path
          d={`M -34 24 Q 0 16 34 24 Q 40 ${24 + h} 0 ${28 + h} Q -40 ${24 + h} -34 24 Z`}
          fill="#7F1D1D"
          stroke={EP01_PALETTE.ink}
          strokeWidth={4.8}
          strokeLinejoin="round"
        />
        <ellipse cx={0} cy={22 + h * 0.76} rx={16} ry={8} fill="#FB7185" />
        <path d="M -26 26 L 26 26" stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" />
        <path d={`M -18 ${22 + h} L 18 ${22 + h}`} stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" />
      </g>
    );
  }

  if (expression === "despair") {
    return (
      <ellipse
        cx={0}
        cy={38}
        rx={16}
        ry={22}
        fill="#450A0A"
        stroke={EP01_PALETTE.ink}
        strokeWidth={4.5}
      />
    );
  }

  if (expression === "outraged") {
    return (
      <path
        d={`M -24 30 Q 0 ${24 - mouthOpen * 8} 24 30 L 20 ${42 + mouthOpen * 10} Q 0 46 -20 ${42 + mouthOpen * 10} Z`}
        fill="#991B1B"
        stroke={EP01_PALETTE.ink}
        strokeWidth={4.2}
        strokeLinejoin="round"
      />
    );
  }

  if (mouthOpen > 0.14) {
    return (
      <ellipse
        cx={0}
        cy={34}
        rx={12 + mouthOpen * 6}
        ry={4 + mouthOpen * 12}
        fill="#991B1B"
        stroke={EP01_PALETTE.ink}
        strokeWidth={4}
      />
    );
  }

  if (expression === "warm-smile" || expression === "hopeful-joy") {
    return (
      <path
        d="M -18 30 Q 0 44 18 30"
        fill="none"
        stroke={EP01_PALETTE.ink}
        strokeWidth={4.8}
        strokeLinecap="round"
      />
    );
  }

  if (expression === "petrified") {
    return (
      <rect
        x={-16}
        y={33}
        width={32}
        height={9}
        rx={4}
        fill="#334155"
        stroke={EP01_PALETTE.ink}
        strokeWidth={4}
      />
    );
  }

  if (expression === "panicked") {
    return (
      <path
        d="M -20 38 Q -10 31 0 38 Q 10 31 20 38"
        fill="none"
        stroke={EP01_PALETTE.ink}
        strokeWidth={4.5}
        strokeLinecap="round"
      />
    );
  }

  if (expression === "confused") {
    return (
      <circle
        cx={0}
        cy={34}
        r={7}
        fill="#B91C1C"
        stroke={EP01_PALETTE.ink}
        strokeWidth={4}
      />
    );
  }

  return (
    <path
      d="M -14 35 Q 0 31 14 35"
      fill="none"
      stroke={EP01_PALETTE.ink}
      strokeWidth={4.5}
      strokeLinecap="round"
    />
  );
};
