import { EP01_FPS } from "../theme";
import { VOICE_DATA } from "./audioGeneratedData";

export type CueSpeaker = "minsu" | "clerk" | "cat";

export type SceneCue = {
  readonly id: string;
  readonly speaker: CueSpeaker;
  readonly speakerLabel: string;
  readonly text: string;
  readonly startFrame: number;
  readonly durationInFrames: number;
  readonly voiceId?: string;
};

export type SceneDefinition = {
  readonly id: string;
  readonly compId: string;
  readonly sceneNumber: number;
  readonly title: string;
  readonly durationInFrames: number;
  readonly startFrame: number;
  readonly representativeFrame: number;
  readonly cues: readonly SceneCue[];
};

const vf = (voiceId: string, padFrames = 8): number => {
  const entry = VOICE_DATA[voiceId];
  return entry ? entry.durationFrames + padFrames : 60;
};

type RawScene = Omit<SceneDefinition, "startFrame">;

const RAW_SCENES: readonly RawScene[] = [
  {
    id: "scene-01",
    compId: "Ep01Scene01",
    sceneNumber: 1,
    title: "밤 10시, 수상한 가게로의 질주",
    durationInFrames: 200,
    representativeFrame: 135,
    cues: [
      {
        id: "s01_c1",
        speaker: "minsu",
        speakerLabel: "민수",
        text: "저기요! 방금 보낸 카톡도 환불되나요?!",
        startFrame: 84,
        durationInFrames: vf("s01_minsu_01", 8),
        voiceId: "s01_minsu_01",
      },
    ],
  },
  {
    id: "scene-02",
    compId: "Ep01Scene02",
    sceneNumber: 2,
    title: "시간 반품점",
    durationInFrames: 260,
    representativeFrame: 205,
    cues: [
      {
        id: "s02_c1",
        speaker: "clerk",
        speakerLabel: "직원",
        text: "시간을 반품하시려고요?",
        startFrame: 12,
        durationInFrames: vf("s02_clerk_01", 8),
        voiceId: "s02_clerk_01",
      },
      {
        id: "s02_c2",
        speaker: "minsu",
        speakerLabel: "민수",
        text: "네? 시간도 반품이 돼요?",
        startFrame: 78,
        durationInFrames: vf("s02_minsu_01", 8),
        voiceId: "s02_minsu_01",
      },
      {
        id: "s02_c3",
        speaker: "clerk",
        speakerLabel: "직원",
        text: "최근 15분까지 가능합니다.",
        startFrame: 178,
        durationInFrames: vf("s02_clerk_02", 8),
        voiceId: "s02_clerk_02",
      },
    ],
  },
  {
    id: "scene-03",
    compId: "Ep01Scene03",
    sceneNumber: 3,
    title: "7분 전 회상 — 회사 단톡방 대참사",
    durationInFrames: 320,
    representativeFrame: 245,
    cues: [
      {
        id: "s03_c1",
        speaker: "minsu",
        speakerLabel: "민수",
        text: "아아악! 친구한테 보내려던 건데!!",
        startFrame: 210,
        durationInFrames: vf("s03_minsu_01", 10),
        voiceId: "s03_minsu_01",
      },
    ],
  },
  {
    id: "scene-04",
    compId: "Ep01Scene04",
    sceneNumber: 4,
    title: "시간 환불의 단 하나의 조건",
    durationInFrames: 340,
    representativeFrame: 270,
    cues: [
      {
        id: "s04_c1",
        speaker: "minsu",
        speakerLabel: "민수",
        text: "제발 15분 전으로 돌려주세요!",
        startFrame: 10,
        durationInFrames: vf("s04_minsu_01", 6),
        voiceId: "s04_minsu_01",
      },
      {
        id: "s04_c2",
        speaker: "clerk",
        speakerLabel: "직원",
        text: "가능합니다. 다만 조건이 하나 있어요.",
        startFrame: 80,
        durationInFrames: vf("s04_clerk_01", 6),
        voiceId: "s04_clerk_01",
      },
      {
        id: "s04_c3",
        speaker: "minsu",
        speakerLabel: "민수",
        text: "뭔데요?",
        startFrame: 200,
        durationInFrames: vf("s04_minsu_02", 8),
        voiceId: "s04_minsu_02",
      },
      {
        id: "s04_c4",
        speaker: "clerk",
        speakerLabel: "직원",
        text: "그동안 얻은 것은 전부 반납하셔야 합니다.",
        startFrame: 234,
        durationInFrames: vf("s04_clerk_02", 8),
        voiceId: "s04_clerk_02",
      },
    ],
  },
  {
    id: "scene-05",
    compId: "Ep01Scene05",
    sceneNumber: 5,
    title: "끝없이 출력되는 환불 영수증",
    durationInFrames: 375,
    representativeFrame: 105,
    cues: [
      {
        id: "s05_c1",
        speaker: "clerk",
        speakerLabel: "직원",
        text: "커피 한 모금, 적립 포인트 20점, 그리고…",
        startFrame: 12,
        durationInFrames: vf("s05_clerk_01", 8),
        voiceId: "s05_clerk_01",
      },
      {
        id: "s05_c2",
        speaker: "minsu",
        speakerLabel: "민수",
        text: "포인트까지 뺏어요?",
        startFrame: 145,
        durationInFrames: vf("s05_minsu_01", 8),
        voiceId: "s05_minsu_01",
      },
      {
        id: "s05_c3",
        speaker: "clerk",
        speakerLabel: "직원",
        text: "네. 감정은 환불 대상이 아니고요.",
        startFrame: 205,
        durationInFrames: vf("s05_clerk_02", 8),
        voiceId: "s05_clerk_02",
      },
    ],
  },
  {
    id: "scene-06",
    compId: "Ep01Scene06",
    sceneNumber: 6,
    title: "고양이도 반납하셔야겠네요",
    durationInFrames: 320,
    representativeFrame: 130,
    cues: [
      {
        id: "s06_c1",
        speaker: "clerk",
        speakerLabel: "직원",
        text: "저 고양이도 반납하셔야겠네요.",
        startFrame: 12,
        durationInFrames: vf("s06_clerk_01", 8),
        voiceId: "s06_clerk_01",
      },
      {
        id: "s06_c2",
        speaker: "minsu",
        speakerLabel: "민수",
        text: "얘요? 왜요?",
        startFrame: 92,
        durationInFrames: vf("s06_minsu_01", 8),
        voiceId: "s06_minsu_01",
      },
      {
        id: "s06_c3",
        speaker: "clerk",
        speakerLabel: "직원",
        text: "7분 전에 골목에서 구조하셨죠?",
        startFrame: 170,
        durationInFrames: vf("s06_clerk_02", 8),
        voiceId: "s06_clerk_02",
      },
      {
        id: "s06_c4",
        speaker: "minsu",
        speakerLabel: "민수",
        text: "그건 맞는데…",
        startFrame: 256,
        durationInFrames: vf("s06_minsu_02", 12),
        voiceId: "s06_minsu_02",
      },
    ],
  },
  {
    id: "scene-07",
    compId: "Ep01Scene07",
    sceneNumber: 7,
    title: "거꾸로 도는 시계와 빗속의 상자",
    durationInFrames: 345,
    representativeFrame: 270,
    cues: [
      {
        id: "s07_c1",
        speaker: "clerk",
        speakerLabel: "직원",
        text: "시간을 되돌리면 저 아이도 다시 그 골목에 있게 됩니다.",
        startFrame: 96,
        durationInFrames: vf("s07_clerk_01", 8),
        voiceId: "s07_clerk_01",
      },
      {
        id: "s07_c2",
        speaker: "cat",
        speakerLabel: "고양이",
        text: "야옹…",
        startFrame: 245,
        durationInFrames: vf("s07_cat_01", 18),
        voiceId: "s07_cat_01",
      },
    ],
  },
  {
    id: "scene-08",
    compId: "Ep01Scene08",
    sceneNumber: 8,
    title: "그래도 널 만난 건 취소하기 싫다",
    durationInFrames: 360,
    representativeFrame: 340,
    cues: [
      {
        id: "s08_c1",
        speaker: "minsu",
        speakerLabel: "민수",
        text: "오늘 좀 망한 날이긴 한데…",
        startFrame: 14,
        durationInFrames: vf("s08_minsu_01", 8),
        voiceId: "s08_minsu_01",
      },
      {
        id: "s08_c2",
        speaker: "minsu",
        speakerLabel: "민수",
        text: "그래도 널 만난 것까지 없던 일로 하긴 싫다.",
        startFrame: 152,
        durationInFrames: vf("s08_minsu_02", 6),
        voiceId: "s08_minsu_02",
      },
      {
        id: "s08_c3",
        speaker: "minsu",
        speakerLabel: "민수",
        text: "환불 안 할게요.",
        startFrame: 268,
        durationInFrames: vf("s08_minsu_03", 10),
        voiceId: "s08_minsu_03",
      },
    ],
  },
  {
    id: "scene-09",
    compId: "Ep01Scene09",
    sceneNumber: 9,
    title: "가게 밖, 진심을 담은 사과 메시지",
    durationInFrames: 320,
    representativeFrame: 145,
    cues: [
      {
        id: "s09_c1",
        speaker: "minsu",
        speakerLabel: "민수",
        text: "휴… 이제 진짜 끝났다.",
        startFrame: 205,
        durationInFrames: vf("s09_minsu_01", 10),
        voiceId: "s09_minsu_01",
      },
    ],
  },
  {
    id: "scene-10",
    compId: "Ep01Scene10",
    sceneNumber: 10,
    title: "팀장의 반전 답장과 3초의 정적",
    durationInFrames: 320,
    representativeFrame: 270,
    cues: [
      {
        id: "s10_c1",
        speaker: "minsu",
        speakerLabel: "민수",
        text: "어…? 진짜요?",
        startFrame: 84,
        durationInFrames: vf("s10_minsu_01", 8),
        voiceId: "s10_minsu_01",
      },
    ],
  },
  {
    id: "scene-11",
    compId: "Ep01Scene11",
    sceneNumber: 11,
    title: "영업 종료 — 엔딩",
    durationInFrames: 245,
    representativeFrame: 122,
    cues: [
      {
        id: "s11_c1",
        speaker: "minsu",
        speakerLabel: "민수",
        text: "저기요! 지금부터 15분 환불해 주세요!!",
        startFrame: 4,
        durationInFrames: vf("s11_minsu_01", 6),
        voiceId: "s11_minsu_01",
      },
      {
        id: "s11_c2",
        speaker: "cat",
        speakerLabel: "고양이",
        text: "야옹.",
        startFrame: 150,
        durationInFrames: vf("s11_cat_01", 10),
        voiceId: "s11_cat_01",
      },
    ],
  },
];

let cursor = 0;
export const EP01_SCENES: readonly SceneDefinition[] = RAW_SCENES.map((scene) => {
  const withStart: SceneDefinition = {
    ...scene,
    startFrame: cursor,
  };
  cursor += scene.durationInFrames;
  return withStart;
});

export const TOTAL_EP01_FRAMES = cursor;
export const TOTAL_EP01_SECONDS = Number((TOTAL_EP01_FRAMES / EP01_FPS).toFixed(2));

export function getSceneByNumber(sceneNumber: number): SceneDefinition {
  const found = EP01_SCENES.find((s) => s.sceneNumber === sceneNumber);
  if (!found) {
    throw new Error(`Unknown EP01 scene number: ${sceneNumber}`);
  }
  return found;
}
