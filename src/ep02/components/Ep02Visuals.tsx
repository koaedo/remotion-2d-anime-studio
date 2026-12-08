import type React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import {
  EP01_FONT_FAMILY,
  EP01_HEIGHT,
  EP01_PALETTE,
  EP01_SANS_FONT,
  EP01_WIDTH,
} from "../../ep01/theme";

/**
 * 새벽 2시~4시 방 배경: 어두운 네이비 책상, 은은한 모니터 블루라이트, 창밖 야경/여명 전환 가능.
 */
export const DeskNightRoomBackground: React.FC<{
  readonly frame: number;
  readonly dawnMix?: number; // 0 = 새벽 2시 블루블랙, 1 = 새벽 5시 햇살 골드
  readonly clockText?: string;
}> = ({ frame, dawnMix = 0, clockText = "02:00 AM" }) => {
  const skyTop = dawnMix > 0.45 ? "#1C294A" : "#070B18";
  const skyBot = dawnMix > 0.45 ? "#D97757" : "#111A33";
  const glowAlpha = 0.28 + Math.sin(frame * 0.08) * 0.04 + dawnMix * 0.25;

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(180deg, ${skyTop} 0%, #0E1529 58%, #181D2F 100%)`,
      }}
    >
      <svg
        width={EP01_WIDTH}
        height={EP01_HEIGHT}
        viewBox={`0 0 ${EP01_WIDTH} ${EP01_HEIGHT}`}
        style={{ position: "absolute", inset: 0 }}
      >
        <defs>
          <linearGradient id="winSkyEp02" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={skyTop} />
            <stop offset="100%" stopColor={skyBot} />
          </linearGradient>
          <radialGradient id="deskBlueGlow" cx="50%" cy="46%" r="52%">
            <stop
              offset="0%"
              stopColor={dawnMix > 0.45 ? "#FBBF24" : "#38BDF8"}
              stopOpacity={glowAlpha}
            />
            <stop offset="100%" stopColor="#070B18" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* 배경 방사형 빛 */}
        <rect x={0} y={0} width={EP01_WIDTH} height={1520} fill="url(#deskBlueGlow)" />

        {/* 창문 (좌상단) */}
        <g transform="translate(88, 120)">
          <rect
            x={0}
            y={0}
            width={340}
            height={420}
            rx={18}
            fill="url(#winSkyEp02)"
            stroke="#27324F"
            strokeWidth={12}
          />
          {/* 달 또는 여명 빛 */}
          {dawnMix < 0.5 ? (
            <circle cx={260} cy={86} r={34} fill="#FEF08A" opacity={0.85} />
          ) : (
            <circle cx={210} cy={305} r={78} fill="#FDE68A" opacity={0.75 * dawnMix} />
          )}
          {/* 도시 실루엣 */}
          <rect x={12} y={310} width={66} height={100} fill="#090D18" opacity={0.72} />
          <rect x={92} y={265} width={78} height={145} fill="#090D18" opacity={0.78} />
          <rect x={182} y={290} width={62} height={120} fill="#090D18" opacity={0.72} />
          <rect x={256} y={248} width={72} height={162} fill="#090D18" opacity={0.82} />
          {/* 창살 */}
          <line x1={170} y1={0} x2={170} y2={420} stroke="#27324F" strokeWidth={10} />
          <line x1={0} y1={210} x2={340} y2={210} stroke="#27324F" strokeWidth={10} />
        </g>

        {/* 디지털 네온 탁상 시계 / 벽시계 */}
        <g transform="translate(650, 150)">
          <rect
            x={0}
            y={0}
            width={338}
            height={118}
            rx={22}
            fill="#0A0F1E"
            stroke={dawnMix > 0.5 ? "#FBBF24" : "#38BDF8"}
            strokeWidth={5}
          />
          <text
            x={169}
            y={77}
            textAnchor="middle"
            fill={dawnMix > 0.5 ? "#FDE047" : "#7DD3FC"}
            fontFamily={EP01_SANS_FONT}
            fontWeight={900}
            fontSize={52}
          >
            {clockText}
          </text>
        </g>

        {/* 나무 책상 표면 */}
        <rect
          x={-40}
          y={1310}
          width={EP01_WIDTH + 80}
          height={640}
          fill={dawnMix > 0.5 ? "#5A3D2B" : "#2D2322"}
          stroke={EP01_PALETTE.ink}
          strokeWidth={8}
        />
        <rect
          x={-40}
          y={1310}
          width={EP01_WIDTH + 80}
          height={28}
          fill={dawnMix > 0.5 ? "#855C40" : "#443635"}
        />

        {/* 식어가는 커피 머그잔 */}
        <g transform="translate(132, 1236)">
          <rect x={0} y={0} width={78} height={84} rx={14} fill="#E2E8F0" stroke={EP01_PALETTE.ink} strokeWidth={5} />
          <path d="M78,18 C104,18 104,64 78,64" fill="none" stroke={EP01_PALETTE.ink} strokeWidth={8} />
          <ellipse cx={39} cy={6} rx={34} ry={8} fill="#451A03" />
          {/* 김 */}
          <path
            d={`M26,-16 Q${18 + Math.sin(frame * 0.14) * 6},-36 28,-56`}
            fill="none"
            stroke="#E2E8F0"
            strokeWidth={4}
            strokeLinecap="round"
            opacity={0.45}
          />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// 16x16 도트 마리오 풍 레트로 픽셀 아트 (부족한 8비트 제약 → 수염·모자 탄생 스토리 시각화)
