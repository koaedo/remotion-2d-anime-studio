import { loadFont } from "@remotion/google-fonts/Jua";

const { fontFamily: juaFontFamily } = loadFont("normal", {
  ignoreTooManyRequestsWarning: true,
});

export const EP01_WIDTH = 1080;
export const EP01_HEIGHT = 1920;
export const EP01_FPS = 30;

export const SAFE_AREA = {
  marginX: 72,
  top: 100,
  bottom: 104,
  subtitleBottom: 104,
} as const;

export const EP01_FONT_FAMILY = `${juaFontFamily}, "Noto Sans KR", "NanumBarunGothic", "Malgun Gothic", "맑은 고딕", sans-serif`;
export const EP01_SANS_FONT = `"Noto Sans KR", "NanumBarunGothic", "Malgun Gothic", "맑은 고딕", sans-serif`;

export const EP01_PALETTE = {
  // 공통 외곽선 & 피부
  ink: "#141418",
  inkSoft: "#2A2B36",
  minsuSkin: "#FFF6EA",
  minsuSkinShadow: "#F4DEC7",
  clerkSkin: "#FFFDF9",
  clerkSkinShadow: "#EFE9E0",
  blush: "#FFA7A0",
  sweatBlue: "#60A5FA",

  // 민수 (30대 초반 직장인, 검은 짧은 머리, 회색 후드티)
  minsuHair: "#181A24",
  minsuHoodie: "#8D96A5",
  minsuHoodieShadow: "#6C7585",
  minsuHoodieLight: "#A6AFBE",
  minsuHoodieString: "#F8FAFC",
  minsuPants: "#283040",
  minsuShoe: "#E2E8F0",
  minsuShoeSole: "#1E293B",
  minsuBag: "#334155",

  // 시간 반품점 직원 (중성적 외모, 짙은 남색 유니폼)
  clerkHair: "#192238",
  clerkHairHighlight: "#2C3B5E",
  clerkUniform: "#1B2544",
  clerkUniformDark: "#121930",
  clerkShirt: "#F1F5F9",
  clerkTie: "#DDA843",
  clerkBadge: "#F5C55B",

  // 치즈 새끼 고양이
  catBody: "#FDBA4D",
  catStripe: "#DD7818",
  catBelly: "#FFF8EB",
  catEarInner: "#FDA4AF",
  catNose: "#FB7185",
  catEye: "#18181F",

  // 판타지 시간 반품점 배경
  shopWallTop: "#11162B",
  shopWallBottom: "#1B2340",
  shopShelf: "#2D211B",
  shopCounterTop: "#6C4228",
  shopCounterFront: "#4C2C19",
  shopCounterTrim: "#C9963B",
  shopBrass: "#E7B94C",
  shopNeonGold: "#FCD34D",
  shopNeonMint: "#5EEAD4",
  shopGlowWarm: "#F59E0B",

  // 비 오는 밤 10시 골목 배경
  alleySkyTop: "#070C18",
  alleySkyBottom: "#131F38",
  alleyBuilding: "#1B263B",
  alleyBuildingDark: "#111929",
  alleyGround: "#1A2233",
  alleyPuddle: "#263859",
  alleyRain: "#93C5FD",
  alleyLampGlow: "#FBBF24",
  cardboard: "#B68D5E",
  cardboardDark: "#8C6842",

  // 메신저 & 영수증 & UI
  kakaoBg: "#B2C7D9",
  kakaoHeader: "#9DB5CA",
  kakaoMine: "#FEE500",
  kakaoOther: "#FFFFFF",
  kakaoReadCount: "#F59E0B",
  kakaoDanger: "#EF4444",
  receiptPaper: "#FFFDF5",
  receiptInk: "#1F2937",
  receiptAccent: "#DC2626",

  // 자막
  subtitleBg: "rgba(14, 17, 27, 0.90)",
  subtitleText: "#FFFDF7",
  subtitleBorder: "#E7B94C",
} as const;

export const EP01_STROKE = {
  outer: 6,
  inner: 4,
  fine: 2.8,
} as const;
