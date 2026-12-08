import type React from "react";
import { Easing, interpolate } from "remotion";
import {
  EP01_FONT_FAMILY,
  EP01_PALETTE,
  EP01_SANS_FONT,
  EP01_STROKE,
} from "../theme";

export type ChatBubbleItem = {
  readonly id: string;
  readonly sender: "minsu" | "boss";
  readonly senderName?: string;
  readonly text: string;
  readonly unreadCount?: number;
  readonly unreadLabel?: string;
  readonly appearFrame: number;
  readonly currentFrame: number;
  readonly highlightDanger?: boolean;
};

type KakaoMessengerCardProps = {
  readonly roomTitle: string;
  readonly memberCount?: number;
  readonly bubbles: readonly ChatBubbleItem[];
  readonly draftText?: string;
  readonly typingProgress?: number; // 0 ~ 1
  readonly isTypingBoss?: boolean;
  readonly width?: number;
  readonly frame: number;
  readonly shakeX?: number;
};

/**
 * 한국형 모바일 메신저 UI 카드.
 * 씬 03(단톡방 오발송), 씬 09(사과 메시지 작성), 씬 10(팀장의 답장)에서 공통 사용한다.
 */
export const KakaoMessengerCard: React.FC<KakaoMessengerCardProps> = ({
  roomTitle,
  memberCount,
  bubbles,
  draftText,
  typingProgress = 1,
  isTypingBoss = false,
  width = 930,
  frame,
  shakeX = 0,
}) => {
  const visibleDraft =
    draftText !== undefined
      ? draftText.slice(0, Math.floor(draftText.length * Math.min(1, Math.max(0, typingProgress))))
      : "";

  return (
    <div
      style={{
        width,
        borderRadius: 34,
        overflow: "hidden",
        border: `${EP01_STROKE.outer}px solid ${EP01_PALETTE.ink}`,
        backgroundColor: EP01_PALETTE.kakaoBg,
        boxShadow: "0 20px 50px rgba(0, 0, 0, 0.55)",
        fontFamily: EP01_SANS_FONT,
        translate: `${shakeX}px 0px`,
      }}
    >
      {/* 상단 채팅방 헤더 */}
      <div
        style={{
          backgroundColor: EP01_PALETTE.kakaoHeader,
          padding: "20px 28px",
          borderBottom: `4px solid ${EP01_PALETTE.ink}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <span
            style={{
              fontSize: 36,
              fontWeight: 900,
              color: EP01_PALETTE.ink,
              fontFamily: EP01_FONT_FAMILY,
            }}
          >
            ← {roomTitle}
          </span>
          {memberCount !== undefined ? (
            <span
              style={{
                fontSize: 30,
                fontWeight: 800,
                color: "#334155",
              }}
            >
              {memberCount}
            </span>
          ) : null}
        </div>
        <div
          style={{
            backgroundColor: "#1E293B",
            color: "#F8FAFC",
            padding: "6px 16px",
            borderRadius: 14,
            fontSize: 26,
            fontWeight: 700,
          }}
        >
          22:00
        </div>
      </div>

      {/* 메시지 목록 영역 */}
      <div
        style={{
          padding: "26px 26px 24px 26px",
          display: "flex",
          flexDirection: "column",
          gap: 20,
          minHeight: 280,
        }}
      >
        {bubbles.map((b) => {
          const local = b.currentFrame - b.appearFrame;
          if (local < 0) {
            return null;
          }
          const popScale = interpolate(local, [0, 8], [0.82, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.out(Easing.back(1.6)),
          });
          const popOpacity = interpolate(local, [0, 5], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          const isMine = b.sender === "minsu";

          return (
            <div
              key={b.id}
              style={{
                display: "flex",
                flexDirection: isMine ? "row-reverse" : "row",
                alignItems: "flex-start",
                gap: 14,
                opacity: popOpacity,
                scale: `${popScale}`,
              }}
            >
              {/* 상대(박 팀장) 정장 실루엣 프로필 아이콘 */}
              {!isMine ? (
                <div
                  style={{
                    width: 62,
                    height: 62,
                    borderRadius: 22,
                    backgroundColor: "#1E293B",
                    border: `4px solid ${EP01_PALETTE.ink}`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <svg width={40} height={40} viewBox="0 0 40 40">
                    <circle cx={20} cy={14} r={7.5} fill="#CBD5E1" />
                    <path d="M 7 35 C 7 25, 33 25, 33 35 Z" fill="#94A3B8" />
                    <polygon points="20,25 17,34 20,37 23,34" fill="#EF4444" />
                  </svg>
                </div>
              ) : null}

              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: isMine ? "flex-end" : "flex-start",
                  maxWidth: "78%",
                }}
              >
                {!isMine && b.senderName ? (
                  <span
                    style={{
                      fontSize: 29,
                      fontWeight: 800,
                      color: "#1E293B",
                      marginBottom: 6,
                      marginLeft: 4,
                    }}
                  >
                    {b.senderName}
                  </span>
                ) : null}

                <div
                  style={{
                    display: "flex",
                    flexDirection: isMine ? "row-reverse" : "row",
                    alignItems: "flex-end",
                    gap: 10,
                  }}
                >
                  <div
                    style={{
                      backgroundColor: isMine
                        ? EP01_PALETTE.kakaoMine
                        : EP01_PALETTE.kakaoOther,
                      color: EP01_PALETTE.ink,
                      border: `${b.highlightDanger ? 5 : 4}px solid ${b.highlightDanger ? EP01_PALETTE.kakaoDanger : EP01_PALETTE.ink}`,
                      borderRadius: 22,
                      padding: "18px 24px",
                      fontSize: 37,
                      fontWeight: 700,
                      lineHeight: 1.36,
                      wordBreak: "keep-all",
                      boxShadow: b.highlightDanger
                        ? "0 0 20px rgba(239,68,68,0.4)"
                        : "0 4px 10px rgba(0,0,0,0.12)",
                    }}
                  >
                    {b.text}
                  </div>

                  {/* 읽음 카운트 (예: 읽음 12) */}
                  {b.unreadLabel ? (
                    <span
                      style={{
                        fontSize: 30,
                        fontWeight: 900,
                        color: "#DC2626",
                        backgroundColor: "rgba(255,255,255,0.94)",
                        padding: "5px 12px",
                        borderRadius: 12,
                        border: "3px solid #DC2626",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {b.unreadLabel}
                    </span>
                  ) : b.unreadCount !== undefined && b.unreadCount > 0 ? (
                    <span
                      style={{
                        fontSize: 27,
                        fontWeight: 900,
                        color: "#B45309",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {b.unreadCount}
                    </span>
                  ) : null}
                </div>
              </div>
            </div>
          );
        })}

        {/* 상대방 입력 중(...) 표시 */}
        {isTypingBoss ? (
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div
              style={{
                backgroundColor: "#FFFFFF",
                border: `3.5px solid ${EP01_PALETTE.ink}`,
                borderRadius: 20,
                padding: "12px 22px",
                fontSize: 32,
                fontWeight: 900,
                color: "#475569",
                letterSpacing: "0.18em",
              }}
            >
              {"•".repeat(1 + (Math.floor(frame / 8) % 3))}
            </div>
          </div>
        ) : null}
      </div>

      {/* 하단 입력창 (초안 작성 연출용) */}
      {draftText !== undefined ? (
        <div
          style={{
            backgroundColor: "#F8FAFC",
            borderTop: `4px solid ${EP01_PALETTE.ink}`,
            padding: "16px 20px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 14,
          }}
        >
          <div
            style={{
              flex: 1,
              backgroundColor: "#FFFFFF",
              border: "3px solid #CBD5E1",
              borderRadius: 18,
              padding: "14px 20px",
              fontSize: 33,
              fontWeight: 600,
              color: EP01_PALETTE.ink,
              minHeight: 46,
              lineHeight: 1.35,
              wordBreak: "keep-all",
            }}
          >
            {visibleDraft}
            <span
              style={{
                opacity: Math.floor(frame / 10) % 2 === 0 ? 1 : 0,
                color: "#2563EB",
              }}
            >
              |
            </span>
          </div>
          <div
            style={{
              backgroundColor:
                typingProgress >= 0.98 ? EP01_PALETTE.kakaoMine : "#E2E8F0",
              border: `3.5px solid ${EP01_PALETTE.ink}`,
              borderRadius: 16,
              padding: "14px 24px",
              fontSize: 31,
              fontWeight: 900,
              color: EP01_PALETTE.ink,
              fontFamily: EP01_FONT_FAMILY,
              flexShrink: 0,
            }}
          >
            전송
          </div>
        </div>
      ) : null}
    </div>
  );
};
