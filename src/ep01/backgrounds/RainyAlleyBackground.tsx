import type React from "react";
import { random } from "remotion";
import {
  EP01_FONT_FAMILY,
  EP01_HEIGHT,
  EP01_PALETTE,
  EP01_STROKE,
  EP01_WIDTH,
} from "../theme";

type RainLayerProps = {
  readonly frame: number;
  readonly reverse?: boolean;
  readonly intensity?: number;
};

/**
 * 원경/근경 2단 패럴랙스 빗줄기 레이어.
 */
export const RainLayer: React.FC<RainLayerProps> = ({
  frame,
  reverse = false,
  intensity = 1,
}) => {
  const count = Math.round(64 * intensity);
  const dir = reverse ? -1 : 1;

  return (
    <g pointerEvents="none">
      {Array.from({ length: count }).map((_, i) => {
        const isFront = i % 3 === 0;
        const seedX = random(`rain-x-${i}`) * (EP01_WIDTH + 260) - 90;
        const speed = (isFront ? 48 : 28) + random(`rain-sp-${i}`) * 18;
        const len = (isFront ? 68 : 34) + random(`rain-len-${i}`) * 26;
        const offset = random(`rain-off-${i}`) * EP01_HEIGHT;
        const rawY = (offset + frame * speed * dir) % (EP01_HEIGHT + 180);
        const y = rawY < -100 ? rawY + EP01_HEIGHT + 180 : rawY;
        const x = seedX - y * 0.14;
        return (
          <line
            key={i}
            x1={x}
            y1={y}
            x2={x - len * 0.14}
            y2={y + len}
            stroke={EP01_PALETTE.alleyRain}
            strokeWidth={isFront ? 3.8 : 2.0}
            strokeLinecap="round"
            opacity={isFront ? 0.62 : 0.32}
          />
        );
      })}
    </g>
  );
};

export type AlleyVariant = "shop-front" | "alley-wall" | "box-corner";

type RainyAlleyBackgroundProps = {
  readonly frame: number;
  readonly variant?: AlleyVariant;
  readonly showShopExterior?: boolean;
  readonly shopClosed?: boolean;
  readonly shutterProgress?: number; // 0 ~ 1
  readonly rainIntensity?: number;
  readonly reverseRain?: boolean;
  readonly timeBadgeText?: string;
};

/**
 * V2 리메이크 밤 10시 비 오는 한국 1점 투시 골목 배경.
 * 벽돌 담벼락, 에어컨 실외기, 전선, 원경 네온 반사광 및 box-corner 고밀도 로우앵글을 지원한다.
 */
