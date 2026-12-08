import type React from "react";
import { random } from "remotion";
import {
  EP01_FONT_FAMILY,
  EP01_HEIGHT,
  EP01_PALETTE,
  EP01_STROKE,
  EP01_WIDTH,
} from "../theme";

type WallClockProps = {
  readonly cx: number;
  readonly cy: number;
  readonly r: number;
  readonly frame: number;
  readonly speed?: number;
};

const WallClock: React.FC<WallClockProps> = ({
  cx,
  cy,
  r,
  frame,
  speed = 1,
}) => {
  const minAngle = -(frame * 2.2 * speed);
  const hourAngle = -(frame * 0.35 * speed) - 60;
  return (
    <g transform={`translate(${cx}, ${cy})`}>
      <circle cx={0} cy={0} r={r} fill="#FEF3C7" stroke={EP01_PALETTE.shopBrass} strokeWidth={6} />
      <circle cx={0} cy={0} r={r - 6} fill="none" stroke={EP01_PALETTE.ink} strokeWidth={3} />
      {[0, 90, 180, 270].map((deg) => (
        <line
          key={deg}
          x1={0}
          y1={-(r - 12)}
          x2={0}
          y2={-(r - 20)}
          stroke={EP01_PALETTE.ink}
          strokeWidth={4}
          strokeLinecap="round"
          transform={`rotate(${deg})`}
        />
      ))}
      <line x1={0} y1={0} x2={0} y2={-(r * 0.48)} stroke={EP01_PALETTE.ink} strokeWidth={5} strokeLinecap="round" transform={`rotate(${hourAngle})`} />
      <line x1={0} y1={0} x2={0} y2={-(r * 0.72)} stroke="#DC2626" strokeWidth={3.5} strokeLinecap="round" transform={`rotate(${minAngle})`} />
      <circle cx={0} cy={0} r={5} fill={EP01_PALETTE.ink} />
    </g>
  );
};

type HourglassProps = {
  readonly x: number;
  readonly y: number;
  readonly scale?: number;
  readonly frame: number;
};

const FloatingHourglass: React.FC<HourglassProps> = ({ x, y, scale = 1, frame }) => {
  const sandCycle = (frame % 90) / 90;
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <rect x={-26} y={-48} width={52} height={9} rx={4} fill={EP01_PALETTE.shopBrass} stroke={EP01_PALETTE.ink} strokeWidth={3} />
      <rect x={-26} y={39} width={52} height={9} rx={4} fill={EP01_PALETTE.shopBrass} stroke={EP01_PALETTE.ink} strokeWidth={3} />
      <path d="M -20 -39 L 20 -39 L 5 -2 L 20 39 L -20 39 L -5 -2 Z" fill="rgba(147, 197, 253, 0.25)" stroke={EP01_PALETTE.ink} strokeWidth={3.5} strokeLinejoin="round" />
      <polygon points={`-15,37 15,37 6,${20 + sandCycle * 10} -6,${20 + sandCycle * 10}`} fill={EP01_PALETTE.shopNeonGold} />
      <polygon points={`-14,-37 14,-37 5,${-16 - sandCycle * 14} -5,${-16 - sandCycle * 14}`} fill={EP01_PALETTE.shopNeonGold} />
      <line x1={0} y1={20} x2={0} y2={-20} stroke={EP01_PALETTE.shopNeonGold} strokeWidth={3} strokeDasharray="4 5" strokeDashoffset={frame * 1.4} />
    </g>
  );
};

type TimeShopInteriorBackgroundProps = {
  readonly frame: number;
  readonly showSign?: boolean;
  readonly warmth?: number;
  readonly showWoodFloor?: boolean;
};

/**
 * 판타지 분위기의 '시간 반품점' 내부 배경.
 * 마룻바닥 원근, 거꾸로 도는 벽시계, 거꾸로 흐르는 모래시계, 상단 네온 간판을 포함한다.
 */
