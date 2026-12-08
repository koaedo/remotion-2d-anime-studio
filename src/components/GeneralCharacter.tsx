import type React from "react";
import { interpolate } from "remotion";
import { PALETTE, STROKE } from "../styles/theme";

export type GeneralVariant = "boat-armor" | "prison-hanbok";

type GeneralTorsoProps = {
  readonly variant: GeneralVariant;
  readonly x: number;
  readonly y: number;
  readonly scale?: number;
  readonly swayDeg?: number;
  readonly renderPart?: "all" | "silhouette" | "fill";
};

/**
 * 조선시대 장군의 몸통(갑옷 또는 옥중 소복).
 * renderPart로 외곽선(silhouette)과 내부 채색(fill)을 분리하면 양팔 소매와 어깨가 한 덩어리로 매끄럽게 합쳐진다.
 */
export const GeneralTorso: React.FC<GeneralTorsoProps> = ({
  variant,
  x,
  y,
  scale = 1,
  swayDeg = 0,
  renderPart = "all",
}) => {
  const isArmor = variant === "boat-armor";
  const bodyPath = isArmor
    ? "M -112 24 C -118 -6, -68 -14, 0 -14 C 68 -14, 118 -6, 112 24 L 128 215 L -128 215 Z"
    : "M -112 24 C -118 -6, -68 -14, 0 -14 C 68 -14, 118 -6, 112 24 L 130 290 L -130 290 Z";

  const drawSilhouette = renderPart === "all" || renderPart === "silhouette";
  const drawFill = renderPart === "all" || renderPart === "fill";

  return (
    <g transform={`translate(${x}, ${y}) rotate(${swayDeg}) scale(${scale})`}>
      {/* 목 기둥 외곽선/채색 (머리 뒤쪽까지 길게 이어져 절대 끊어지지 않음) */}
      {drawSilhouette ? (
        <rect
          x={-27}
          y={-88}
          width={54}
          height={112}
          rx={18}
          fill={PALETTE.ink}
          stroke={PALETTE.ink}
          strokeWidth={STROKE.outer * 2}
        />
      ) : null}

      {drawSilhouette ? (
        <path
          d={bodyPath}
          fill={PALETTE.ink}
          stroke={PALETTE.ink}
          strokeWidth={STROKE.outer * 2}
          strokeLinejoin="round"
        />
      ) : null}

      {drawFill ? (
        <>
          <rect
            x={-27}
            y={-88}
            width={54}
            height={112}
            rx={18}
            fill={PALETTE.faceShadow}
          />
          {isArmor ? (
            <g>
              {/* 붉은 두정갑 몸통 */}
              <path d={bodyPath} fill={PALETTE.armorRed} />
              {/* 양 어깨 남색 견갑 */}
              <path
                d="M -116 14 C -130 6, -138 36, -118 58 L -80 40 L -86 2 Z"
                fill={PALETTE.armorNavy}
                stroke={PALETTE.ink}
                strokeWidth={STROKE.inner}
                strokeLinejoin="round"
              />
              <path
                d="M 116 14 C 130 6, 138 36, 118 58 L 80 40 L 86 2 Z"
                fill={PALETTE.armorNavy}
                stroke={PALETTE.ink}
                strokeWidth={STROKE.inner}
                strokeLinejoin="round"
              />
              {/* 남색 V 깃과 흰 동정 */}
              <path
                d="M -42 -10 L 0 70 L 42 -10 L 24 -14 L 0 38 L -24 -14 Z"
                fill={PALETTE.armorNavy}
                stroke={PALETTE.ink}
                strokeWidth={STROKE.inner}
                strokeLinejoin="round"
              />
              <path
                d="M -26 -10 L 0 40 L 26 -10"
                fill="none"
                stroke={PALETTE.hanbokCollar}
                strokeWidth={8}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* 중앙 여밈 세로선 */}
              <line
                x1={0}
                y1={68}
                x2={0}
                y2={205}
                stroke={PALETTE.ink}
                strokeWidth={STROKE.inner}
                strokeLinecap="round"
              />
              {/* 황동 두정 징 장식 */}
              {[
                [-64, 58],
                [64, 58],
                [-72, 102],
                [72, 102],
                [-78, 146],
                [78, 146],
              ].map(([dx, dy], idx) => (
                <circle
                  key={idx}
                  cx={dx}
                  cy={dy}
                  r={7}
                  fill={PALETTE.gold}
                  stroke={PALETTE.ink}
                  strokeWidth={3}
                />
              ))}
              {/* 허리 전대 */}
              <rect
                x={-118}
                y={170}
                width={236}
                height={28}
                rx={10}
                fill={PALETTE.armorNavy}
                stroke={PALETTE.ink}
                strokeWidth={STROKE.inner}
              />
              <rect
                x={-22}
                y={166}
                width={44}
                height={36}
                rx={8}
                fill={PALETTE.gold}
                stroke={PALETTE.ink}
                strokeWidth={STROKE.inner}
              />
            </g>
          ) : (
            <g>
              {/* 옥중 미색 삼베 저고리 */}
              <path d={bodyPath} fill={PALETTE.hanbokCream} />
              {/* 왼쪽 깃 여밈과 흰 동정 (몸통 상단 내부로 깔끔히 정렬) */}
              <path
                d="M -34 -10 L 24 88 L -10 112 L -54 14 Z"
                fill={PALETTE.hanbokShadow}
                stroke={PALETTE.ink}
                strokeWidth={STROKE.inner}
                strokeLinejoin="round"
              />
              <path
                d="M 34 -6 L -12 76"
                fill="none"
                stroke={PALETTE.hanbokCollar}
                strokeWidth={13}
                strokeLinecap="round"
              />
              <path
                d="M -34 -6 L 22 84"
                fill="none"
                stroke={PALETTE.hanbokCollar}
                strokeWidth={13}
                strokeLinecap="round"
              />
              <path
                d="M -34 -6 L 22 84 M 34 -6 L -12 76"
                fill="none"
                stroke={PALETTE.ink}
                strokeWidth={STROKE.inner}
                strokeLinecap="round"
              />
              {/* 단정한 저고리 고름 */}
              <path
                d="M 18 82 L 54 108 L 40 124 L 10 92 Z"
                fill={PALETTE.hanbokTie}
                stroke={PALETTE.ink}
                strokeWidth={STROKE.fine}
                strokeLinejoin="round"
              />
              <path
                d="M 16 88 L 44 172 L 22 178 L 4 92 Z"
                fill={PALETTE.hanbokTie}
                stroke={PALETTE.ink}
                strokeWidth={STROKE.fine}
                strokeLinejoin="round"
              />
              <circle
                cx={14}
                cy={84}
                r={9}
                fill={PALETTE.hanbokTie}
                stroke={PALETTE.ink}
                strokeWidth={STROKE.fine}
              />
            </g>
          )}
        </>
      ) : null}
    </g>
  );
};

