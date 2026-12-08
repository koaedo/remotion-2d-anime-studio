import type React from "react";
import { EP01_PALETTE, EP01_STROKE } from "../theme";

export type OverShoulderSide = "left" | "right";

/**
 * 민수 어깨 너머로 계산대/직원을 바라보는 OTS 전경 실루엣 컴포넌트.
 * 짙은 후드티·머리카락 음영과 림 라이트로 깊이감을 형성한다.
 */
export const OverShoulderMinsu: React.FC<{
  readonly side?: OverShoulderSide;
  readonly breathOffset?: number;
  readonly holdingKitten?: boolean;
  readonly nodOffsetY?: number;
}> = ({
  side = "left",
  breathOffset = 0,
  holdingKitten = false,
  nodOffsetY = 0,
}) => {
  const isRight = side === "right";
  const groupTransform = isRight
    ? `translate(${1080}, ${breathOffset}) scale(-1, 1)`
    : `translate(0, ${breathOffset})`;

  return (
    <g transform={groupTransform}>
      {/* 후드티 어깨·팔 실루엣 (화면 좌측 하단 모서리 배치로 자막 영역 침범 방지) */}
      <path
        d="M -30 1445 C 45 1410, 145 1435, 225 1515 C 285 1575, 325 1705, 345 1935 L -30 1935 Z"
        fill="#334155"
        stroke={EP01_PALETTE.ink}
        strokeWidth={EP01_STROKE.outer + 2}
        strokeLinejoin="round"
      />
      {/* 림 라이트 하이라이트 */}
      <path
        d="M 105 1448 C 170 1465, 225 1510, 268 1595"
        fill="none"
        stroke="#94A3B8"
        strokeWidth={6}
        strokeLinecap="round"
        opacity={0.55}
      />
      {/* 후드 모자 접힌 목선 */}
      <path
        d="M 28 1435 C 72 1462, 132 1472, 178 1442 C 165 1495, 92 1518, 22 1492 Z"
        fill="#1E293B"
        stroke={EP01_PALETTE.ink}
        strokeWidth={EP01_STROKE.outer}
        strokeLinejoin="round"
      />

      {/* 민수 뒤통수 실루엣 */}
      <g transform={`translate(0, ${nodOffsetY})`}>
        <ellipse
          cx={176}
          cy={1312}
          rx={24}
          ry={34}
          fill="#64748B"
          stroke={EP01_PALETTE.ink}
          strokeWidth={EP01_STROKE.outer}
        />
        <path
          d="M -18 1225 C 20 1125, 165 1130, 188 1235 C 204 1315, 172 1412, 92 1442 C 25 1458, -22 1418, -18 1225 Z"
          fill="#0F172A"
          stroke={EP01_PALETTE.ink}
          strokeWidth={EP01_STROKE.outer + 2}
          strokeLinejoin="round"
        />
        {/* 뒷머리 하이라이트 및 바보털 실루엣 */}
        <path
          d="M 55 1168 Q 112 1164 152 1210"
          fill="none"
          stroke="#475569"
          strokeWidth={6}
          strokeLinecap="round"
          opacity={0.65}
        />
        <path
          d="M 76 1152 Q 95 1106 122 1126 Q 98 1138 92 1156 Z"
          fill="#0F172A"
          stroke={EP01_PALETTE.ink}
          strokeWidth={EP01_STROKE.inner}
          strokeLinejoin="round"
        />
      </g>

      {/* 품에 안긴 고양이(선택 props 하위 호환용, 어깨 시선 방해 제거) */}
      {holdingKitten ? null : null}
    </g>
  );
};

/**
 * 시간 반품점 직원 어깨 너머로 민수를 바라보는 OTS 전경 실루엣 컴포넌트.
 * 남색 유니폼 어깨와 단발 보브컷 윤곽을 전경에 배치해 입체적인 시점 전환을 만든다.
 */
export const OverShoulderClerk: React.FC<{
  readonly side?: OverShoulderSide;
  readonly breathOffset?: number;
}> = ({ side = "right", breathOffset = 0 }) => {
  const isLeft = side === "left";
  const groupTransform = isLeft
    ? `translate(${1080}, ${breathOffset}) scale(-1, 1)`
    : `translate(0, ${breathOffset})`;

  return (
    <g transform={groupTransform}>
      {/* 남색 유니폼 전경 어깨 */}
      <path
        d="M 1110 1445 C 1020 1408, 920 1442, 845 1525 C 792 1585, 760 1715, 745 1935 L 1110 1935 Z"
        fill="#0F172A"
        stroke={EP01_PALETTE.ink}
        strokeWidth={EP01_STROKE.outer + 2}
        strokeLinejoin="round"
      />
      {/* 황동빛/민트빛 림 라이트 */}
      <path
        d="M 945 1455 C 885 1478, 840 1530, 804 1612"
        fill="none"
        stroke={EP01_PALETTE.shopNeonMint}
        strokeWidth={5}
        strokeLinecap="round"
        opacity={0.46}
      />

      {/* 직원 뒷머리 보브컷 실루엣 */}
      <path
        d="M 1098 1195 C 1055 1115, 922 1122, 898 1228 C 882 1308, 902 1402, 956 1438 C 1018 1452, 1086 1425, 1098 1195 Z"
        fill="#111827"
        stroke={EP01_PALETTE.ink}
        strokeWidth={EP01_STROKE.outer + 2}
        strokeLinejoin="round"
      />
      {/* 보브컷 머리카락 광택 결 */}
      <path
        d="M 1028 1185 Q 960 1195 934 1265"
        fill="none"
        stroke="#475569"
        strokeWidth={6}
        strokeLinecap="round"
        opacity={0.62}
      />
    </g>
  );
};