export const TimeShopInteriorBackground: React.FC<TimeShopInteriorBackgroundProps> = ({
  frame,
  showSign = true,
  warmth = 0,
  showWoodFloor = true,
}) => {
  const glowPulse = 0.85 + Math.sin(frame * 0.08) * 0.15;

  return (
    <svg
      width={EP01_WIDTH}
      height={EP01_HEIGHT}
      viewBox={`0 0 ${EP01_WIDTH} ${EP01_HEIGHT}`}
      style={{ position: "absolute", inset: 0 }}
    >
      <defs>
        <linearGradient id="shopBgV2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={EP01_PALETTE.shopWallTop} />
          <stop offset="65%" stopColor={EP01_PALETTE.shopWallBottom} />
          <stop offset="100%" stopColor="#261F33" />
        </linearGradient>
        <radialGradient id="lampHaloV2" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FDE68A" stopOpacity={0.44 + warmth * 0.22} />
          <stop offset="60%" stopColor="#F59E0B" stopOpacity={0.14 + warmth * 0.12} />
          <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect x={0} y={0} width={EP01_WIDTH} height={EP01_HEIGHT} fill="url(#shopBgV2)" />

      {/* 벽면 패널 몰딩선 */}
      <line x1={0} y1={1340} x2={EP01_WIDTH} y2={1340} stroke="#2E3759" strokeWidth={5} />

      {/* 아치형 유리창 밖 빗줄기 */}
      <g transform="translate(88, 340)">
        <path
          d="M 0 380 L 0 120 A 115 115 0 0 1 230 120 L 230 380 Z"
          fill="#0F172A"
          stroke={EP01_PALETTE.shopBrass}
          strokeWidth={6}
        />
        <line x1={115} y1={12} x2={115} y2={380} stroke={EP01_PALETTE.ink} strokeWidth={5} />
        <line x1={0} y1={210} x2={230} y2={210} stroke={EP01_PALETTE.ink} strokeWidth={5} />
        {[0, 1, 2, 3, 4].map((ri) => {
          const ry = ((frame * 16 + ri * 85) % 340) + 20;
          const rx = 28 + ri * 42;
          return (
            <line
              key={ri}
              x1={rx}
              y1={ry}
              x2={rx - 10}
              y2={ry + 36}
              stroke="#60A5FA"
              strokeWidth={3}
              strokeLinecap="round"
              opacity={0.45}
            />
          );
        })}
      </g>

      {/* 우측 시간 보관 선반 */}
      <g transform="translate(755, 360)">
        <rect x={0} y={0} width={250} height={480} rx={12} fill="#1E1826" stroke={EP01_PALETTE.ink} strokeWidth={EP01_STROKE.outer} />
        <rect x={12} y={135} width={226} height={16} rx={4} fill={EP01_PALETTE.shopShelf} stroke={EP01_PALETTE.ink} strokeWidth={3} />
        <rect x={12} y={295} width={226} height={16} rx={4} fill={EP01_PALETTE.shopShelf} stroke={EP01_PALETTE.ink} strokeWidth={3} />
        <FloatingHourglass x={76} y={88} scale={0.85} frame={frame} />
        <FloatingHourglass x={174} y={88} scale={0.85} frame={frame + 35} />
        <FloatingHourglass x={125} y={246} scale={0.92} frame={frame + 60} />
      </g>

      {/* 거꾸로 도는 벽시계 */}
      <WallClock cx={540} cy={465} r={82} frame={frame} speed={1} />
      <WallClock cx={385} cy={515} r={50} frame={frame} speed={1.7} />
      <WallClock cx={692} cy={520} r={46} frame={frame} speed={0.75} />

      {/* 천장 에디슨 펜던트 조명 */}
      {[290, 790].map((lx, idx) => (
        <g key={lx}>
          <line x1={lx} y1={0} x2={lx} y2={230 + idx * 30} stroke={EP01_PALETTE.ink} strokeWidth={5} />
          <circle cx={lx} cy={265 + idx * 30} r={240} fill="url(#lampHaloV2)" />
          <path
            d={`M ${lx - 42} ${230 + idx * 30} L ${lx + 42} ${230 + idx * 30} L ${lx + 58} ${262 + idx * 30} L ${lx - 58} ${262 + idx * 30} Z`}
            fill={EP01_PALETTE.shopBrass}
            stroke={EP01_PALETTE.ink}
            strokeWidth={EP01_STROKE.inner}
            strokeLinejoin="round"
          />
          <circle cx={lx} cy={268 + idx * 30} r={16} fill="#FEF08A" />
        </g>
      ))}

      {/* 상단 '시간 반품점' 간판 */}
      {showSign ? (
        <g transform="translate(215, 118)">
          <rect x={0} y={0} width={650} height={146} rx={24} fill="#14182B" stroke={EP01_PALETTE.shopBrass} strokeWidth={6} />
          <rect x={12} y={12} width={626} height={122} rx={16} fill="none" stroke={EP01_PALETTE.shopNeonGold} strokeWidth={2.5} opacity={glowPulse} />
          <text x={325} y={76} textAnchor="middle" fill={EP01_PALETTE.shopNeonGold} fontFamily={EP01_FONT_FAMILY} fontSize={64} fontWeight="bold">
            시간 반품점
          </text>
          <text x={325} y={118} textAnchor="middle" fill={EP01_PALETTE.shopNeonMint} fontFamily={EP01_FONT_FAMILY} fontSize={28} fontWeight="bold" letterSpacing="0.04em">
            최근 15분까지 반품 가능
          </text>
        </g>
      ) : null}

      {/* 마룻바닥 원근선 */}
      {showWoodFloor ? (
        <g>
          <rect x={0} y={1340} width={EP01_WIDTH} height={EP01_HEIGHT - 1340} fill="#2A1D16" stroke={EP01_PALETTE.ink} strokeWidth={EP01_STROKE.outer} />
          {[-240, 0, 240, 480, 720, 960, 1200].map((fx, fi) => (
            <line key={fi} x1={540 + (fx - 540) * 0.65} y1={1340} x2={fx} y2={1920} stroke="#1B110C" strokeWidth={4} />
          ))}
          <line x1={0} y1={1460} x2={EP01_WIDTH} y2={1460} stroke="#1B110C" strokeWidth={3} opacity={0.65} />
          <line x1={0} y1={1640} x2={EP01_WIDTH} y2={1640} stroke="#1B110C" strokeWidth={3} opacity={0.65} />
        </g>
      ) : null}

      {/* 시간 먼지 입자 */}
      {Array.from({ length: 18 }).map((_, i) => {
        const px = random(`dust-x-${i}`) * EP01_WIDTH;
        const baseY = random(`dust-y-${i}`) * 1200 + 180;
        const py = baseY - ((frame * (0.4 + random(`dust-sp-${i}`))) % 180);
        const r = 3 + (i % 3) * 1.8;
        return (
          <circle
            key={i}
            cx={px}
            cy={py}
            r={r}
            fill={i % 2 === 0 ? "#FDE68A" : "#99F6E4"}
            opacity={0.25 + 0.25 * Math.sin(frame * 0.09 + i)}
          />
        );
      })}

      {warmth > 0 ? (
        <rect x={0} y={0} width={EP01_WIDTH} height={EP01_HEIGHT} fill="#F59E0B" opacity={warmth * 0.14} />
      ) : null}
    </svg>
  );
};

