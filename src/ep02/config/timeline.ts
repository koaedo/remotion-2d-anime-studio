import { VOICE_DATA_EP02 } from "./audioGeneratedData";

export type Ep02Speaker = "minsu" | "narrator" | "action";

export type Ep02Cue = {
  readonly id: string;
  readonly startFrame: number;
  readonly durationInFrames: number;
  readonly speaker: Ep02Speaker;
  readonly text: string;
  readonly voiceId?: keyof typeof VOICE_DATA_EP02;
};

export type Ep02SceneConfig = {
  readonly sceneNumber: number;
  readonly id: string;
  readonly actTitle: string;
  readonly startFrame: number;
  readonly durationInFrames: number;
  readonly cues: readonly Ep02Cue[];
};

const vf = (voiceId: string, fallback: number): number =>
  VOICE_DATA_EP02[voiceId]?.durationFrames ?? fallback;

export const EP02_SCENES: readonly Ep02SceneConfig[] = [
  {
    sceneNumber: 1,
    id: "Ep02Scene01",
    actTitle: "1막 · 피식 웃음 — 새벽 2시, 탭 42개",
    startFrame: 0,
    durationInFrames: 356,
    cues: [
      {
        id: "e02_s01_c1",
        startFrame: 12,
        durationInFrames: vf("e02_s01_minsu_01", 174),
        speaker: "minsu",
        text: "좋아, 오늘 안에 유튜브 첫 영상… 아니, 블로그부터 쓸까?",
        voiceId: "e02_s01_minsu_01",
      },
      {
        id: "e02_s01_c2",
        startFrame: 196,
        durationInFrames: vf("e02_s01_minsu_02", 146),
        speaker: "minsu",
        text: "잠깐, 인트로는 숏폼이 낫나? 툴 비교만 보고 정하자!",
        voiceId: "e02_s01_minsu_02",
      },
    ],
  },
  {
    sceneNumber: 2,
    id: "Ep02Scene02",
    actTitle: "1막 · 피식 웃음 — 준비만 5시간째",
    startFrame: 356,
    durationInFrames: 332,
    cues: [
      {
        id: "e02_s02_c1",
        startFrame: 12,
        durationInFrames: vf("e02_s02_narr_01", 114),
        speaker: "narrator",
        text: "다섯 시간째, 그가 고른 건 썸네일 폰트 2번이었습니다.",
        voiceId: "e02_s02_narr_01",
      },
      {
        id: "e02_s02_c2",
        startFrame: 142,
        durationInFrames: vf("e02_s02_minsu_01", 175),
        speaker: "minsu",
        text: "아… 눈 아파. 내일부터 진짜 시작해야지.",
        voiceId: "e02_s02_minsu_01",
      },
    ],
  },
  {
    sceneNumber: 3,
    id: "Ep02Scene03",
    actTitle: "2막 · 뜨끔한 팩트폭격 — 준비 중독",
    startFrame: 688,
    durationInFrames: 246,
    cues: [
      {
        id: "e02_s03_c1",
        startFrame: 12,
        durationInFrames: vf("e02_s03_narr_01", 79),
        speaker: "narrator",
        text: "우리는 실패할까 봐 미루는 게 아닙니다.",
        voiceId: "e02_s03_narr_01",
      },
      {
        id: "e02_s03_c2",
        startFrame: 102,
        durationInFrames: vf("e02_s03_narr_02", 128),
        speaker: "narrator",
        text: "더 나은 선택지가 있을까 봐, 아무것도 못 고르고 있을 뿐이죠.",
        voiceId: "e02_s03_narr_02",
      },
    ],
  },
  {
    sceneNumber: 4,
    id: "Ep02Scene04",
    actTitle: "2막 · 뜨끔한 팩트폭격 — 잼 24개 실험",
    startFrame: 934,
    durationInFrames: 352,
    cues: [
      {
        id: "e02_s04_c1",
        startFrame: 10,
        durationInFrames: vf("e02_s04_narr_01", 208),
        speaker: "narrator",
        text: "잼이 여섯 개일 땐 30%가 샀지만, 스물네 개를 깔아주자 구매율은 3%로 뚝 떨어졌습니다.",
        voiceId: "e02_s04_narr_01",
      },
      {
        id: "e02_s04_c2",
        startFrame: 232,
        durationInFrames: vf("e02_s04_minsu_01", 107),
        speaker: "minsu",
        text: "어… 이거 완전 내 폴더 얘기잖아?",
        voiceId: "e02_s04_minsu_01",
      },
    ],
  },
  {
    sceneNumber: 5,
    id: "Ep02Scene05",
    actTitle: "3막 · 신기한 지식 — 1985 마리오의 제약",
    startFrame: 1286,
    durationInFrames: 370,
    cues: [
      {
        id: "e02_s05_c1",
        startFrame: 10,
        durationInFrames: vf("e02_s05_narr_01", 131),
        speaker: "narrator",
        text: "신기하게도, 대작들은 오히려 선택지가 없을 때 탄생했습니다.",
        voiceId: "e02_s05_narr_01",
      },
      {
        id: "e02_s05_c2",
        startFrame: 154,
        durationInFrames: vf("e02_s05_narr_02", 201),
        speaker: "narrator",
        text: "1985년 마리오는 도트 칸이 너무 부족해, 입 대신 콧수염을, 머리카락 대신 모자를 씌웠죠.",
        voiceId: "e02_s05_narr_02",
      },
    ],
  },
  {
    sceneNumber: 6,
    id: "Ep02Scene06",
    actTitle: "3막 · 신기한 지식 — 1975 죠스의 2음",
    startFrame: 1656,
    durationInFrames: 360,
    cues: [
      {
        id: "e02_s06_c1",
        startFrame: 12,
        durationInFrames: vf("e02_s06_narr_01", 216),
        speaker: "narrator",
        text: "영화 죠스의 상어 로봇이 고장 나지 않았다면, 등 지느러미와 2음짜리 공포 음악도 없었을 겁니다.",
        voiceId: "e02_s06_narr_01",
      },
      {
        id: "e02_s06_c2",
        startFrame: 240,
        durationInFrames: vf("e02_s06_minsu_01", 107),
        speaker: "minsu",
        text: "와… 부족해서 뺀 게 오히려 시그니처가 됐네?",
        voiceId: "e02_s06_minsu_01",
      },
    ],
  },
  {
    sceneNumber: 7,
    id: "Ep02Scene07",
    actTitle: "4막 · 잔잔한 여운 — 41개의 탭을 닫다",
    startFrame: 2016,
    durationInFrames: 286,
    cues: [
      {
        id: "e02_s07_c1",
        startFrame: 12,
        durationInFrames: vf("e02_s07_narr_01", 152),
        speaker: "narrator",
        text: "완벽한 도구가 작품을 만드는 게 아니라, 지금 고른 하나가 오늘을 바꿉니다.",
        voiceId: "e02_s07_narr_01",
      },
      {
        id: "e02_s07_c2",
        startFrame: 180,
        durationInFrames: vf("e02_s07_minsu_01", 86),
        speaker: "minsu",
        text: "좋아, 오늘은 이 툴 딱 하나만 쓰자!",
        voiceId: "e02_s07_minsu_01",
      },
    ],
  },
  {
    sceneNumber: 8,
    id: "Ep02Scene08",
    actTitle: "4막 · 잔잔한 여운 — 첫 작품 완성",
    startFrame: 2302,
    durationInFrames: 278,
    cues: [
      {
        id: "e02_s08_c1",
        startFrame: 16,
        durationInFrames: vf("e02_s08_narr_01", 154),
        speaker: "narrator",
        text: "고민은 선택지를 늘리지만, 삶은 결국 단 하나의 실행으로 완성됩니다.",
        voiceId: "e02_s08_narr_01",
      },
      {
        id: "e02_s08_cookie",
        startFrame: 176,
        durationInFrames: 98,
        speaker: "action",
        text: "(내일 또 새 AI가 나오겠지만… 일단 시작했습니다.)",
      },
    ],
  },
];

