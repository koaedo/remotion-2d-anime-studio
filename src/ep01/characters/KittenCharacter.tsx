import type React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { EP01_PALETTE, EP01_STROKE } from "../theme";

export type KittenMood =
  | "scared"
  | "curious"
  | "happy-lick"
  | "cozy"
  | "deadpan";

export type KittenCharacterProps = {
  readonly x?: number;
  readonly y?: number;
  readonly scale?: number;
  readonly flipX?: boolean;
  readonly mood?: KittenMood;
  readonly headTiltDeg?: number;
  readonly leftEarDeg?: number;
  readonly rightEarDeg?: number;
  readonly tailPhase?: number;
  readonly tailDroop?: number;
  readonly blinkProgress?: number;
  readonly meowOpen?: number;
  readonly lickProgress?: number;
  readonly shiverFrame?: number;
  readonly shiverAmount?: number;
  readonly isWet?: boolean;
  readonly pocketMode?: boolean;
  readonly enableIdleMotion?: boolean;
};

/**
 * V2 리메이크 치즈 새끼 고양이 캐릭터 컴포넌트.
 * 복슬복슬한 볼털, S자 곡선 꼬리(줄무늬 포함), 귀 솜털, 앞발 디테일을 갖췄다.
 */
export const KittenCharacter: React.FC<KittenCharacterProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  flipX = false,
  mood = "curious",
  headTiltDeg = 0,
  leftEarDeg = 0,
  rightEarDeg = 0,
  tailPhase = 0,
  tailDroop = 0,
  blinkProgress = 0,
  meowOpen = 0,
  lickProgress = 0,
  shiverFrame = 0,
  shiverAmount = 0,
  isWet = false,
  pocketMode = false,
  enableIdleMotion = true,
}) => {
  const sceneFrame = useCurrentFrame();
  const idleBreath = enableIdleMotion ? Math.sin(sceneFrame * 0.1) * 1.5 : 0;
  const idleEarL = enableIdleMotion ? Math.sin(sceneFrame * 0.14) * 2.8 : 0;
  const idleEarR = enableIdleMotion ? -Math.sin(sceneFrame * 0.14 + 0.6) * 2.8 : 0;
  const idleHeadY = enableIdleMotion ? Math.sin(sceneFrame * 0.1) * 1.2 : 0;

  const shiverX =
    shiverAmount > 0 ? Math.sin(shiverFrame * 2.5) * 4.5 * shiverAmount : 0;
  const shiverY =
    shiverAmount > 0 ? Math.cos(shiverFrame * 3.1) * 2.2 * shiverAmount : 0;

  const clampedBlink = Math.min(Math.max(blinkProgress, 0), 1);
  const eyeScaleY = interpolate(clampedBlink, [0, 1], [1, 0.08]);
  const isClosed = clampedBlink > 0.75 || mood === "cozy";

  // 막대기 형태를 폐기한 부드러운 S자 곡선 꼬리 (몸통 오른쪽 옆으로 동그랗게 말림)
  const wag = Math.sin(tailPhase) * 11;
  const tailDroopY = tailDroop * 34;
  const tStartX = 36;
  const tStartY = 34;
  const tC1X = 64 + wag * 0.4;
  const tC1Y = 34 + tailDroopY * 0.4;
  const tMidX = 66 + wag * 0.8;
  const tMidY = 6 + tailDroopY * 0.7;
  const tC2X = 68 + wag;
  const tC2Y = -20 + tailDroopY * 0.9;
  const tTipX = 52 + wag * 1.15;
  const tTipY = -22 + tailDroopY;

  const tailPathD = `M ${tStartX} ${tStartY} C ${tC1X} ${tC1Y}, ${tMidX} ${tMidY}, ${tMidX} ${tMidY} C ${tC2X} ${tC2Y}, ${tTipX + 8} ${tTipY - 6}, ${tTipX} ${tTipY}`;

  const wetEarOffset = isWet ? -26 : 0;

  return (
    <g
      transform={`translate(${x + shiverX}, ${y + shiverY + idleBreath}) scale(${flipX ? -scale : scale}, ${scale})`}
    >
      {/* 부드럽게 말린 S자 치즈 꼬리 */}
      {!pocketMode ? (
        <g>
          <path
            d={tailPathD}
            fill="none"
            stroke={EP01_PALETTE.ink}
            strokeWidth={24}
            strokeLinecap="round"
          />
          <path
            d={tailPathD}
            fill="none"
            stroke={EP01_PALETTE.catBody}
            strokeWidth={13}
            strokeLinecap="round"
          />
          {/* 꼬리 줄무늬 및 하얀 팁 */}
          <circle cx={tMidX} cy={tMidY} r={4.5} fill={EP01_PALETTE.catStripe} />
          <circle cx={tTipX} cy={tTipY} r={6} fill={EP01_PALETTE.catBelly} />
        </g>
      ) : null}

      {/* 몸통 & 짧은 다리 */}
      {!pocketMode ? (
        <g>
          {/* 뒷다리 양쪽 */}
          <ellipse
            cx={-27}
            cy={52}
            rx={15}
            ry={13}
            fill={EP01_PALETTE.catBody}
            stroke={EP01_PALETTE.ink}
            strokeWidth={EP01_STROKE.outer}
          />
          <ellipse
            cx={27}
            cy={52}
            rx={15}
            ry={13}
            fill={EP01_PALETTE.catBody}
            stroke={EP01_PALETTE.ink}
            strokeWidth={EP01_STROKE.outer}
          />

          {/* 몸통 */}
          <ellipse
            cx={0}
            cy={24}
            rx={42}
            ry={36}
            fill={EP01_PALETTE.catBody}
            stroke={EP01_PALETTE.ink}
            strokeWidth={EP01_STROKE.outer}
          />
          {/* 하단 셀 명암 & 하얀 가슴털 */}
          <path
            d="M -38 30 A 42 36 0 0 0 38 30 A 38 26 0 0 1 -38 30 Z"
            fill={EP01_PALETTE.catStripe}
            opacity={0.28}
          />
          <ellipse cx={0} cy={31} rx={23} ry={21} fill={EP01_PALETTE.catBelly} />

          {/* 옆구리 줄무늬 */}
          <path
            d="M -33 14 Q -22 19 -17 11 M -35 26 Q -24 30 -20 24"
            fill="none"
            stroke={EP01_PALETTE.catStripe}
            strokeWidth={4.8}
            strokeLinecap="round"
          />
          <path
            d="M 33 14 Q 22 19 17 11 M 35 26 Q 24 30 20 24"
            fill="none"
            stroke={EP01_PALETTE.catStripe}
            strokeWidth={4.8}
            strokeLinecap="round"
          />

          {/* 짧은 앞다리 2개 + 발가락 라인 */}
          <g>
            <path
              d="M -22 35 L -23 61 C -23 68, -7 68, -7 61 L -7 35 Z"
              fill={EP01_PALETTE.catBelly}
              stroke={EP01_PALETTE.ink}
              strokeWidth={EP01_STROKE.inner}
              strokeLinejoin="round"
            />
            <line x1={-15} y1={59} x2={-15} y2={65} stroke={EP01_PALETTE.ink} strokeWidth={2.5} strokeLinecap="round" />
            <path
              d="M 7 35 L 7 61 C 7 68, 23 68, 23 61 L 22 35 Z"
              fill={EP01_PALETTE.catBelly}
              stroke={EP01_PALETTE.ink}
              strokeWidth={EP01_STROKE.inner}
              strokeLinejoin="round"
            />
            <line x1={15} y1={59} x2={15} y2={65} stroke={EP01_PALETTE.ink} strokeWidth={2.5} strokeLinecap="round" />
          </g>
        </g>
      ) : (
        /* 후드티 주머니 속 앞발 2개 */
        <g>
          <ellipse
            cx={-26}
            cy={24}
            rx={13}
            ry={11}
            fill={EP01_PALETTE.catBelly}
            stroke={EP01_PALETTE.ink}
            strokeWidth={EP01_STROKE.inner}
          />
          <ellipse
            cx={26}
            cy={24}
            rx={13}
            ry={11}
            fill={EP01_PALETTE.catBelly}
            stroke={EP01_PALETTE.ink}
            strokeWidth={EP01_STROKE.inner}
          />
          <circle cx={-26} cy={25} r={3.5} fill={EP01_PALETTE.catEarInner} />
          <circle cx={26} cy={25} r={3.5} fill={EP01_PALETTE.catEarInner} />
        </g>
      )}

      {/* 머리 그룹 */}
      <g transform={`translate(0, ${-26 + idleHeadY}) rotate(${headTiltDeg})`}>
        {/* 왼쪽 귀 */}
        <g transform={`translate(-34, -27) rotate(${leftEarDeg + wetEarOffset + idleEarL})`}>
          <path
            d="M -18 12 L -15 -29 C -14 -33, -8 -33, -5 -28 L 16 -2 Z"
            fill={EP01_PALETTE.catBody}
            stroke={EP01_PALETTE.ink}
            strokeWidth={EP01_STROKE.outer}
            strokeLinejoin="round"
          />
          <path d="M -10 5 L -10 -16 L 6 -2 Z" fill={EP01_PALETTE.catEarInner} />
          <path d="M -6 2 Q -2 -5 4 -2" fill="none" stroke="#FFF8EB" strokeWidth={2.5} strokeLinecap="round" />
        </g>

        {/* 오른쪽 귀 */}
        <g transform={`translate(34, -27) rotate(${rightEarDeg - wetEarOffset + idleEarR})`}>
          <path
            d="M 18 12 L 15 -29 C 14 -33, 8 -33, 5 -28 L -16 -2 Z"
            fill={EP01_PALETTE.catBody}
            stroke={EP01_PALETTE.ink}
            strokeWidth={EP01_STROKE.outer}
            strokeLinejoin="round"
          />
          <path d="M 10 5 L 10 -16 L -6 -2 Z" fill={EP01_PALETTE.catEarInner} />
          <path d="M 6 2 Q 2 -5 -4 -2" fill="none" stroke="#FFF8EB" strokeWidth={2.5} strokeLinecap="round" />
        </g>

        {/* 볼털 포함 통통한 머리 실루엣 */}
        <path
          d="M -52 -4 C -54 -34, -26 -46, 0 -46 C 26 -46, 54 -34, 52 -4 L 60 4 L 53 12 L 58 20 C 46 38, 22 44, 0 44 C -22 44, -46 38, -58 20 L -53 12 L -60 4 Z"
          fill={EP01_PALETTE.catBody}
          stroke={EP01_PALETTE.ink}
          strokeWidth={EP01_STROKE.outer}
          strokeLinejoin="round"
        />

        {/* 이마 고등어/치즈 3줄 무늬 */}
        <path
          d="M 0 -43 L 0 -24 M -12 -40 L -9 -25 M 12 -40 L 9 -25"
          fill="none"
          stroke={EP01_PALETTE.catStripe}
          strokeWidth={5.5}
          strokeLinecap="round"
        />

        {/* 하얀 입가 마즐 */}
        <ellipse cx={-12} cy={14} rx={17} ry={13} fill={EP01_PALETTE.catBelly} />
        <ellipse cx={12} cy={14} rx={17} ry={13} fill={EP01_PALETTE.catBelly} />

        {/* 홍조 */}
        <ellipse cx={-34} cy={12} rx={9} ry={5} fill={EP01_PALETTE.blush} opacity={0.72} />
        <ellipse cx={34} cy={12} rx={9} ry={5} fill={EP01_PALETTE.blush} opacity={0.72} />

        {/* 눈 */}
        {isClosed ? (
          <g>
            <path
              d={mood === "cozy" ? "M -30 -2 Q -20 -11 -10 -2" : "M -30 -2 Q -20 4 -10 -2"}
              fill="none"
              stroke={EP01_PALETTE.ink}
              strokeWidth={4.5}
              strokeLinecap="round"
            />
            <path
              d={mood === "cozy" ? "M 10 -2 Q 20 -11 30 -2" : "M 10 -2 Q 20 4 30 -2"}
              fill="none"
              stroke={EP01_PALETTE.ink}
              strokeWidth={4.5}
              strokeLinecap="round"
            />
          </g>
        ) : (
          <g>
            <g transform={`translate(-21, -2) scale(1, ${eyeScaleY})`}>
              <circle cx={0} cy={0} r={mood === "scared" ? 13.5 : 12} fill={EP01_PALETTE.catEye} />
              <circle cx={-3.5} cy={-4} r={4.5} fill="#FFFFFF" />
              <circle cx={4} cy={4} r={2} fill="#FFFFFF" />
              {mood === "scared" ? (
                <ellipse cx={0} cy={9.5} rx={6.5} ry={3.2} fill="#BAE6FD" opacity={0.9} />
              ) : null}
            </g>
            <g transform={`translate(21, -2) scale(1, ${eyeScaleY})`}>
              <circle cx={0} cy={0} r={mood === "scared" ? 13.5 : 12} fill={EP01_PALETTE.catEye} />
              <circle cx={-3.5} cy={-4} r={4.5} fill="#FFFFFF" />
              <circle cx={4} cy={4} r={2} fill="#FFFFFF" />
              {mood === "scared" ? (
                <ellipse cx={0} cy={9.5} rx={6.5} ry={3.2} fill="#BAE6FD" opacity={0.9} />
              ) : null}
            </g>
            {mood === "deadpan" ? (
              <>
                <rect x={-35} y={-16} width={28} height={12} fill={EP01_PALETTE.catBody} />
                <line x1={-35} y1={-4} x2={-7} y2={-4} stroke={EP01_PALETTE.ink} strokeWidth={4.2} strokeLinecap="round" />
                <rect x={7} y={-16} width={28} height={12} fill={EP01_PALETTE.catBody} />
                <line x1={7} y1={-4} x2={35} y2={-4} stroke={EP01_PALETTE.ink} strokeWidth={4.2} strokeLinecap="round" />
              </>
            ) : null}
          </g>
        )}

        {/* 분홍 코 */}
        <polygon
          points="-5,5 5,5 0,11"
          fill={EP01_PALETTE.catNose}
          stroke={EP01_PALETTE.ink}
          strokeWidth={2}
          strokeLinejoin="round"
        />

        {/* 입 / 야옹 / 혀 핥기 */}
        {meowOpen > 0.12 ? (
          <ellipse
            cx={0}
            cy={19}
            rx={7 + meowOpen * 4.5}
            ry={4 + meowOpen * 9.5}
            fill="#FB7185"
            stroke={EP01_PALETTE.ink}
            strokeWidth={3.5}
          />
        ) : (
          <path
            d="M -11 16 Q -5 22 0 15 Q 5 22 11 16"
            fill="none"
            stroke={EP01_PALETTE.ink}
            strokeWidth={3.8}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {lickProgress > 0.05 ? (
          <path
            d={`M -6 17 Q 0 ${22 + lickProgress * 22} 7 17 Z`}
            fill="#FB7185"
            stroke={EP01_PALETTE.ink}
            strokeWidth={3}
            strokeLinejoin="round"
          />
        ) : null}

        {/* 수염 */}
        <g stroke={EP01_PALETTE.ink} strokeWidth={3} strokeLinecap="round">
          <line x1={-38} y1={8} x2={-62} y2={4} />
          <line x1={-38} y1={16} x2={-62} y2={19} />
          <line x1={38} y1={8} x2={62} y2={4} />
          <line x1={38} y1={16} x2={62} y2={19} />
        </g>

        {isWet ? (
          <g fill="#7DD3FC" stroke={EP01_PALETTE.ink} strokeWidth={2}>
            <path d="M -42 -18 Q -47 -8 -42 -5 Q -37 -8 -42 -18 Z" />
            <path d="M 40 -12 Q 35 -2 40 1 Q 45 -2 40 -12 Z" />
          </g>
        ) : null}
      </g>
    </g>
  );
};