// 색상 키: R=빨강(#EF4444), S=피부(#FDBA74), B=갈색(#78350F), K=짙은수염(#18181B), Y=노랑(#FACC15), U=파랑(#2563EB)
const MARIO_SPRITE_GRID = [
  "....RRRRRR......",
  "...RRRRRRRRR....",
  "...BBBSSKS......",
  "..BSBSSSKSss....",
  "..BSBBSSSKSSS...",
  "..BBSSSSKKKK....",
  "....SSSSSSS.....",
  "...RRYURRY......",
  "..RRRYURRRY.....",
  ".RRRRUUUUURRRR..",
  ".SSRUUYUUYURSS..",
  ".SSSUUUUUUUSSS..",
  "..SSUUUUUUUSS...",
  "....UUU..UUU....",
  "...BBB....BBB...",
  "..BBBB....BBBB..",
];

const PIXEL_COLORS: Record<string, string> = {
  R: "#EF4444",
  S: "#FDBA74",
  s: "#FDBA74",
  B: "#92400E",
  K: "#1E1B18",
  Y: "#FACC15",
  U: "#2563EB",
};

/**
 * 16x16 픽셀 레트로 히어로 스프라이트. highlightPart로 'hat' 또는 'mustache' 강조 가능!
 */
export const RetroPixelHero: React.FC<{
  readonly pixelSize?: number;
  readonly highlightCap?: boolean;
  readonly highlightMustache?: boolean;
}> = ({ pixelSize = 24, highlightCap = false, highlightMustache = false }) => {
  return (
    <svg
      width={16 * pixelSize}
      height={16 * pixelSize}
      viewBox={`0 0 ${16 * pixelSize} ${16 * pixelSize}`}
      style={{ overflow: "visible" }}
    >
      {MARIO_SPRITE_GRID.map((row, r) =>
        row.split("").map((ch, c) => {
          const fill = PIXEL_COLORS[ch];
          if (!fill) {
            return null;
          }
          const isCapRow = r <= 1;
          const isMustacheCell = ch === "K" && (r === 5 || (r === 4 && c >= 9));
          const pop =
            (highlightCap && isCapRow) || (highlightMustache && isMustacheCell);
          return (
            <rect
              key={`${r}-${c}`}
              x={c * pixelSize}
              y={r * pixelSize}
              width={pixelSize - 1}
              height={pixelSize - 1}
              fill={fill}
              stroke={pop ? "#FEF08A" : "rgba(0,0,0,0.22)"}
              strokeWidth={pop ? 3.5 : 1}
            />
          );
        })
      )}
    </svg>
  );
};

/**
 * 1975년 죠스 심해 등 지느러미 + 2음 음파 파동 SVG 스테이지.
 */
