import type React from "react";
import { EP01_PALETTE, EP01_STROKE } from "../theme";
import type { Point2D } from "./ik2d";

export type CartoonHandPose =
  | "relaxed"
  | "fist"
  | "spread"
  | "point-up"
  | "point-side"
  | "pray"
  | "phone";

type CartoonHandProps = {
  readonly pos: Point2D;
  readonly angleDeg?: number;
  readonly skinColor: string;
  readonly skinShadow?: string;
  readonly pose?: CartoonHandPose;
  readonly flipX?: boolean;
  readonly scale?: number;
};

/**
 * 단순 원형 손을 대체하는 한국형 웹툰/썰툰 스타일의 5손가락 관절 손 컴포넌트.
 * 엄지·손바닥·손가락 마디 실루엣 및 스마트폰 파지 입체감을 지원한다.
 */
export const CartoonHand: React.FC<CartoonHandProps> = ({
  pos,
  angleDeg = 0,
  skinColor,
  skinShadow = "#EED4BA",
  pose = "relaxed",
  flipX = false,
  scale = 1,
}) => {
  const sx = flipX ? -scale : scale;

  return (
    <g transform={`translate(${pos.x}, ${pos.y}) rotate(${angleDeg}) scale(${sx}, ${scale})`}>
      {pose === "phone" ? (
        <g>
          {/* 스마트폰 입체 본체 (뒤쪽 하우징 + 화면 + 카톡 말풍선) */}
          <rect
            x={-22}
            y={-52}
            width={46}
            height={78}
            rx={10}
            fill="#0F172A"
            stroke={EP01_PALETTE.ink}
            strokeWidth={EP01_STROKE.inner}
          />
          <rect x={-16} y={-44} width={34} height={60} rx={5} fill="#B2C7D9" />
          {/* 화면 위 카톡 대화창 그래픽 */}
          <rect x={-12} y={-38} width={22} height={11} rx={4} fill="#FEE500" stroke="#141418" strokeWidth={1.5} />
          <rect x={-6} y={-23} width={20} height={10} rx={4} fill="#FFFFFF" stroke="#141418" strokeWidth={1.5} />
          <rect x={-12} y={-8} width={26} height={8} rx={3} fill="#E2E8F0" />
          {/* 손바닥 및 감싼 손가락 */}
          <path
            d="M -18 -4 C -24 14, -12 28, 8 24 C 24 20, 26 4, 18 -6 Z"
            fill={skinColor}
            stroke={EP01_PALETTE.ink}
            strokeWidth={EP01_STROKE.inner}
            strokeLinejoin="round"
          />
          {/* 오른편에서 감싸 쥔 네 손가락 마디 */}
          <rect
            x={14}
            y={-18}
            width={14}
            height={11}
            rx={5}
            fill={skinColor}
            stroke={EP01_PALETTE.ink}
            strokeWidth={3}
          />
          <rect
            x={15}
            y={-7}
            width={14}
            height={11}
            rx={5}
            fill={skinColor}
            stroke={EP01_PALETTE.ink}
            strokeWidth={3}
          />
          <rect
            x={14}
            y={4}
            width={13}
            height={10}
            rx={5}
            fill={skinColor}
            stroke={EP01_PALETTE.ink}
            strokeWidth={3}
          />
          {/* 왼쪽 엄지손가락 */}
          <path
            d="M -22 -14 C -28 -22, -16 -30, -8 -20 L -6 -4 Z"
            fill={skinColor}
            stroke={EP01_PALETTE.ink}
            strokeWidth={3.5}
            strokeLinejoin="round"
          />
        </g>
      ) : pose === "spread" ? (
        <g>
          {/* 5손가락 펼친 손 (둥근 실루엣 손가락) */}
          <path
            d="M -16 14 C -24 2, -28 -10, -21 -14 C -15 -17, -12 -6, -11 -2 L -12 -24 C -12 -31, -4 -31, -4 -24 L -3 -5 L 1 -28 C 2 -35, 10 -34, 9 -27 L 8 -4 L 14 -24 C 16 -30, 23 -28, 21 -21 L 16 -1 L 23 -13 C 26 -18, 32 -14, 28 -7 L 18 14 C 12 24, -10 24, -16 14 Z"
            fill={skinColor}
            stroke={EP01_PALETTE.ink}
            strokeWidth={EP01_STROKE.inner}
            strokeLinejoin="round"
          />
          <path
            d="M -8 10 Q 2 14 10 9"
            fill="none"
            stroke={skinShadow}
            strokeWidth={3}
            strokeLinecap="round"
          />
        </g>
      ) : pose === "point-up" ? (
        <g>
          {/* 검지 치켜세우고 나머지 손가락 접은 손 */}
          <path
            d="M -14 14 C -18 2, -14 -12, -6 -14 L -6 -40 C -6 -47, 5 -47, 5 -40 L 6 -12 C 18 -10, 22 4, 15 16 C 8 24, -10 22, -14 14 Z"
            fill={skinColor}
            stroke={EP01_PALETTE.ink}
            strokeWidth={EP01_STROKE.inner}
            strokeLinejoin="round"
          />
          {/* 접힌 손가락 마디선 */}
          <rect x={4} y={-8} width={13} height={9} rx={4} fill={skinShadow} stroke={EP01_PALETTE.ink} strokeWidth={3} />
          <rect x={3} y={2} width={13} height={9} rx={4} fill={skinShadow} stroke={EP01_PALETTE.ink} strokeWidth={3} />
          <path
            d="M -14 0 Q -10 -12 2 -6"
            fill={skinColor}
            stroke={EP01_PALETTE.ink}
            strokeWidth={3.2}
            strokeLinecap="round"
          />
        </g>
      ) : pose === "point-side" ? (
        <g>
          {/* 옆으로 쭉 가리키는 검지 손 */}
          <path
            d="M -16 -10 C -6 -16, 8 -14, 14 -10 L 38 -10 C 45 -10, 45 1, 38 1 L 12 2 C 14 14, 2 20, -12 16 C -22 12, -24 -4, -16 -10 Z"
            fill={skinColor}
            stroke={EP01_PALETTE.ink}
            strokeWidth={EP01_STROKE.inner}
            strokeLinejoin="round"
          />
          <path
            d="M -4 3 L 8 3 M -3 10 L 7 10"
            stroke={EP01_PALETTE.ink}
            strokeWidth={3}
            strokeLinecap="round"
          />
        </g>
      ) : pose === "pray" ? (
        <g>
          {/* 두 손을 맞대거나 깍지 낀 애원 포즈용 손 */}
          <path
            d="M -13 18 L -12 -18 C -12 -27, -2 -28, 0 -19 L 2 -23 C 5 -30, 14 -28, 14 -18 L 14 14 C 14 23, -13 24, -13 18 Z"
            fill={skinColor}
            stroke={EP01_PALETTE.ink}
            strokeWidth={EP01_STROKE.inner}
            strokeLinejoin="round"
          />
          <line x1={1} y1={-16} x2={1} y2={12} stroke={EP01_PALETTE.ink} strokeWidth={3} strokeLinecap="round" />
        </g>
      ) : pose === "fist" ? (
        <g>
          <path
            d="M -16 -6 C -16 -16, 16 -16, 17 -4 C 19 10, 12 19, -2 19 C -15 19, -18 8, -16 -6 Z"
            fill={skinColor}
            stroke={EP01_PALETTE.ink}
            strokeWidth={EP01_STROKE.inner}
            strokeLinejoin="round"
          />
          <path
            d="M -8 -6 L -8 5 M 0 -7 L 0 5 M 8 -5 L 8 4"
            stroke={EP01_PALETTE.ink}
            strokeWidth={2.8}
            strokeLinecap="round"
          />
          <path
            d="M -15 4 Q -4 10 8 4"
            fill="none"
            stroke={EP01_PALETTE.ink}
            strokeWidth={3.2}
            strokeLinecap="round"
          />
        </g>
      ) : (
        /* relaxed: 자연스러운 반구부림 손 */
        <g>
          <path
            d="M -14 -8 C -18 -14, -8 -20, -2 -14 C 4 -18, 14 -15, 16 -6 C 19 6, 12 18, -2 18 C -14 18, -18 5, -14 -8 Z"
            fill={skinColor}
            stroke={EP01_PALETTE.ink}
            strokeWidth={EP01_STROKE.inner}
            strokeLinejoin="round"
          />
          <path
            d="M -11 0 Q -12 -10 -4 -11"
            fill="none"
            stroke={EP01_PALETTE.ink}
            strokeWidth={3}
            strokeLinecap="round"
          />
          <path
            d="M 4 -6 Q 6 2 4 9"
            fill="none"
            stroke={skinShadow}
            strokeWidth={3}
            strokeLinecap="round"
          />
        </g>
      )}
    </g>
  );
};
