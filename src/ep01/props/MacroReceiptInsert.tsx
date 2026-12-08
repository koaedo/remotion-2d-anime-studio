import type React from "react";
import { Easing, interpolate } from "remotion";
import { snapSpring } from "../rig/motion";
import {
  EP01_FONT_FAMILY,
  EP01_PALETTE,
  EP01_SANS_FONT,
  EP01_STROKE,
} from "../theme";

export type MacroReceiptInsertProps = {
  readonly frame: number;
  readonly startFrame?: number;
  readonly mode: "printing" | "cat-highlight";
  readonly printProgress?: number; // 0..1
  readonly stampFrame?: number;
};

/**
 * 씬 05·06 전용 대형 영수증 매크로 인서트 소품.
 * 모바일 화면에서도 반납 항목(커피, 포인트, 고양이)이 한눈에 읽히도록 820px 폭 44px 글씨로 구성한다.
 */
export const MacroReceiptInsert: React.FC<MacroReceiptInsertProps> = ({
  frame,
  startFrame = 0,
  mode,
  printProgress = 1,
  stampFrame = 18,
}) => {
  const enterPop = snapSpring(frame, startFrame, 30, "snappy");
  const clampedPrint = Math.max(0.08, Math.min(1, printProgress));

  const isCatFocus = mode === "cat-highlight";
  const paperHeight = isCatFocus
    ? 680
    : interpolate(clampedPrint, [0, 1], [170, 770], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });

  const stampLocal = frame - stampFrame;
  const highlightPop =
    isCatFocus && stampLocal >= 0
      ? snapSpring(frame, stampFrame, 30, "bouncy")
      : isCatFocus
        ? 0.92
        : 0;

  const underlineProgress = isCatFocus
    ? interpolate(frame, [stampFrame, stampFrame + 16], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.out(Easing.cubic),
      })
    : 0;

  const paperTilt = isCatFocus ? -1.4 : -2.1 + Math.sin(frame * 0.08) * 0.4;

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: isCatFocus ? 320 : 215,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        pointerEvents: "none",
        scale: `${interpolate(enterPop, [0, 1], [0.92, 1])}`,
        opacity: enterPop,
      }}
    >
      {/* 단말기 배출구 헤더 바 */}
      <div
        style={{
          width: 860,
          backgroundColor: "#1E293B",
          border: `${EP01_STROKE.outer}px solid ${EP01_PALETTE.ink}`,
          borderRadius: 24,
          padding: "16px 28px 18px 28px",
          boxShadow: "0 18px 42px rgba(0, 0, 0, 0.55)",
          zIndex: 2,
          display: "flex",
          flexDirection: "column",
          gap: 12,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <span
            style={{
              fontFamily: EP01_FONT_FAMILY,
              fontSize: 32,
              fontWeight: 900,
              color: EP01_PALETTE.shopNeonMint,
            }}
          >
            {isCatFocus ? "시간 반품 내역 정밀 확인" : "시간 반품 영수증 출력 중"}
          </span>
          <span
            style={{
              backgroundColor: isCatFocus ? "#DC2626" : "#0F766E",
              color: "#FFFFFF",
              fontFamily: EP01_FONT_FAMILY,
              fontSize: 24,
              fontWeight: 900,
              padding: "4px 16px",
              borderRadius: 12,
              border: `3px solid ${EP01_PALETTE.ink}`,
            }}
          >
            {isCatFocus ? "필수 반납" : "최근 15분"}
          </span>
        </div>
        {/* 배출 슬롯 홈 */}
        <div
          style={{
            height: 18,
            borderRadius: 10,
            backgroundColor: "#090D16",
            border: `3px solid ${EP01_PALETTE.shopBrass}`,
          }}
        />
      </div>

      {/* 길게 내려오는 매크로 영수증 용지 */}
      <div
        style={{
          width: 800,
          height: paperHeight,
          overflow: "hidden",
          marginTop: -10,
          rotate: `${paperTilt}deg`,
          transformOrigin: "top center",
          filter: "drop-shadow(0 20px 36px rgba(0, 0, 0, 0.52))",
        }}
      >
        <div
          style={{
            backgroundColor: EP01_PALETTE.receiptPaper,
            borderLeft: `${EP01_STROKE.outer}px solid ${EP01_PALETTE.ink}`,
            borderRight: `${EP01_STROKE.outer}px solid ${EP01_PALETTE.ink}`,
            borderBottom: `${EP01_STROKE.outer}px solid ${EP01_PALETTE.ink}`,
            padding: "30px 42px 38px 42px",
            display: "flex",
            flexDirection: "column",
            gap: 20,
            color: EP01_PALETTE.receiptInk,
            fontFamily: EP01_SANS_FONT,
          }}
        >
          {/* 상단 제목 (printing 모드 우선, cat-highlight에서는 요약 라인) */}
          {!isCatFocus ? (
            <>
              <div
                style={{
                  fontFamily: EP01_FONT_FAMILY,
                  fontSize: 44,
                  fontWeight: 900,
                  textAlign: "center",
                  paddingBottom: 14,
                  borderBottom: "4px dashed #94A3B8",
                }}
              >
                [시간 반품 내역서]
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  fontSize: 42,
                  fontWeight: 900,
                }}
              >
                <span>• 커피 한 모금</span>
                <span style={{ color: "#DC2626" }}>-1</span>
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  fontSize: 42,
                  fontWeight: 900,
                }}
              >
                <span>• 적립 포인트</span>
                <span style={{ color: "#DC2626" }}>-20P</span>
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  fontSize: 40,
                  fontWeight: 800,
                  color: "#475569",
                  paddingBottom: 16,
                  borderBottom: "3px solid #CBD5E1",
                }}
              >
                <span>※ 감정 / 기분</span>
                <span>환불 제외</span>
              </div>
            </>
          ) : (
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                fontSize: 34,
                fontWeight: 800,
                color: "#64748B",
                paddingBottom: 14,
                borderBottom: "4px dashed #94A3B8",
              }}
            >
              <span>이전 항목: 커피 · 포인트 20점</span>
              <span>확인 완료</span>
            </div>
          )}

          {/* 고양이 반납 하이라이트 박스 */}
          <div
            style={{
              backgroundColor: isCatFocus ? "#FEF08A" : "#FFFBEB",
              border: `5px solid ${isCatFocus ? "#DC2626" : "#D97706"}`,
              borderRadius: 22,
              padding: isCatFocus ? "28px 30px" : "22px 26px",
              display: "flex",
              flexDirection: "column",
              gap: 14,
              scale: `${isCatFocus ? interpolate(highlightPop, [0, 1], [0.95, 1.02]) : 1}`,
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <span
                style={{
                  fontFamily: EP01_FONT_FAMILY,
                  fontSize: isCatFocus ? 34 : 30,
                  fontWeight: 900,
                  color: "#991B1B",
                }}
              >
                21:54 골목 구조 기록
              </span>
              <span
                style={{
                  backgroundColor: "#DC2626",
                  color: "#FFFFFF",
                  fontFamily: EP01_FONT_FAMILY,
                  fontSize: isCatFocus ? 30 : 26,
                  fontWeight: 900,
                  padding: "6px 16px",
                  borderRadius: 12,
                  border: `3px solid ${EP01_PALETTE.ink}`,
                }}
              >
                반납 대상
              </span>
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "baseline",
                gap: 16,
              }}
            >
              <span
                style={{
                  fontFamily: EP01_FONT_FAMILY,
                  fontSize: isCatFocus ? 48 : 42,
                  fontWeight: 900,
                  color: EP01_PALETTE.ink,
                }}
              >
                • 치즈 고양이 1마리
              </span>
              <span
                style={{
                  fontFamily: EP01_FONT_FAMILY,
                  fontSize: isCatFocus ? 44 : 38,
                  fontWeight: 900,
                  color: "#DC2626",
                }}
              >
                반납
              </span>
            </div>

            {/* 씬 06 빨간 밑줄 스윕 */}
            {isCatFocus ? (
              <div
                style={{
                  height: 8,
                  width: `${underlineProgress * 100}%`,
                  backgroundColor: "#DC2626",
                  borderRadius: 4,
                }}
              />
            ) : null}

            {isCatFocus ? (
              <div
                style={{
                  fontSize: 32,
                  fontWeight: 800,
                  color: "#B91C1C",
                  marginTop: 4,
                }}
              >
                * 환불 시 발견 전 상태로 복귀됨
              </div>
            ) : null}
          </div>

          <div
            style={{
              textAlign: "center",
              fontSize: 30,
              fontWeight: 800,
              color: "#475569",
              paddingTop: 6,
            }}
          >
            전량 반납 동의 시 15분 환불 승인
          </div>
        </div>
      </div>
    </div>
  );
};
