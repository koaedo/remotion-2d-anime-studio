import type React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { SceneAudioTrack, type SfxEvent } from "../audio/SceneAudioTrack";
import {
  ShopCounterForeground,
  TimeShopInteriorBackground,
} from "../backgrounds/TimeShopInteriorBackground";
import { ClerkCharacter } from "../characters/ClerkCharacter";
import { KittenCharacter } from "../characters/KittenCharacter";
import { MinsuCharacter } from "../characters/MinsuCharacter";
import { VOICE_DATA } from "../config/audioGeneratedData";
import { ReceiptPrinterProp } from "../props/ReceiptPrinterProp";
import { getSceneByNumber } from "../config/timeline";
import { getAutoBlink, getMouthOpenAtFrame } from "../rig/ik2d";
import { snapSpring } from "../rig/motion";
import { EP01_HEIGHT, EP01_PALETTE, EP01_STROKE, EP01_WIDTH } from "../theme";
import { CameraRig, ComicSfxBadge } from "../ui/ComicEffects";
import { EpisodeSubtitleOverlay } from "../ui/EpisodeSubtitleOverlay";
import { OverShoulderMinsu } from "../ui/OverShoulderForegrounds";

const SCENE = getSceneByNumber(8);

const SFX_EVENTS: readonly SfxEvent[] = [
  { id: "s08_bgm_warm", src: "ep01/sfx/bgm_warm_choice.mp3", from: 0, durationInFrames: 360, volume: 0.28, loop: true },
  {
    id: "s08_lick",
    src: VOICE_DATA.s08_cat_lick.file,
    from: 92,
    durationInFrames: VOICE_DATA.s08_cat_lick.durationFrames,
    volume: 0.92,
  },
  { id: "s08_sparkle", src: "ep01/sfx/warm_sparkle.mp3", from: 272, durationInFrames: 55, volume: 0.56 },
];

/**
 * SCENE 08 (V3):
 * 차가운 기억에서 황금빛 온기로 매치컷 전환 + 손 핥기/쓰다듬기 촉각 클로즈업 + 느린 돌리인 미소 + 직원의 깜빡임 미소.
 * Cut 1 (0..80): 회상 직후 푸른빛->금빛 매치컷, 고양이를 안아 올리는 민수
 * Cut 2 (80..146): 쓰다듬는 엄지·손바닥에 볼 부비며 핥는 고양이 매크로 인서트
 * Cut 3 (146..264): 느린 돌리인 민수 미소 클로즈업 ("없던 일로 하긴 싫다")
 * Cut 4 (264..312): 민수 OTS 고개 끄덕임 -> 영수증 황금 입자 소멸 ("환불 안 할게요.")
 * Cut 5 (312..360): 직원 클로즈업 — 천천히 눈 감았다 뜨며 의미심장한 미소
 */