/**
 * 정면 계산대 (직원 단독 클로즈업, 영수증 출력 컷용).
 */
export const ShopCounterForeground: React.FC<{
  readonly topY?: number;
}> = ({ topY = 1140 }) => {
  return (
    <svg
      width={EP01_WIDTH}
      height={EP01_HEIGHT}
      viewBox={`0 0 ${EP01_WIDTH} ${EP01_HEIGHT}`}
      style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
    >
      <rect x={0} y={topY + 260} width={EP01_WIDTH} height={EP01_HEIGHT - (topY + 260)} fill="#241914" />
      <rect x={36} y={topY + 34} width={EP01_WIDTH - 72} height={410} rx={12} fill={EP01_PALETTE.shopCounterFront} stroke={EP01_PALETTE.ink} strokeWidth={EP01_STROKE.outer} />
      <rect x={84} y={topY + 78} width={EP01_WIDTH - 168} height={240} rx={10} fill="none" stroke={EP01_PALETTE.shopCounterTrim} strokeWidth={4} />
      <rect x={18} y={topY} width={EP01_WIDTH - 36} height={48} rx={12} fill={EP01_PALETTE.shopCounterTop} stroke={EP01_PALETTE.ink} strokeWidth={EP01_STROKE.outer} />
      <g transform={`translate(185, ${topY - 6})`}>
        <ellipse cx={0} cy={0} rx={34} ry={10} fill="#94A3B8" stroke={EP01_PALETTE.ink} strokeWidth={4} />
        <path d="M -26 0 A 26 24 0 0 1 26 0 Z" fill={EP01_PALETTE.shopBrass} stroke={EP01_PALETTE.ink} strokeWidth={4} />
        <circle cx={0} cy={-26} r={7} fill="#FDE68A" stroke={EP01_PALETTE.ink} strokeWidth={3} />
      </g>
    </svg>
  );
};

