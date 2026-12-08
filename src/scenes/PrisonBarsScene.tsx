import type React from "react";
import { AbsoluteFill, Easing, Sequence, interpolate, useCurrentFrame } from "remotion";
import { GeneralHead, GeneralTorso } from "../components/GeneralCharacter";
import { KoreanSubtitle } from "../components/KoreanSubtitle";
import { PALETTE, STROKE } from "../styles/theme";
import { CartoonArmSleeve, solveArmIK } from "../utils/ik";

const BAR_POSITIONS = [250, 510, 770, 1150, 1410, 1670] as const;

type GrippingFistProps = {
  readonly x: number;
  readonly y: number;
  readonly side: "left" | "right";
};

/**
 * 쇠창살 앞 레이어에 그려지는 주먹.
 * 손가락 마디가 쇠창살을 앞에서 감싸 쥔 입체감을 준다.
 */
const GrippingFist: React.FC<GrippingFistProps> = ({ x, y, side }) => {
  const dir = side === "left" ? 1 : -1;
  return (
    <g transform={`translate(${x}, ${y})`}>
      <ellipse
        cx={dir * 16}
        cy={-18}
        rx={12}
        ry={9}
        fill={PALETTE.faceWhite}
        stroke={PALETTE.ink}
        strokeWidth={STROKE.inner}
      />
      {[-15, -5, 5, 15].map((dy, idx) => (
        <rect
          key={idx}
          x={-18}
          y={dy - 5}
          width={36}
          height={11}
          rx={5.5}
          fill={PALETTE.faceWhite}
          stroke={PALETTE.ink}
          strokeWidth={STROKE.inner}
        />
      ))}
    </g>
  );
};

/**
 * 장면 2 (144 frames / 4.8초):
 * 조선 목조 옥사 안에서 소복 차림의 장군이 고개를 숙이고 있다가,
 * 두 손으로 쇠창살을 꽉 잡고 결연하게 고개를 들어 올리는 장면.
 */