export const JawsFinStage: React.FC<{
  readonly frame: number;
  readonly finProgress: number; // 0..1 왼쪽->중앙->오른쪽 순항
}> = ({ frame, finProgress }) => {
  const finX = interpolate(finProgress, [0, 1], [-120, 760]);
  const bobY = Math.sin(frame * 0.16) * 8;
  const notePulse = Math.floor(frame / 14) % 2; // E1 / F1 번갈아 번쩍

  return (
    <svg width={880} height={470} viewBox="0 0 880 470">
      <defs>
        <linearGradient id="oceanDeepGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0C4A6E" />
          <stop offset="52%" stopColor="#082F49" />
          <stop offset="100%" stopColor="#020617" />
        </linearGradient>
      </defs>

      <rect
        x={0}
        y={0}
        width={880}
        height={470}
        rx={28}
        fill="url(#oceanDeepGrad)"
        stroke="#38BDF8"
        strokeWidth={5}
      />

      {/* 달빛 수면 반사 */}
      <ellipse cx={690} cy={88} rx={48} ry={48} fill="#FEF9C3" opacity={0.85} />
      <rect x={0} y={248} width={880} height={222} fill="#075985" opacity={0.58} />

      {/* 수중 레이더 동심원 파동 */}
      {[1, 2, 3].map((ring) => {
        const radius = ((frame * 5 + ring * 55) % 220) + 40;
        const alpha = Math.max(0, 1 - radius / 260) * 0.65;
        return (
          <ellipse
            key={ring}
            cx={finX + 85}
            cy={255}
            rx={radius * 1.4}
            ry={radius * 0.32}
            fill="none"
            stroke="#38BDF8"
            strokeWidth={3}
            opacity={alpha}
          />
        );
      })}

      {/* 상어 등 지느러미 (실루엣) */}
      <g transform={`translate(${finX}, ${142 + bobY})`}>
        <path
          d="M 15 118 Q 52 38 118 0 Q 108 66 134 118 Z"
          fill="#0F172A"
          stroke="#7DD3FC"
          strokeWidth={4}
        />
        {/* 물보라 */}
        <path
          d="M -25 118 Q 20 96 60 118 Q 105 98 155 118"
          fill="none"
          stroke="#E0F2FE"
          strokeWidth={6}
          strokeLinecap="round"
        />
      </g>

      {/* 수면 파도 선 */}
      <path
        d={`M 0 258 Q ${110 + Math.sin(frame * 0.1) * 18} 242 220 258 T 440 258 T 660 258 T 880 258`}
        fill="none"
        stroke="#7DD3FC"
        strokeWidth={6}
      />

      {/* 2음 공포 음악 파형 카드 */}
      <g transform="translate(56, 310)">
        <rect
          x={0}
          y={0}
          width={768}
          height={118}
          rx={20}
          fill="rgba(2, 6, 23, 0.85)"
          stroke="#0EA5E9"
          strokeWidth={3}
        />
        <text
          x={32}
          y={38}
          fill="#7DD3FC"
          fontFamily={EP01_SANS_FONT}
          fontWeight={800}
          fontSize={23}
        >
          단 2개 음정(미 → 파) 서스펜스
        </text>
        {["빠밤!", "빠밤…!"].map((lbl, idx) => {
          const active = notePulse === idx;
          return (
            <g key={lbl} transform={`translate(${idx === 0 ? 410 : 585}, 24)`}>
              <rect
                x={0}
                y={0}
                width={150}
                height={68}
                rx={16}
                fill={active ? "#F43F5E" : "#1E293B"}
                stroke={active ? "#FEF08A" : "#475569"}
                strokeWidth={3}
              />
              <text
                x={75}
                y={46}
                textAnchor="middle"
                fill="#FFFFFF"
                fontFamily={EP01_FONT_FAMILY}
                fontWeight={700}
                fontSize={32}
              >
                {lbl}
              </text>
            </g>
          );
        })}
        {/* 파형 막대 (텍스트 아래 y=54..102 영역에만 배치) */}
        {Array.from({ length: 18 }).map((_, bi) => {
          const h =
            10 +
            Math.abs(Math.sin(frame * 0.28 + bi * 0.65)) *
              (notePulse === 0 ? 22 : 34);
          return (
            <rect
              key={bi}
              x={32 + bi * 19}
              y={102 - h}
              width={11}
              height={h}
              rx={5}
              fill={notePulse === 0 ? "#38BDF8" : "#FB7185"}
            />
          );
        })}
      </g>
    </svg>
  );
};