/**
 * V2 측면 대면 투샷용 입체 사선 원근 계산대.
 * 화면 우측(x=460~1080)에 위치하여 좌측 마룻바닥에 선 민수와 자연스러운 공간 대면 구도를 만든다.
 */
export const SidePerspectiveCounter: React.FC<{
  readonly topY?: number;
}> = ({ topY = 1135 }) => {
  return (
    <svg
      width={EP01_WIDTH}
      height={EP01_HEIGHT}
      viewBox={`0 0 ${EP01_WIDTH} ${EP01_HEIGHT}`}
      style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
    >
      {/* 바닥 그림자 */}
      <ellipse cx={760} cy={topY + 355} rx={340} ry={42} fill="#0B0705" opacity={0.5} />
      {/* 카운터 좌측 사선 측면판 */}
      <polygon
        points={`485,${topY + 25} 555,${topY + 60} 555,${topY + 350} 485,${topY + 310}`}
        fill="#3B2112"
        stroke={EP01_PALETTE.ink}
        strokeWidth={EP01_STROKE.outer}
        strokeLinejoin="round"
      />
      {/* 카운터 정면 몸통 (우측 확장) */}
      <rect
        x={548}
        y={topY + 42}
        width={550}
        height={310}
        rx={10}
        fill={EP01_PALETTE.shopCounterFront}
        stroke={EP01_PALETTE.ink}
        strokeWidth={EP01_STROKE.outer}
      />
      {/* 장식 몰딩 */}
      <rect
        x={586}
        y={topY + 82}
        width={445}
        height={215}
        rx={8}
        fill="none"
        stroke={EP01_PALETTE.shopCounterTrim}
        strokeWidth={4}
      />
      {/* 입체 상판 */}
      <polygon
        points={`455,${topY + 12} 535,${topY - 26} 1100,${topY - 26} 1100,${topY + 46} 535,${topY + 46} 455,${topY + 34}`}
        fill={EP01_PALETTE.shopCounterTop}
        stroke={EP01_PALETTE.ink}
        strokeWidth={EP01_STROKE.outer}
        strokeLinejoin="round"
      />
      {/* 카운터 위 호출벨 */}
      <g transform={`translate(565, ${topY - 12})`}>
        <ellipse cx={0} cy={0} rx={30} ry={9} fill="#94A3B8" stroke={EP01_PALETTE.ink} strokeWidth={3.5} />
        <path d="M -22 0 A 22 20 0 0 1 22 0 Z" fill={EP01_PALETTE.shopBrass} stroke={EP01_PALETTE.ink} strokeWidth={3.5} />
        <circle cx={0} cy={-22} r={6} fill="#FDE68A" stroke={EP01_PALETTE.ink} strokeWidth={2.5} />
      </g>
    </svg>
  );
};