export const PrisonBarsScene: React.FC = () => {
  const frame = useCurrentFrame();

  // 전체 카메라 미세 줌인
  const cameraScale = interpolate(frame, [0, 143], [1.0, 1.045], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // 호흡과 미세 몸 흔들림
  const breathY = Math.sin(frame / 12) * 3;
  const torsoSwayDeg = Math.sin(frame / 15) * 1.0;

  // 창살을 잡을 때 몸이 앞으로 당겨지는 움직임
  const torsoPullY = interpolate(frame, [30, 52], [0, -14], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const torsoScale = interpolate(frame, [30, 52], [1.0, 1.035], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  // 힘을 주어 창살을 잡는 순간의 미세 떨림 및 창살 진동
  const strainWeight = interpolate(frame, [38, 44, 54, 60], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const strainShake = Math.sin(frame * 1.1) * 1.2 * strainWeight;

  const barVibrationAmp = interpolate(frame, [40, 44, 52], [0, 2.2, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const barShakeX = Math.sin((frame - 40) * 1.8) * barVibrationAmp;

  // 새벽빛 줄기 (고개를 들수록 은은히 밝아짐)
  const dawnOpacity = interpolate(frame, [50, 102], [0.07, 0.24], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // 양팔 IK 목표점 (0~18f 내려진 손 -> 42~44f 쇠창살 잡기 완료)
  const handRX = interpolate(frame, [0, 16, 42, 143], [805, 800, 770, 770], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.25, 1, 0.5, 1),
  });
  const handRY =
    interpolate(frame, [0, 16, 42, 143], [820, 810, 588, 585], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.bezier(0.25, 1, 0.5, 1),
    }) +
    (frame >= 42 ? breathY * 0.35 : 0);

  const handLX = interpolate(frame, [0, 18, 44, 143], [1115, 1120, 1150, 1150], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.25, 1, 0.5, 1),
  });
  const handLY =
    interpolate(frame, [0, 18, 44, 143], [820, 810, 588, 585], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.bezier(0.25, 1, 0.5, 1),
    }) +
    (frame >= 44 ? breathY * 0.35 : 0);

  // 어깨 좌표 (몸통 y=590 + breathY + torsoPullY 기준)
  const torsoY = 590 + breathY + torsoPullY;
  const shoulderR = {
    x: 846 + strainShake,
    y: torsoY + 24,
  };
  const shoulderL = {
    x: 1074 + strainShake,
    y: torsoY + 24,
  };

  const armR = solveArmIK(
    shoulderR,
    { x: handRX + (frame >= 40 ? barShakeX : 0), y: handRY },
    148,
    138,
    [-0.85, 0.55]
  );
  const armL = solveArmIK(
    shoulderL,
    { x: handLX + (frame >= 42 ? barShakeX : 0), y: handLY },
    148,
    138,
    [0.85, 0.55]
  );

  // 고개 들기 애니메이션 (52~98f) - 목이 빈틈없이 연결되고 상하 대비가 선명함
  const headY =
    interpolate(frame, [0, 50, 98], [520, 516, 472], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.bezier(0.22, 1, 0.36, 1),
    }) +
    breathY +
    torsoPullY;

  const headRotateDeg = interpolate(frame, [0, 50, 98], [10, 9, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const lookY = interpolate(frame, [0, 50, 98], [22, 20, -8], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const lookX = Math.sin(frame / 22) * 1.5;

  const browAngleDeg = interpolate(frame, [0, 50, 98], [-8, -7, 13], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  // 0~58f 감은 눈 -> 58~70f 눈 뜨기 -> 108~114f 자연스러운 눈 깜빡임 1회
  const openEyesProgress = interpolate(frame, [58, 70], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const midBlink = interpolate(frame, [108, 111, 114], [0, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const blinkProgress = Math.max(openEyesProgress, midBlink);

  const isGrippingBars = frame >= 38;

  return (
    <AbsoluteFill style={{ backgroundColor: PALETTE.prisonWallDark }}>
      <svg
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
        style={{
          display: "block",
          scale: `${cameraScale}`,
          transformOrigin: "50% 48%",
        }}
      >
        {/* 옥사 배경 벽면 & 목조 기둥 */}
        <rect x={0} y={0} width={1920} height={1080} fill={PALETTE.prisonWall} />
        <rect x={0} y={0} width={1920} height={155} fill={PALETTE.prisonWallDark} />

        {/* 뒤쪽 목조 기둥들 */}
        {[90, 1730].map((px) => (
          <rect
            key={px}
            x={px}
            y={0}
            width={100}
            height={1080}
            fill={PALETTE.timberDark}
            stroke={PALETTE.ink}
            strokeWidth={STROKE.outer}
          />
        ))}
        <rect x={0} y={0} width={1920} height={120} fill={PALETTE.timberMid} stroke={PALETTE.ink} strokeWidth={STROKE.outer} />

        {/* 우상단 작은 옥사 창문과 새벽빛 */}
        <g>
          <rect x={1360} y={200} width={230} height={170} rx={6} fill={PALETTE.dawnLight} stroke={PALETTE.ink} strokeWidth={STROKE.outer} />
          <line x1={1437} y1={200} x2={1437} y2={370} stroke={PALETTE.timberDark} strokeWidth={10} />
          <line x1={1513} y1={200} x2={1513} y2={370} stroke={PALETTE.timberDark} strokeWidth={10} />
          <line x1={1360} y1={285} x2={1590} y2={285} stroke={PALETTE.timberDark} strokeWidth={10} />
          <polygon points="1360,200 1590,370 1050,960 680,960" fill={PALETTE.dawnLight} opacity={dawnOpacity} />
        </g>

        {/* 레이어 2: 쇠창살 뒤 장군 캐릭터 (2-패스 실루엣 합치기로 매끄러운 어깨 연결) */}
        <g>
          {/* 패스 1: 몸통 + 양팔 통합 검은 외곽선 */}
          <GeneralTorso
            variant="prison-hanbok"
            x={960 + strainShake}
            y={torsoY}
            scale={torsoScale}
            swayDeg={torsoSwayDeg}
            renderPart="silhouette"
          />
          <CartoonArmSleeve
            shoulder={shoulderR}
            elbow={armR.elbow}
            hand={armR.hand}
            sleeveColor={PALETTE.hanbokCream}
            cuffColor={PALETTE.hanbokCollar}
            thickness={48}
            renderPart="silhouette"
          />
          <CartoonArmSleeve
            shoulder={shoulderL}
            elbow={armL.elbow}
            hand={armL.hand}
            sleeveColor={PALETTE.hanbokCream}
            cuffColor={PALETTE.hanbokCollar}
            thickness={48}
            renderPart="silhouette"
          />

          {/* 패스 2: 양팔 채색 + 몸통 채색 */}
          <CartoonArmSleeve
            shoulder={shoulderR}
            elbow={armR.elbow}
            hand={armR.hand}
            sleeveColor={PALETTE.hanbokCream}
            cuffColor={PALETTE.hanbokCollar}
            thickness={48}
            renderPart="fill"
          />
          <CartoonArmSleeve
            shoulder={shoulderL}
            elbow={armL.elbow}
            hand={armL.hand}
            sleeveColor={PALETTE.hanbokCream}
            cuffColor={PALETTE.hanbokCollar}
            thickness={48}
            renderPart="fill"
          />
          <GeneralTorso
            variant="prison-hanbok"
            x={960 + strainShake}
            y={torsoY}
            scale={torsoScale}
            swayDeg={torsoSwayDeg}
            renderPart="fill"
          />

          {/* 창살을 잡기 전(0~37f) 올라오는 양손 */}
          {!isGrippingBars ? (
            <g>
              <circle cx={armR.hand.x} cy={armR.hand.y} r={19} fill={PALETTE.faceWhite} stroke={PALETTE.ink} strokeWidth={STROKE.outer} />
              <circle cx={armL.hand.x} cy={armL.hand.y} r={19} fill={PALETTE.faceWhite} stroke={PALETTE.ink} strokeWidth={STROKE.outer} />
            </g>
          ) : null}

          {/* 장군 얼굴 */}
          <GeneralHead
            variant="prison-hanbok"
            x={960 + strainShake}
            y={headY}
            scale={1.04}
            headRotateDeg={headRotateDeg}
            lookX={lookX}
            lookY={lookY}
            blinkProgress={blinkProgress}
            browAngleDeg={browAngleDeg}
          />
        </g>

        {/* 하단 옥사 나무 턱 (장군 하반신을 자연스럽게 가려 안정감 확보) */}
        <rect
          x={0}
          y={855}
          width={1920}
          height={225}
          fill={PALETTE.timberDark}
          stroke={PALETTE.ink}
          strokeWidth={STROKE.outer}
        />

        {/* 레이어 3: 옥사 쇠창살 (가로보 + 6개 수직 창살) */}
        <g transform={`translate(${barShakeX}, 0)`}>
          {BAR_POSITIONS.map((bx) => (
            <g key={bx}>
              <rect
                x={bx - 13}
                y={120}
                width={26}
                height={850}
                fill={PALETTE.ironBar}
                stroke={PALETTE.ink}
                strokeWidth={STROKE.outer}
              />
              <line
                x1={bx - 4}
                y1={140}
                x2={bx - 4}
                y2={945}
                stroke={PALETTE.ironHighlight}
                strokeWidth={4}
                strokeLinecap="round"
              />
            </g>
          ))}

          <rect x={40} y={125} width={1840} height={36} rx={6} fill={PALETTE.ironBar} stroke={PALETTE.ink} strokeWidth={STROKE.outer} />
          <rect x={40} y={945} width={1840} height={38} rx={6} fill={PALETTE.ironBar} stroke={PALETTE.ink} strokeWidth={STROKE.outer} />
        </g>

        {/* 레이어 4: 쇠창살을 앞에서 감싸 쥔 두 주먹 */}
        {isGrippingBars ? (
          <g transform={`translate(${barShakeX}, 0)`}>
            <GrippingFist x={770} y={armR.hand.y} side="left" />
            <GrippingFist x={1150} y={armL.hand.y} side="right" />
          </g>
        ) : null}
      </svg>

      {/* 한국어 교육용 자막 */}
      <Sequence from={12} durationInFrames={60}>
        <KoreanSubtitle text="억울한 옥살이 속에서도 꺾이지 않는 마음," />
      </Sequence>
      <Sequence from={76} durationInFrames={64}>
        <KoreanSubtitle text="차가운 쇠창살을 잡고 다시 고개를 듭니다." />
      </Sequence>
    </AbsoluteFill>
  );
};
