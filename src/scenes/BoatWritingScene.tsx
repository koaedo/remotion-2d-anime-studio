import type React from "react";
import { AbsoluteFill, Easing, Sequence, interpolate, useCurrentFrame } from "remotion";
import { GeneralHead, GeneralTorso } from "../components/GeneralCharacter";
import { KoreanSubtitle } from "../components/KoreanSubtitle";
import { PALETTE, STROKE } from "../styles/theme";
import { CartoonArmSleeve, solveArmIK } from "../utils/ik";

const STARS = [
  { x: 420, y: 115, r: 4, phase: 0.2 },
  { x: 640, y: 85, r: 3.5, phase: 1.4 },
  { x: 960, y: 65, r: 4.5, phase: 2.6 },
  { x: 1290, y: 90, r: 3.5, phase: 0.9 },
  { x: 1510, y: 135, r: 4, phase: 3.1 },
  { x: 1745, y: 115, r: 4, phase: 1.9 },
  { x: 1820, y: 215, r: 3, phase: 2.3 },
] as const;

/**
 * 장면 1 (144 frames / 4.8초):
 * 깊은 밤 판옥선 위에서 조선시대 장군이 벼루에 먹을 찍어 한지 일기에 붓글씨를 쓰는 장면.
 */
export const BoatWritingScene: React.FC = () => {
  const frame = useCurrentFrame();

  // 배와 바다의 완만한 흔들림
  const boatSwayDeg = Math.sin(frame / 20) * 0.9;
  const boatBobY = Math.sin(frame / 16) * 3.5;
  const waveShift1 = Math.sin(frame / 22) * 26;
  const waveShift2 = Math.cos(frame / 18) * 32;

  // 장군의 호흡과 미세한 상체 흔들림
  const bodySwayDeg = Math.sin(frame / 14) * 1.4;
  const breathY = Math.sin(frame / 11) * 2.5;
  const plumeSwingDeg = Math.sin((frame - 5) / 14) * 5.5;

  // 호롱불 불꽃 흔들림
  const flameTilt = Math.sin(frame * 0.45) * 6;
  const flameScaleY = 1 + Math.sin(frame * 0.6) * 0.08;

  // 벼루 먹물 파문 (12~26f)
  const inkRippleScale = interpolate(frame, [12, 26], [0.2, 1.5], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const inkRippleOpacity = interpolate(frame, [12, 16, 26], [0, 0.85, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // 붓글씨 먹선 진행도
  const stroke1DashOffset = interpolate(frame, [30, 74], [95, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const stroke2DashOffset = interpolate(frame, [108, 143], [95, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // 붓글씨 획을 그을 때만 발생하는 미세 좌우 손 떨림
  const writingWeight1 = interpolate(frame, [30, 35, 69, 74], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const writingWeight2 = interpolate(frame, [108, 113, 138, 143], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const brushWiggleX =
    Math.sin(frame * 1.15) * 4.2 * Math.max(writingWeight1, writingWeight2);

  // 오른팔(화면 왼쪽) 손 타깃 좌표: 벼루 찍기 -> 첫째 줄 쓰기 -> 잠시 멈춤 -> 둘째 줄 쓰기
  const handRBaseX = interpolate(
    frame,
    [0, 14, 20, 30, 74, 86, 98, 108, 143],
    [850, 722, 732, 905, 905, 928, 944, 958, 958],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.bezier(0.37, 0, 0.63, 1),
    }
  );
  const handRBaseY = interpolate(
    frame,
    [0, 14, 20, 30, 74, 86, 98, 108, 143],
    [690, 712, 672, 696, 748, 668, 674, 696, 748],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.bezier(0.37, 0, 0.63, 1),
    }
  );

  // 어깨 좌표 (몸통 y=540 기준 어깨 높이) 및 2-관절 IK 풀이
  const shoulderR = {
    x: 858 + bodySwayDeg * 0.8,
    y: 562 + breathY,
  };
  const shoulderL = {
    x: 1062 + bodySwayDeg * 0.8,
    y: 562 + breathY,
  };

  const armR = solveArmIK(
    shoulderR,
    { x: handRBaseX + brushWiggleX, y: handRBaseY },
    134,
    128,
    [-1, 0.25]
  );
  const armL = solveArmIK(
    shoulderL,
    { x: 1084, y: 720 + breathY * 0.4 },
    134,
    128,
    [1, 0.25]
  );

  // 고개 움직임과 시선 패럴랙스 (headY=436 -> 턱(520)이 목 기둥(540-88=452)에 자연스럽게 연결)
  const headRotateDeg = interpolate(
    frame,
    [0, 20, 30, 74, 86, 98, 108, 143],
    [2, 3, 5, 5.5, -2, -1, 4.5, 5],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const lookX = interpolate(
    frame,
    [0, 20, 30, 74, 86, 98, 108, 143],
    [-4, -6, -2, -2, 6, 5, 2, 2],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const lookY = interpolate(
    frame,
    [0, 20, 30, 74, 86, 98, 108, 143],
    [10, 11, 13, 13, 1, 2, 12, 13],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // 자연스러운 비대칭 눈 깜빡임 2회 (38~44f, 82~88f)
  const blink1 = interpolate(frame, [38, 41, 44], [0, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const blink2 = interpolate(frame, [82, 85, 88], [0, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const blinkProgress = Math.max(blink1, blink2);

  return (
    <AbsoluteFill style={{ backgroundColor: PALETTE.nightSkyTop }}>
      <svg
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
        style={{ display: "block" }}
      >
        <defs>
          <linearGradient id="nightSkyGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={PALETTE.nightSkyTop} />
            <stop offset="100%" stopColor={PALETTE.nightSkyBottom} />
          </linearGradient>
        </defs>

        {/* 밤하늘 */}
        <rect x={0} y={0} width={1920} height={740} fill="url(#nightSkyGrad)" />

        {/* 은은히 반짝이는 별 */}
        {STARS.map((star, idx) => (
          <circle
            key={idx}
            cx={star.x}
            cy={star.y}
            r={star.r}
            fill={PALETTE.moonYellow}
            opacity={0.45 + 0.45 * Math.sin(frame / 14 + star.phase)}
          />
        ))}

        {/* 좌상단 온전히 보이는 보름달 */}
        <circle
          cx={175}
          cy={165}
          r={108}
          fill={PALETTE.moonYellow}
          opacity={0.14}
        />
        <circle
          cx={175}
          cy={165}
          r={72}
          fill={PALETTE.moonYellow}
          stroke={PALETTE.ink}
          strokeWidth={STROKE.outer}
        />

        {/* 뒤쪽 밤바다 물결 */}
        <path
          d={`M ${-80 + waveShift1} 650 Q 180 622 440 650 T 960 650 T 1480 650 T 2040 650 L 2040 1080 L -80 1080 Z`}
          fill={PALETTE.seaDark}
          stroke={PALETTE.ink}
          strokeWidth={STROKE.outer}
        />
        <path
          d={`M ${-100 + waveShift2} 710 Q 170 682 440 710 T 980 710 T 1520 710 T 2060 710 L 2060 1080 L -100 1080 Z`}
          fill={PALETTE.seaMid}
          stroke={PALETTE.ink}
          strokeWidth={STROKE.outer}
        />

        {/* 판옥선 선체 & 목조 선실 전체 */}
        <g
          transform={`translate(0, ${boatBobY}) rotate(${boatSwayDeg}, 960, 900)`}
        >
          {/* 갑판 바깥 뱃전 */}
          <path
            d="M 110 730 L 1810 730 L 1730 1060 L 190 1060 Z"
            fill={PALETTE.woodDark}
            stroke={PALETTE.ink}
            strokeWidth={STROKE.outer}
            strokeLinejoin="round"
          />

          {/* 뒤쪽 목조 선실 벽 & 전통 격자 창호문 */}
          <rect
            x={330}
            y={120}
            width={1260}
            height={630}
            fill={PALETTE.woodMain}
            stroke={PALETTE.ink}
            strokeWidth={STROKE.outer}
          />
          <path
            d="M 240 140 Q 960 72 1680 140 L 1640 205 Q 960 154 280 205 Z"
            fill={PALETTE.woodDark}
            stroke={PALETTE.ink}
            strokeWidth={STROKE.outer}
            strokeLinejoin="round"
          />

          {/* 좌우 한지 격자 창호문 */}
          {[430, 1250].map((winX, idx) => (
            <g key={idx}>
              <rect
                x={winX}
                y={260}
                width={240}
                height={330}
                rx={6}
                fill={PALETTE.hanjiGlow}
                stroke={PALETTE.ink}
                strokeWidth={STROKE.outer}
              />
              <line x1={winX + 80} y1={260} x2={winX + 80} y2={590} stroke={PALETTE.woodDark} strokeWidth={6} />
              <line x1={winX + 160} y1={260} x2={winX + 160} y2={590} stroke={PALETTE.woodDark} strokeWidth={6} />
              <line x1={winX} y1={370} x2={winX + 240} y2={370} stroke={PALETTE.woodDark} strokeWidth={6} />
              <line x1={winX} y1={480} x2={winX + 240} y2={480} stroke={PALETTE.woodDark} strokeWidth={6} />
            </g>
          ))}

          {/* 목조 기둥 */}
          <rect x={330} y={195} width={44} height={560} fill={PALETTE.woodDark} stroke={PALETTE.ink} strokeWidth={STROKE.outer} />
          <rect x={1546} y={195} width={44} height={560} fill={PALETTE.woodDark} stroke={PALETTE.ink} strokeWidth={STROKE.outer} />

          {/* 선실 마루 바닥 */}
          <rect x={180} y={745} width={1560} height={335} fill={PALETTE.woodLight} stroke={PALETTE.ink} strokeWidth={STROKE.outer} />
          {[835, 925, 1015].map((plankY) => (
            <line key={plankY} x1={190} y1={plankY} x2={1730} y2={plankY} stroke={PALETTE.woodDark} strokeWidth={4} />
          ))}

          {/* 장군 캐릭터 (2-패스 실루엣 합치기로 어깨가 한 몸처럼 자연스럽게 연결) */}
          <g>
            {/* 패스 1: 몸통 + 양팔 통합 검은 외곽선 */}
            <GeneralTorso
              variant="boat-armor"
              x={960}
              y={540 + breathY}
              swayDeg={bodySwayDeg}
              renderPart="silhouette"
            />
            <CartoonArmSleeve
              shoulder={shoulderL}
              elbow={armL.elbow}
              hand={armL.hand}
              sleeveColor={PALETTE.armorRed}
              cuffColor={PALETTE.armorNavy}
              cuffTrimColor={PALETTE.gold}
              thickness={46}
              renderPart="silhouette"
            />
            <CartoonArmSleeve
              shoulder={shoulderR}
              elbow={armR.elbow}
              hand={armR.hand}
              sleeveColor={PALETTE.armorRed}
              cuffColor={PALETTE.armorNavy}
              cuffTrimColor={PALETTE.gold}
              thickness={46}
              renderPart="silhouette"
            />

            {/* 패스 2: 양팔 채색 -> 몸통 채색(견갑이 어깨를 감쌈) */}
            <CartoonArmSleeve
              shoulder={shoulderL}
              elbow={armL.elbow}
              hand={armL.hand}
              sleeveColor={PALETTE.armorRed}
              cuffColor={PALETTE.armorNavy}
              cuffTrimColor={PALETTE.gold}
              thickness={46}
              renderPart="fill"
            />
            <CartoonArmSleeve
              shoulder={shoulderR}
              elbow={armR.elbow}
              hand={armR.hand}
              sleeveColor={PALETTE.armorRed}
              cuffColor={PALETTE.armorNavy}
              cuffTrimColor={PALETTE.gold}
              thickness={46}
              renderPart="fill"
            />
            <GeneralTorso
              variant="boat-armor"
              x={960}
              y={540 + breathY}
              swayDeg={bodySwayDeg}
              renderPart="fill"
            />

            {/* 장군 얼굴 및 투구 */}
            <GeneralHead
              variant="boat-armor"
              x={960 + bodySwayDeg * 1.4}
              y={436 + breathY}
              headRotateDeg={headRotateDeg}
              lookX={lookX}
              lookY={lookY}
              blinkProgress={blinkProgress}
              browAngleDeg={7}
              plumeSwingDeg={plumeSwingDeg}
            />
          </g>

          {/* 조선 전통 목조 서안(책상) */}
          <g>
            <rect x={605} y={782} width={48} height={115} rx={8} fill={PALETTE.woodDark} stroke={PALETTE.ink} strokeWidth={STROKE.outer} />
            <rect x={1267} y={782} width={48} height={115} rx={8} fill={PALETTE.woodDark} stroke={PALETTE.ink} strokeWidth={STROKE.outer} />
            <rect x={640} y={812} width={640} height={26} fill={PALETTE.woodMain} stroke={PALETTE.ink} strokeWidth={STROKE.inner} />
            <rect x={555} y={740} width={810} height={54} rx={10} fill={PALETTE.woodMain} stroke={PALETTE.ink} strokeWidth={STROKE.outer} />
            <polygon points="585,698 1335,698 1370,750 550,750" fill={PALETTE.woodLight} stroke={PALETTE.ink} strokeWidth={STROKE.outer} strokeLinejoin="round" />
          </g>

          {/* 서안 위 소품: 검은 벼루, 한지 두루마리, 호롱불 */}
          <g>
            <rect x={682} y={712} width={92} height={52} rx={14} fill={PALETTE.inkStone} stroke={PALETTE.ink} strokeWidth={STROKE.inner} />
            <ellipse cx={734} cy={736} rx={24} ry={12} fill={PALETTE.inkPool} stroke={PALETTE.ink} strokeWidth={2.5} />
            {inkRippleOpacity > 0.01 ? (
              <ellipse
                cx={734}
                cy={736}
                rx={16 * inkRippleScale}
                ry={8 * inkRippleScale}
                fill="none"
                stroke={PALETTE.hanjiGlow}
                strokeWidth={2.5}
                opacity={inkRippleOpacity}
              />
            ) : null}

            <rect x={812} y={704} width={326} height={82} rx={6} fill={PALETTE.hanji} stroke={PALETTE.ink} strokeWidth={STROKE.inner} />
            <rect x={798} y={698} width={18} height={94} rx={8} fill={PALETTE.woodDark} stroke={PALETTE.ink} strokeWidth={STROKE.inner} />
            <rect x={1134} y={698} width={18} height={94} rx={8} fill={PALETTE.woodDark} stroke={PALETTE.ink} strokeWidth={STROKE.inner} />
            <line x1={875} y1={708} x2={875} y2={782} stroke="#E5D8B8" strokeWidth={2.5} />
            <line x1={1025} y1={708} x2={1025} y2={782} stroke="#E5D8B8" strokeWidth={2.5} />

            <path
              d="M 917 720 Q 911 731 920 740 T 914 758 Q 921 766 917 773"
              fill="none"
              stroke={PALETTE.ink}
              strokeWidth={5}
              strokeLinecap="round"
              strokeDasharray={95}
              strokeDashoffset={stroke1DashOffset}
            />
            <path
              d="M 970 720 Q 976 731 966 741 T 972 758 Q 967 766 970 773"
              fill="none"
              stroke={PALETTE.ink}
              strokeWidth={5}
              strokeLinecap="round"
              strokeDasharray={95}
              strokeDashoffset={stroke2DashOffset}
            />

            {/* 전통 나무 호롱불 / 촛대 */}
            <g transform="translate(1245, 725)">
              <ellipse
                cx={0}
                cy={-82}
                rx={56}
                ry={56}
                fill={PALETTE.flameInner}
                opacity={0.18 + Math.sin(frame * 0.4) * 0.04}
              />
              <ellipse cx={0} cy={12} rx={32} ry={10} fill={PALETTE.woodDark} stroke={PALETTE.ink} strokeWidth={STROKE.inner} />
              <rect x={-8} y={-48} width={16} height={60} fill={PALETTE.woodDark} stroke={PALETTE.ink} strokeWidth={STROKE.inner} />
              <rect x={-11} y={-72} width={22} height={30} rx={4} fill={PALETTE.hanji} stroke={PALETTE.ink} strokeWidth={3.5} />
              <g transform={`translate(0, -76) rotate(${flameTilt}) scale(1, ${flameScaleY})`}>
                <path
                  d="M 0 0 C -14 -14, -10 -34, 0 -42 C 10 -34, 14 -14, 0 0 Z"
                  fill={PALETTE.flameOuter}
                  stroke={PALETTE.ink}
                  strokeWidth={3.5}
                  strokeLinejoin="round"
                />
                <path d="M 0 -4 C -6 -12, -5 -22, 0 -27 C 5 -22, 6 -12, 0 -4 Z" fill={PALETTE.flameInner} />
              </g>
            </g>
          </g>

          {/* 왼손 (한지 오른쪽 끝을 가볍게 짚음) */}
          <circle
            cx={armL.hand.x}
            cy={armL.hand.y}
            r={18}
            fill={PALETTE.faceWhite}
            stroke={PALETTE.ink}
            strokeWidth={STROKE.outer}
          />

          {/* 오른손 주먹 & 대나무 붓 */}
          <g transform={`translate(${armR.hand.x}, ${armR.hand.y})`}>
            <line x1={-10} y1={-44} x2={10} y2={14} stroke={PALETTE.woodLight} strokeWidth={11} strokeLinecap="round" />
            <line x1={-10} y1={-44} x2={10} y2={14} stroke={PALETTE.ink} strokeWidth={4} strokeLinecap="round" />
            <path d="M 5 11 L 15 9 L 12 24 Z" fill={PALETTE.ink} stroke={PALETTE.ink} strokeWidth={2.5} strokeLinejoin="round" />
            <circle cx={0} cy={0} r={18} fill={PALETTE.faceWhite} stroke={PALETTE.ink} strokeWidth={STROKE.outer} />
          </g>
        </g>

        {/* 앞쪽 출렁이는 밤바다 */}
        <path
          d={`M ${-90 - waveShift1 * 0.7} 990 Q 190 960 470 990 T 1030 990 T 1590 990 T 2100 990 L 2100 1080 L -90 1080 Z`}
          fill={PALETTE.seaDark}
          stroke={PALETTE.ink}
          strokeWidth={STROKE.outer}
        />
      </svg>

      {/* 한국어 교육용 자막 */}
      <Sequence from={6} durationInFrames={64}>
        <KoreanSubtitle text="깊은 밤, 배 위에서 홀로 붓을 든 장군" />
      </Sequence>
      <Sequence from={74} durationInFrames={64}>
        <KoreanSubtitle text="바다의 기록을 한 글자씩 일기에 남깁니다." />
      </Sequence>
    </AbsoluteFill>
  );
};