export const RainyAlleyBackground: React.FC<RainyAlleyBackgroundProps> = ({
  frame,
  variant = "shop-front",
  showShopExterior = true,
  shopClosed = false,
  shutterProgress = 0,
  rainIntensity = 1,
  reverseRain = false,
  timeBadgeText,
}) => {
  const effectiveVariant: AlleyVariant = !showShopExterior && variant === "shop-front"
    ? "alley-wall"
    : variant;

  const neonPulse = 0.88 + Math.sin(frame * 0.12) * 0.12;
  const shutterHeight = Math.max(0, Math.min(1, shutterProgress)) * 455;

  return (
    <svg
      width={EP01_WIDTH}
      height={EP01_HEIGHT}
      viewBox={`0 0 ${EP01_WIDTH} ${EP01_HEIGHT}`}
      style={{ position: "absolute", inset: 0 }}
    >
      <defs>
        <linearGradient id="alleySkyV2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#050914" />
          <stop offset="58%" stopColor="#101B33" />
          <stop offset="100%" stopColor="#1A2947" />
        </linearGradient>
        <radialGradient id="lampGlowV2" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.55" />
          <stop offset="55%" stopColor="#F59E0B" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="lampConeV2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#FDE68A" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="shopWarmV2" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FBBF24" stopOpacity="0.52" />
          <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="puddleReflV2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FBBF24" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.12" />
        </linearGradient>
      </defs>

      <rect x={0} y={0} width={EP01_WIDTH} height={EP01_HEIGHT} fill="url(#alleySkyV2)" />

      {effectiveVariant === "box-corner" ? (
        /* 씬 07 전용: 밀도 높은 빗속 골목 구석 (처마·배수관·벽돌·스포트라이트) */
        <g>
          {/* 좌측 붉은/어두운 벽돌 건물 벽 */}
          <polygon
            points="0,0 440,120 440,1360 0,1480"
            fill="#171E31"
            stroke={EP01_PALETTE.ink}
            strokeWidth={EP01_STROKE.outer}
          />
          {/* 벽돌 줄눈 패턴 */}
          <g stroke="#25304A" strokeWidth={3.5}>
            {[180, 290, 400, 510, 620, 730, 840, 950, 1060, 1170].map((by, idx) => (
              <line key={by} x1={20} y1={by} x2={420} y2={by + 45 - (idx % 2) * 4} />
            ))}
          </g>
          {/* 빛바랜 골목 전단지 */}
          <rect x={140} y={760} width={110} height={145} rx={4} fill="#334155" stroke={EP01_PALETTE.ink} strokeWidth={3} transform="rotate(-3 140 760)" />

          {/* 정면~우측 골목 안쪽 건물과 처마 */}
          <rect x={440} y={120} width={640} height={1240} fill="#111829" stroke={EP01_PALETTE.ink} strokeWidth={EP01_STROKE.outer} />
          {/* 세로 배수 파이프 */}
          <rect x={410} y={110} width={38} height={1260} fill="#2A364F" stroke={EP01_PALETTE.ink} strokeWidth={5} />
          <rect x={402} y={360} width={54} height={20} rx={5} fill="#1E293B" stroke={EP01_PALETTE.ink} strokeWidth={4} />
          <rect x={402} y={820} width={54} height={20} rx={5} fill="#1E293B" stroke={EP01_PALETTE.ink} strokeWidth={4} />

          {/* 우측 에어컨 실외기와 철제 처마 */}
          <g transform="translate(720, 460)">
            <rect x={0} y={0} width={220} height={150} rx={10} fill="#273248" stroke={EP01_PALETTE.ink} strokeWidth={5} />
            <circle cx={75} cy={75} r={48} fill="#141C2B" stroke={EP01_PALETTE.ink} strokeWidth={4} />
            <path d="M 35 75 L 115 75 M 75 35 L 75 115" stroke="#334155" strokeWidth={6} />
          </g>
          <polygon
            points="430,260 1080,180 1080,275 430,335"
            fill="#1F293D"
            stroke={EP01_PALETTE.ink}
            strokeWidth={EP01_STROKE.outer}
          />
          {/* 처마 끝에서 떨어지는 물방울 */}
          {[0, 1, 2, 3, 4].map((di) => {
            const dy = ((frame * 22 + di * 130) % 720) + 310;
            const dx = 480 + di * 125;
            return (
              <ellipse key={di} cx={dx} cy={dy} rx={4} ry={12} fill="#93C5FD" opacity={0.68} />
            );
          })}

          {/* 상단 가로등 빛기둥(상자 위 집중 조명) */}
          <polygon points="360,0 740,0 880,1360 200,1360" fill="url(#lampConeV2)" />
        </g>
      ) : (
        /* 1점 투시 한국 밤골목 (원경 네온 + 좌측 벽면 + 전선 + 가로등) */
        <g>
          {/* 원경 소실점(x=310, y=980) 골목 안쪽 건물들 & 네온 보케 */}
          <rect x={210} y={390} width={210} height={920} fill="#0D1424" stroke={EP01_PALETTE.ink} strokeWidth={4} />
          <g opacity={0.45}>
            <rect x={232} y={620} width={44} height={96} rx={8} fill="#F43F5E" />
            <rect x={346} y={540} width={38} height={110} rx={8} fill="#38BDF8" />
          </g>

          {/* 좌측 투시 건물 + 창문 + 실외기 */}
          <polygon
            points="0,90 230,360 230,1310 0,1380"
            fill={EP01_PALETTE.alleyBuildingDark}
            stroke={EP01_PALETTE.ink}
            strokeWidth={EP01_STROKE.outer}
          />
          {[260, 420, 580, 740].map((wy, idx) => (
            <polygon
              key={wy}
              points={`45,${wy} 148,${wy + 54} 148,${wy + 124} 45,${wy + 86}`}
              fill={idx === 1 ? "#FDE68A" : "#1E293B"}
              opacity={idx === 1 ? 0.52 : 0.9}
              stroke={EP01_PALETTE.ink}
              strokeWidth={3.5}
            />
          ))}
          {/* 에어컨 실외기 */}
          <rect x={125} y={930} width={86} height={64} rx={6} fill="#25324B" stroke={EP01_PALETTE.ink} strokeWidth={4} />

          {/* 우측 배경 빌딩 */}
          <rect x={410} y={140} width={670} height={1175} fill={EP01_PALETTE.alleyBuilding} stroke={EP01_PALETTE.ink} strokeWidth={EP01_STROKE.outer} />
          {[220, 360].map((wy) => (
            <g key={wy}>
              <rect x={515} y={wy} width={86} height={68} rx={6} fill="#1E293B" stroke={EP01_PALETTE.ink} strokeWidth={3.5} />
              <rect x={655} y={wy} width={86} height={68} rx={6} fill="#334155" stroke={EP01_PALETTE.ink} strokeWidth={3.5} />
              <rect x={795} y={wy} width={86} height={68} rx={6} fill={wy === 220 ? "#FDE68A" : "#1E293B"} opacity={wy === 220 ? 0.45 : 1} stroke={EP01_PALETTE.ink} strokeWidth={3.5} />
            </g>
          ))}

          {/* 처진 전선 */}
          <path d="M -20 190 Q 420 310 1100 165" fill="none" stroke={EP01_PALETTE.ink} strokeWidth={5.5} />
          <path d="M -20 232 Q 460 350 1100 205" fill="none" stroke={EP01_PALETTE.ink} strokeWidth={4} />

          {/* 가로등 + 빛기둥 */}
          <g>
            <rect x={165} y={360} width={18} height={950} fill="#334155" stroke={EP01_PALETTE.ink} strokeWidth={EP01_STROKE.inner} />
            <path d="M 174 365 Q 214 310 278 338" fill="none" stroke="#334155" strokeWidth={14} strokeLinecap="round" />
            <ellipse cx={278} cy={358} rx={36} ry={15} fill="#FDE68A" stroke={EP01_PALETTE.ink} strokeWidth={EP01_STROKE.inner} />
            <polygon points="244,368 312,368 470,1330 85,1330" fill="url(#lampConeV2)" />
            <circle cx={278} cy={390} r={220} fill="url(#lampGlowV2)" />
          </g>

          {/* 수상한 가게: 시간 반품점 외관 */}
          {effectiveVariant === "shop-front" && showShopExterior ? (
            <g transform="translate(455, 585)">
              <rect
                x={0}
                y={0}
                width={520}
                height={730}
                rx={12}
                fill="#1D2238"
                stroke={EP01_PALETTE.ink}
                strokeWidth={EP01_STROKE.outer}
              />
              <path
                d="M -18 145 L 538 145 L 518 205 L 2 205 Z"
                fill="#283558"
                stroke={EP01_PALETTE.ink}
                strokeWidth={EP01_STROKE.outer}
                strokeLinejoin="round"
              />
              {/* 간판 */}
              <g transform="translate(26, 22)">
                <rect
                  x={0}
                  y={0}
                  width={468}
                  height={108}
                  rx={16}
                  fill={shopClosed ? "#111827" : "#15192B"}
                  stroke={shopClosed ? "#EF4444" : EP01_PALETTE.shopBrass}
                  strokeWidth={6}
                />
                {!shopClosed ? (
                  <rect
                    x={8}
                    y={8}
                    width={452}
                    height={92}
                    rx={11}
                    fill="none"
                    stroke={EP01_PALETTE.shopNeonGold}
                    strokeWidth={2.5}
                    opacity={neonPulse}
                  />
                ) : null}
                <text
                  x={234}
                  y={69}
                  textAnchor="middle"
                  fill={shopClosed ? "#F87171" : EP01_PALETTE.shopNeonGold}
                  fontFamily={EP01_FONT_FAMILY}
                  fontSize={54}
                  fontWeight="bold"
                  opacity={shopClosed ? 1 : neonPulse}
                >
                  {shopClosed ? "영업 종료" : "시간 반품점"}
                </text>
              </g>

              {/* 유리문 & 쇼윈도 */}
              <g transform="translate(45, 240)">
                <rect
                  x={0}
                  y={0}
                  width={430}
                  height={460}
                  rx={8}
                  fill={shopClosed ? "#0B0F1A" : "#3A281A"}
                  stroke={EP01_PALETTE.ink}
                  strokeWidth={EP01_STROKE.outer}
                />
                {!shopClosed ? (
                  <>
                    <circle cx={215} cy={175} r={220} fill="url(#shopWarmV2)" />
                    <circle cx={120} cy={120} r={46} fill="#FDE68A" opacity={0.28} stroke={EP01_PALETTE.shopBrass} strokeWidth={4} />
                    <line x1={120} y1={120} x2={120} y2={92} stroke={EP01_PALETTE.shopBrass} strokeWidth={4} strokeLinecap="round" />
                    <line x1={120} y1={120} x2={144} y2={130} stroke={EP01_PALETTE.shopBrass} strokeWidth={4} strokeLinecap="round" />
                    <line x1={215} y1={0} x2={215} y2={460} stroke={EP01_PALETTE.ink} strokeWidth={6} />
                    <rect x={186} y={220} width={12} height={68} rx={6} fill={EP01_PALETTE.shopBrass} stroke={EP01_PALETTE.ink} strokeWidth={3} />
                  </>
                ) : null}

                {/* 철제 셔터 */}
                {shutterHeight > 2 ? (
                  <g>
                    <rect
                      x={0}
                      y={0}
                      width={430}
                      height={shutterHeight}
                      fill="#475569"
                      stroke={EP01_PALETTE.ink}
                      strokeWidth={EP01_STROKE.outer}
                    />
                    {Array.from({ length: Math.floor(shutterHeight / 28) }).map((_, si) => (
                      <line key={si} x1={6} y1={(si + 1) * 28} x2={424} y2={(si + 1) * 28} stroke="#334155" strokeWidth={4} />
                    ))}
                    <rect
                      x={0}
                      y={Math.max(0, shutterHeight - 16)}
                      width={430}
                      height={16}
                      fill="#1E293B"
                      stroke={EP01_PALETTE.ink}
                      strokeWidth={4}
                    />
                  </g>
                ) : null}
              </g>
            </g>
          ) : null}
        </g>
      )}

      {/* 젖은 아스팔트 도로 & 수면 반사광 */}
      <rect
        x={0}
        y={1310}
        width={EP01_WIDTH}
        height={610}
        fill={EP01_PALETTE.alleyGround}
        stroke={EP01_PALETTE.ink}
        strokeWidth={EP01_STROKE.outer}
      />
      {/* 도로 위 세로로 번지는 네온/가로등 반사광 */}
      <ellipse cx={275} cy={1490} rx={180} ry={40} fill={EP01_PALETTE.alleyPuddle} stroke="#3B537F" strokeWidth={3} />
      <rect x={235} y={1340} width={80} height={240} rx={40} fill="url(#puddleReflV2)" opacity={0.45} />
      {effectiveVariant === "shop-front" && !shopClosed ? (
        <ellipse cx={715} cy={1470} rx={200} ry={36} fill="#F59E0B" opacity={0.22} />
      ) : null}

      {/* 물웅덩이 빗방울 파문 */}
      {[0, 1, 2, 3].map((ri) => {
        const p = ((frame + ri * 11) % 40) / 40;
        return (
          <ellipse
            key={ri}
            cx={200 + ri * 210}
            cy={1450 + (ri % 2) * 55}
            rx={14 + p * 60}
            ry={4 + p * 15}
            fill="none"
            stroke="#93C5FD"
            strokeWidth={2.5}
            opacity={1 - p}
          />
        );
      })}

      {/* 빗줄기 */}
      <RainLayer frame={frame} reverse={reverseRain} intensity={rainIntensity} />

      {/* 상단 좌측 시각 배지 (모바일 가독성 강화) */}
      {timeBadgeText ? (
        <g transform="translate(64, 86)">
          <rect
            x={0}
            y={0}
            width={Math.max(290, timeBadgeText.length * 36 + 64)}
            height={68}
            rx={34}
            fill="rgba(14, 18, 32, 0.90)"
            stroke={EP01_PALETTE.shopBrass}
            strokeWidth={4}
          />
          <text
            x={Math.max(290, timeBadgeText.length * 36 + 64) / 2}
            y={46}
            textAnchor="middle"
            fill="#FDE68A"
            fontFamily={EP01_FONT_FAMILY}
            fontSize={36}
            fontWeight="bold"
          >
            {timeBadgeText}
          </text>
        </g>
      ) : null}
    </svg>
  );
};