type GeneralHeadProps = {
  readonly variant: GeneralVariant;
  readonly x: number;
  readonly y: number;
  readonly scale?: number;
  readonly headRotateDeg: number;
  readonly lookX: number;
  readonly lookY: number;
  readonly blinkProgress: number;
  readonly browAngleDeg: number;
  readonly plumeSwingDeg?: number;
};

/**
 * 둥근 흰 얼굴, 작은 점눈, 두꺼운 검은 외곽선을 가진 조선시대 장군 얼굴 및 머리 장식.
 * lookX/lookY 패럴랙스로 고개를 숙이고 드는 2.5D 입체감을 표현한다.
 */
export const GeneralHead: React.FC<GeneralHeadProps> = ({
  variant,
  x,
  y,
  scale = 1,
  headRotateDeg,
  lookX,
  lookY,
  blinkProgress,
  browAngleDeg,
  plumeSwingDeg = 0,
}) => {
  const isArmor = variant === "boat-armor";
  const clampedBlink = Math.min(Math.max(blinkProgress, 0), 1);
  const eyeRy = interpolate(clampedBlink, [0, 1], [6.2, 0.9]);
  const isEyeClosed = clampedBlink > 0.72;

  return (
    <g transform={`translate(${x}, ${y}) rotate(${headRotateDeg}) scale(${scale})`}>
      {/* 투구 귀덮개(드림) - 얼굴 뒤 레이어 */}
      {isArmor ? (
        <g>
          <path
            d="M -94 -12 C -114 14, -112 64, -92 84 L -68 78 L -74 -12 Z"
            fill={PALETTE.armorNavy}
            stroke={PALETTE.ink}
            strokeWidth={STROKE.outer}
            strokeLinejoin="round"
          />
          <path
            d="M 94 -12 C 114 14, 112 64, 92 84 L 68 78 L 74 -12 Z"
            fill={PALETTE.armorNavy}
            stroke={PALETTE.ink}
            strokeWidth={STROKE.outer}
            strokeLinejoin="round"
          />
          <circle cx={-92} cy={30} r={4.5} fill={PALETTE.gold} stroke={PALETTE.ink} strokeWidth={2.5} />
          <circle cx={-90} cy={56} r={4.5} fill={PALETTE.gold} stroke={PALETTE.ink} strokeWidth={2.5} />
          <circle cx={92} cy={30} r={4.5} fill={PALETTE.gold} stroke={PALETTE.ink} strokeWidth={2.5} />
          <circle cx={90} cy={56} r={4.5} fill={PALETTE.gold} stroke={PALETTE.ink} strokeWidth={2.5} />
        </g>
      ) : null}

      {/* 양 귀 (머리 회전 대비 소폭 반대 시차) */}
      <g transform={`translate(${-lookX * 0.25}, ${-lookY * 0.18})`}>
        <ellipse
          cx={-95}
          cy={6}
          rx={16}
          ry={20}
          fill={PALETTE.faceWhite}
          stroke={PALETTE.ink}
          strokeWidth={STROKE.outer}
        />
        <ellipse
          cx={95}
          cy={6}
          rx={16}
          ry={20}
          fill={PALETTE.faceWhite}
          stroke={PALETTE.ink}
          strokeWidth={STROKE.outer}
        />
      </g>

      {/* 옥중 상투 - 고개 숙일 때 앞으로 내려오고 들 때 뒤로 넘어가는 2.5D 패럴랙스 */}
      {!isArmor ? (
        <g transform={`translate(${-lookX * 0.35}, ${lookY * 0.32})`}>
          <path
            d="M -22 -74 C -26 -112, 26 -112, 22 -74 Z"
            fill={PALETTE.ink}
            stroke={PALETTE.ink}
            strokeWidth={STROKE.outer}
            strokeLinejoin="round"
          />
          <circle
            cx={0}
            cy={-105}
            r={18}
            fill={PALETTE.ink}
            stroke={PALETTE.ink}
            strokeWidth={STROKE.outer}
          />
        </g>
      ) : null}

      {/* 둥근 흰 찹쌀떡형 얼굴 */}
      <ellipse
        cx={0}
        cy={0}
        rx={94}
        ry={84}
        fill={PALETTE.faceWhite}
        stroke={PALETTE.ink}
        strokeWidth={STROKE.outer}
      />

      {/* 옥중 망건(이마 띠) */}
      {!isArmor ? (
        <path
          d={`M -83 ${-34 + lookY * 0.42} Q 0 ${-48 + lookY * 0.42} 83 ${-34 + lookY * 0.42} L 76 ${-52 + lookY * 0.42} Q 0 ${-68 + lookY * 0.42} -76 ${-52 + lookY * 0.42} Z`}
          fill={PALETTE.headband}
          stroke={PALETTE.ink}
          strokeWidth={STROKE.inner}
          strokeLinejoin="round"
        />
      ) : null}

      {/* 이목구비 그룹 (패럴랙스 오프셋 적용) */}
      <g transform={`translate(${lookX}, ${lookY})`}>
        <ellipse cx={-48} cy={14} rx={14} ry={8} fill={PALETTE.blush} opacity={0.55} />
        <ellipse cx={48} cy={14} rx={14} ry={8} fill={PALETTE.blush} opacity={0.55} />

        <g transform={`translate(-27, -20) rotate(${browAngleDeg})`}>
          <line
            x1={-12}
            y1={0}
            x2={12}
            y2={0}
            stroke={PALETTE.ink}
            strokeWidth={6}
            strokeLinecap="round"
          />
        </g>
        <g transform={`translate(27, -20) rotate(${-browAngleDeg})`}>
          <line
            x1={-12}
            y1={0}
            x2={12}
            y2={0}
            stroke={PALETTE.ink}
            strokeWidth={6}
            strokeLinecap="round"
          />
        </g>

        {isEyeClosed ? (
          <g>
            <path
              d="M -34 -3 Q -27 2 -20 -3"
              fill="none"
              stroke={PALETTE.ink}
              strokeWidth={4.5}
              strokeLinecap="round"
            />
            <path
              d="M 20 -3 Q 27 2 34 -3"
              fill="none"
              stroke={PALETTE.ink}
              strokeWidth={4.5}
              strokeLinecap="round"
            />
          </g>
        ) : (
          <g>
            <ellipse cx={-27} cy={-3} rx={5.6} ry={eyeRy} fill={PALETTE.ink} />
            <ellipse cx={27} cy={-3} rx={5.6} ry={eyeRy} fill={PALETTE.ink} />
          </g>
        )}

        <path
          d="M -18 23 Q -8 17 0 21 Q 8 17 18 23"
          fill="none"
          stroke={PALETTE.ink}
          strokeWidth={4.5}
          strokeLinecap="round"
        />
        <line
          x1={-7}
          y1={31}
          x2={7}
          y2={31}
          stroke={PALETTE.ink}
          strokeWidth={4}
          strokeLinecap="round"
        />
        <path
          d="M -11 40 Q 0 64 11 40 Z"
          fill={PALETTE.ink}
          stroke={PALETTE.ink}
          strokeWidth={3}
          strokeLinejoin="round"
        />
      </g>

      {/* 조선 장군 투구 (장면 1 전용) */}
      {isArmor ? (
        <g transform={`translate(${-lookX * 0.2}, ${lookY * 0.2})`}>
          <g transform={`translate(0, -138) rotate(${plumeSwingDeg})`}>
            <path
              d="M -8 0 C -18 -24, -10 -46, 0 -52 C 10 -46, 18 -24, 8 0 Z"
              fill={PALETTE.plumeRed}
              stroke={PALETTE.ink}
              strokeWidth={STROKE.inner}
              strokeLinejoin="round"
            />
          </g>
          <path
            d="M -16 -108 L -10 -138 L 10 -138 L 16 -108 Z"
            fill={PALETTE.gold}
            stroke={PALETTE.ink}
            strokeWidth={STROKE.inner}
            strokeLinejoin="round"
          />
          <path
            d="M -98 -28 C -94 -102, -48 -118, 0 -118 C 48 -118, 94 -102, 98 -28 Z"
            fill={PALETTE.helmetSteel}
            stroke={PALETTE.ink}
            strokeWidth={STROKE.outer}
            strokeLinejoin="round"
          />
          <rect
            x={-8}
            y={-114}
            width={16}
            height={76}
            rx={6}
            fill={PALETTE.gold}
            stroke={PALETTE.ink}
            strokeWidth={3.5}
          />
          <path
            d="M -104 -32 Q 0 -48 104 -32 L 100 -16 Q 0 -30 -100 -16 Z"
            fill={PALETTE.gold}
            stroke={PALETTE.ink}
            strokeWidth={STROKE.outer}
            strokeLinejoin="round"
          />
        </g>
      ) : null}
    </g>
  );
};