export const TOTAL_EP02_FRAMES = 2580; // 정확히 86.0초 @ 30fps

export function getEp02Scene(sceneNumber: number): Ep02SceneConfig {
  const found = EP02_SCENES.find((s) => s.sceneNumber === sceneNumber);
  if (!found) {
    throw new Error(`EP02 Scene ${sceneNumber} not found`);
  }
  return found;
}

/**
 * 씬 로컬 프레임에서 해당 화자의 VOICE_DATA_EP02 립싱크 엔벨로프(0..1)를 읽는다.
 */
export function getEp02MouthOpenAtFrame(
  sceneFrame: number,
  cues: readonly Ep02Cue[],
  speaker: Ep02Speaker
): number {
  for (const cue of cues) {
    if (cue.speaker !== speaker || !cue.voiceId) {
      continue;
    }
    const localF = Math.floor(sceneFrame - cue.startFrame);
    if (localF < 0 || localF >= cue.durationInFrames) {
      continue;
    }
    const meta = VOICE_DATA_EP02[cue.voiceId];
    if (!meta || localF >= meta.envelope.length) {
      return 0;
    }
    const raw = meta.envelope[localF] ?? 0;
    return raw < 0.08 ? 0 : Math.min(1, raw * 1.15);
  }
  return 0;
}