export const Scene08: React.FC = () => {
  const frame = useCurrentFrame();
  const minsuMouth = getMouthOpenAtFrame(frame, SCENE.cues, "minsu");
  const minsuBlink = getAutoBlink(frame, "s08-minsu", 95);
  const catBlink = getAutoBlink(frame, "s08-cat", 108);

  const isCut1 = frame < 80;
  const isCut2 = frame >= 80 && frame < 146;
  const isCut3 = frame >= 146 && frame < 264;
  const isCut4 = frame >= 264 && frame < 312;
  const isCut5 = frame >= 312;

  const coldOverlayOpacity = interpolate(frame, [0, 18], [0.46, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const warmth = interpolate(frame, [0, 58], [0.35, 1.0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const lickProgress =
    isCut2
      ? interpolate(frame, [92, 108, 128, 142], [0, 1, 1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;

  const heartPop = snapSpring(frame, 102, 30, "bouncy");
  const thumbStroke = Math.sin((frame - 80) * 0.22) * 14;

  const cameraZoom = isCut1
    ? interpolate(frame, [0, 80], [1.0, 1.07], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : isCut2
      ? interpolate(frame, [80, 146], [1.0, 1.09], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : isCut3
        ? interpolate(frame, [146, 264], [1.02, 1.16], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.out(Easing.cubic),
          })
        : isCut5
          ? interpolate(frame, [312, 360], [1.02, 1.11], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })
          : 1.0;

  // 직원: 322~333f 눈을 한 번 지그시 감았다가 332f부터 온화한 미소로 전환
  const clerkCut5Blink = isCut5
    ? interpolate(frame, [321, 326, 333], [0, 1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : getAutoBlink(frame, "s08-clerk", 285);

  return (
    <AbsoluteFill style={{ backgroundColor: "#261812" }}>
      <CameraRig frame={frame} zoom={cameraZoom}>
        {!isCut2 ? (
          <TimeShopInteriorBackground
            frame={frame}
            warmth={warmth}
            showSign={false}
            showWoodFloor={false}
          />
        ) : null}

        {/* Cut 1: 매치컷 — 고양이를 다정히 감싸 안은 민수 */}
        {isCut1 ? (
          <>
            <svg
              width={EP01_WIDTH}
              height={EP01_HEIGHT}
              viewBox={`0 0 ${EP01_WIDTH} ${EP01_HEIGHT}`}
              style={{ position: "absolute", inset: 0 }}
            >
              <MinsuCharacter
                x={540}
                y={1210}
                scale={2.15}
                expression="relieved"
                mouthOpen={minsuMouth}
                blinkProgress={minsuBlink}
                headTiltDeg={interpolate(frame, [0, 70], [-4, 6], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                })}
                holdKitten={{
                  mood: "cozy",
                  blinkProgress: 1,
                  tailPhase: frame * 0.16,
                }}
              />
            </svg>
            {coldOverlayOpacity > 0.01 ? (
              <AbsoluteFill
                style={{
                  backgroundColor: "#0F172A",
                  opacity: coldOverlayOpacity,
                  pointerEvents: "none",
                }}
              />
            ) : null}
          </>
        ) : null}

        {/* Cut 2: 촉각 매크로 인서트 — 쓰다듬는 손길에 볼을 부비며 핥는 고양이 */}
        {isCut2 ? (
          <>
            <AbsoluteFill
              style={{
                background:
                  "linear-gradient(180deg, #3D2315 0%, #63341A 55%, #2C1A11 100%)",
                pointerEvents: "none",
              }}
            />
            <svg
              width={EP01_WIDTH}
              height={EP01_HEIGHT}
              viewBox={`0 0 ${EP01_WIDTH} ${EP01_HEIGHT}`}
              style={{ position: "absolute", inset: 0 }}
            >
              {/* 배경 따뜻한 빛방울 */}
              <circle cx={490} cy={880} r={340} fill="#FBBF24" opacity={0.18} />

              {/* 뒤편 받치고 있는 회색 소매 팔뚝 + 따뜻한 손바닥 (좌측 화면 밖까지 연결) */}
              <path
                d="M -60 1190 L 145 1175 L 158 1390 L -60 1385 Z"
                fill={EP01_PALETTE.minsuHoodie}
                stroke={EP01_PALETTE.ink}
                strokeWidth={EP01_STROKE.outer}
              />
              <rect
                x={128}
                y={1172}
                width={38}
                height={220}
                rx={12}
                fill={EP01_PALETTE.minsuHoodieShadow}
                stroke={EP01_PALETTE.ink}
                strokeWidth={EP01_STROKE.inner}
              />
              <path
                d="M 164 1185 C 295 1140, 475 1165, 560 1235 C 605 1272, 575 1378, 420 1388 L 160 1375 Z"
                fill={EP01_PALETTE.minsuSkinShadow}
                stroke={EP01_PALETTE.ink}
                strokeWidth={EP01_STROKE.outer}
                strokeLinejoin="round"
              />

              {/* 아기 고양이 확대 클로즈업 (민수 엄지 쪽으로 고개를 기울임) */}
              <KittenCharacter
                x={445}
                y={990}
                scale={3.75}
                mood="happy-lick"
                headTiltDeg={interpolate(frame, [82, 114], [4, 15], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                })}
                lickProgress={lickProgress}
                blinkProgress={catBlink}
                tailPhase={frame * 0.25}
              />

              {/* 귀 뒤·볼을 부드럽게 쓰다듬는 민수의 오른손 & 엄지 */}
              <g transform={`translate(${660 + thumbStroke * 0.45}, ${890 + thumbStroke}) rotate(-16)`}>
                <path
                  d="M 420 340 L 40 70 C 10 42, -32 10, -45 -22 C -58 -52, -16 -72, 10 -42 C 30 -18, 62 12, 92 18 C 122 -14, 175 18, 200 72 L 460 245 Z"
                  fill={EP01_PALETTE.minsuSkin}
                  stroke={EP01_PALETTE.ink}
                  strokeWidth={EP01_STROKE.outer + 1}
                  strokeLinejoin="round"
                />
                <path
                  d="M -28 -36 Q -12 -46 2 -32"
                  fill="none"
                  stroke={EP01_PALETTE.ink}
                  strokeWidth={4}
                  strokeLinecap="round"
                />
              </g>
              {/* 작은 분홍 하트 */}
              {frame >= 104 ? (
                <path
                  d="M 300 700 C 300 680, 272 674, 266 694 C 260 714, 290 732, 300 744 C 310 732, 340 714, 334 694 C 328 674, 300 680, 300 700 Z"
                  fill="#FDA4AF"
                  stroke={EP01_PALETTE.ink}
                  strokeWidth={4}
                  opacity={interpolate(frame, [104, 116], [0, 0.95], {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                  })}
                />
              ) : null}
            </svg>
            {frame >= 100 ? (
              <ComicSfxBadge
                text="골골~"
                x={765}
                y={650}
                color="#FDE68A"
                rotateDeg={8}
                scale={interpolate(heartPop, [0, 1], [0.5, 1])}
                fontSize={72}
              />
            ) : null}
          </>
        ) : null}

        {/* Cut 3: 느린 돌리인 — 따뜻한 미소를 짓는 민수 */}
        {isCut3 ? (
          <svg
            width={EP01_WIDTH}
            height={EP01_HEIGHT}
            viewBox={`0 0 ${EP01_WIDTH} ${EP01_HEIGHT}`}
            style={{ position: "absolute", inset: 0 }}
          >
            <MinsuCharacter
              x={540}
              y={1225}
              scale={2.28}
              expression="warm-smile"
              mouthOpen={minsuMouth}
              blinkProgress={minsuBlink}
              headTiltDeg={5}
              holdKitten={{
                mood: "happy-lick",
                tailPhase: frame * 0.28,
                blinkProgress: catBlink,
              }}
            />
          </svg>
        ) : null}

        {/* Cut 4: 민수 OTS 고개 끄덕임 + 황금 빛으로 사라지는 영수증 ("환불 안 할게요.") */}
        {isCut4 ? (
          <>
            <svg
              width={EP01_WIDTH}
              height={EP01_HEIGHT}
              viewBox={`0 0 ${EP01_WIDTH} ${EP01_HEIGHT}`}
              style={{ position: "absolute", inset: 0 }}
            >
              <ClerkCharacter
                x={615}
                y={1140}
                scale={1.84}
                expression="deadpan"
                blinkProgress={clerkCut5Blink}
                lookX={-6}
              />
            </svg>
            <ShopCounterForeground topY={1295} />
            <svg
              width={EP01_WIDTH}
              height={EP01_HEIGHT}
              viewBox={`0 0 ${EP01_WIDTH} ${EP01_HEIGHT}`}
              style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
            >
              <ReceiptPrinterProp
                x={875}
                y={1285}
                scale={1.08}
                printProgress={1}
                dissolveProgress={interpolate(frame, [272, 312], [0, 0.92], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                })}
                frame={frame}
              />
              <OverShoulderMinsu
                side="left"
                holdingKitten
                breathOffset={Math.sin(frame * 0.08) * 3}
                nodOffsetY={interpolate(frame, [268, 282, 298], [0, 26, 0], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                })}
              />
            </svg>
          </>
        ) : null}

        {/* Cut 5: 직원 클로즈업 — 지그시 눈 감았다 뜨며 의미심장한 미소 */}
        {isCut5 ? (
          <svg
            width={EP01_WIDTH}
            height={EP01_HEIGHT}
            viewBox={`0 0 ${EP01_WIDTH} ${EP01_HEIGHT}`}
            style={{ position: "absolute", inset: 0 }}
          >
            <circle cx={540} cy={760} r={420} fill="#FBBF24" opacity={0.14} />
            {[0, 1, 2, 3, 4, 5, 6].map((gi) => {
              const gx = 160 + gi * 126;
              const gy = 1320 - ((frame - 312) * (4 + (gi % 3)) + gi * 95);
              return (
                <circle
                  key={gi}
                  cx={gx}
                  cy={gy}
                  r={6 + (gi % 2) * 3}
                  fill="#FDE68A"
                  opacity={0.55}
                />
              );
            })}
            <ClerkCharacter
              x={540}
              y={1210}
              scale={2.48}
              expression={frame >= 332 ? "meaningful-smile" : "deadpan"}
              blinkProgress={clerkCut5Blink}
              headTiltDeg={frame >= 332 ? -3 : 0}
              lookX={0}
            />
          </svg>
        ) : null}
      </CameraRig>

      <EpisodeSubtitleOverlay sceneFrame={frame} cues={SCENE.cues} />
      <SceneAudioTrack cues={SCENE.cues} sfxEvents={SFX_EVENTS} />
    </AbsoluteFill>
  );
};
