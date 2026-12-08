import type React from "react";
import { random } from "remotion";
import {
  EP01_FONT_FAMILY,
  EP01_PALETTE,
  EP01_SANS_FONT,
  EP01_STROKE,
} from "../theme";

export type ReceiptPrinterPropProps = {
  readonly x: number;
  readonly y: number;
  readonly scale?: number;
  readonly printProgress: number; // 0 ~ 1
  readonly highlightCatItem?: boolean;
  readonly dissolveProgress?: number; // 0 ~ 1 (씬 08 취소 시 사라짐)
  readonly frame?: number;
};

/**
 * 시간 반품점의 환불 영수증 출력기 및 길게 말려 내려오는 영수증 소품.
 */
export const ReceiptPrinterProp: React.FC<ReceiptPrinterPropProps> = ({
  x,
  y,
  scale = 1,
  printProgress,
  highlightCatItem = false,
  dissolveProgress = 0,
  frame = 0,
}) => {
  const clampedPrint = Math.max(0, Math.min(1, printProgress));
  const paperLen = 68 + clampedPrint * 350;
  const paperOpacity = Math.max(0, 1 - dissolveProgress);
  const sway = Math.sin(frame * 0.08) * 2.5;

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {/* 엔티크 단말기 본체 */}
      <rect
        x={-146}
        y={-92}
        width={292}
        height={98}
        rx={16}
        fill="#1E293B"
        stroke={EP01_PALETTE.ink}
        strokeWidth={EP01_STROKE.outer}
      />
      <rect
        x={-130}
        y={-76}
        width={260}
        height={36}
        rx={8}
        fill="#0F172A"
        stroke={EP01_PALETTE.shopBrass}
        strokeWidth={3}
      />
      <text
        x={0}
        y={-50}
        textAnchor="middle"
        fill={EP01_PALETTE.shopNeonMint}
        fontFamily={EP01_FONT_FAMILY}
        fontSize={22}
        fontWeight="bold"
      >
        시간 반품 단말기
      </text>
      {/* 영수증 배출구 슬롯 */}
      <rect
        x={-130}
        y={-22}
        width={260}
        height={16}
        rx={6}
        fill="#090D16"
        stroke={EP01_PALETTE.ink}
        strokeWidth={3}
      />

      {/* 길게 출력되는 영수증 종이 (폭 248px로 넉넉히 확보) */}
      {paperOpacity > 0.02 ? (
        <g opacity={paperOpacity} transform={`rotate(${sway * 0.3})`}>
          <clipPath id="receiptClip">
            <rect x={-130} y={-12} width={260} height={paperLen + 6} />
          </clipPath>

          <g clipPath="url(#receiptClip)">
            <path
              d={`M -124 -12 L 124 -12 L 124 ${paperLen - 14} L 98 ${paperLen} L 72 ${paperLen - 12} L 46 ${paperLen} L 22 ${paperLen - 12} L 0 ${paperLen} L -22 ${paperLen - 12} L -46 ${paperLen} L -72 ${paperLen - 12} L -98 ${paperLen} L -124 ${paperLen - 14} Z`}
              fill={EP01_PALETTE.receiptPaper}
              stroke={EP01_PALETTE.ink}
              strokeWidth={4.5}
              strokeLinejoin="round"
            />

            <text
              x={0}
              y={26}
              textAnchor="middle"
              fill={EP01_PALETTE.receiptInk}
              fontFamily={EP01_FONT_FAMILY}
              fontSize={23}
              fontWeight="bold"
            >
              [시간 반품 내역서]
            </text>
            <line
              x1={-106}
              y1={38}
              x2={106}
              y2={38}
              stroke="#94A3B8"
              strokeWidth={2}
              strokeDasharray="5 4"
            />

            {/* 항목들 (모바일 가독성을 위해 글씨 확대) */}
            <g
              fontFamily={EP01_SANS_FONT}
              fontSize={18.5}
              fontWeight="bold"
              fill={EP01_PALETTE.receiptInk}
            >
              <text x={-106} y={66}>• 커피 한 모금</text>
              <text x={106} y={66} textAnchor="end" fill="#DC2626">-1</text>

              <text x={-106} y={98}>• 적립 포인트</text>
              <text x={106} y={98} textAnchor="end" fill="#DC2626">-20P</text>

              <text x={-106} y={130}>• 카톡 오발송</text>
              <text x={106} y={130} textAnchor="end" fill="#0F766E">취소</text>

              <line x1={-106} y1={148} x2={106} y2={148} stroke="#CBD5E1" strokeWidth={2} />

              <text x={-106} y={176} fill="#64748B">※ 감정/기분</text>
              <text x={106} y={176} textAnchor="end" fill="#64748B">제외</text>

              <line
                x1={-106}
                y1={196}
                x2={106}
                y2={196}
                stroke="#94A3B8"
                strokeWidth={2}
                strokeDasharray="5 4"
              />

              {/* 고양이 반납 항목 */}
              {highlightCatItem ? (
                <rect
                  x={-112}
                  y={208}
                  width={224}
                  height={64}
                  rx={8}
                  fill="#FEF08A"
                  stroke="#DC2626"
                  strokeWidth={3}
                />
              ) : null}
              <text
                x={-106}
                y={234}
                fill={highlightCatItem ? "#B91C1C" : EP01_PALETTE.receiptInk}
              >
                21:54 골목 구조
              </text>
              <text
                x={-106}
                y={261}
                fontSize={19}
                fill={highlightCatItem ? "#DC2626" : "#B45309"}
              >
                • 치즈 고양이 1
              </text>
              <text x={106} y={261} textAnchor="end" fill="#DC2626">
                반납
              </text>

              <line
                x1={-106}
                y1={286}
                x2={106}
                y2={286}
                stroke="#94A3B8"
                strokeWidth={2}
                strokeDasharray="5 4"
              />
              <text x={0} y={316} textAnchor="middle" fontSize={17} fill="#475569">
                전량 반납 시 환불 승인
              </text>

              {/* 장식용 바코드 */}
              <g transform="translate(-80, 334)">
                {Array.from({ length: 24 }).map((_, bi) => (
                  <rect
                    key={bi}
                    x={bi * 6.8}
                    y={0}
                    width={bi % 3 === 0 ? 4 : 2}
                    height={32}
                    fill="#1F2937"
                  />
                ))}
              </g>
            </g>
          </g>
        </g>
      ) : null}

      {/* 영수증 취소 황금 빛 입자 (씬 08) */}
      {dissolveProgress > 0.05 ? (
        <g>
          {Array.from({ length: 18 }).map((_, i) => {
            const px = (random(`diss-x-${i}`) - 0.5) * 200;
            const py = 50 + random(`diss-y-${i}`) * 290 - dissolveProgress * 120;
            const op = Math.sin(Math.min(1, dissolveProgress) * Math.PI);
            return (
              <circle
                key={i}
                cx={px}
                cy={py}
                r={5 + (i % 3) * 2.5}
                fill="#FDE68A"
                opacity={op}
              />
            );
          })}
        </g>
      ) : null}
    </g>
  );
};
