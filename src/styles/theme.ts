import { loadFont } from "@remotion/google-fonts/Jua";

const { fontFamily: juaFontFamily } = loadFont("normal", {
  ignoreTooManyRequestsWarning: true,
});

export const KOREAN_FONT_FAMILY = `${juaFontFamily}, "Malgun Gothic", "맑은 고딕", sans-serif`;

export const PALETTE = {
  ink: "#1B1B1E",
  faceWhite: "#FFFDF9",
  faceShadow: "#F3EDE2",
  blush: "#FFD3C8",

  // 장면 1: 장군 갑옷 및 밤바다 판옥선
  armorRed: "#B83B3B",
  armorRedDark: "#8F2A2A",
  armorNavy: "#243B55",
  helmetSteel: "#2C3545",
  gold: "#E5B84B",
  plumeRed: "#D64045",

  nightSkyTop: "#0F1C2E",
  nightSkyBottom: "#172A45",
  seaDark: "#1B3B5F",
  seaMid: "#274C77",
  seaFoam: "#7BA4CC",
  moonYellow: "#FCE588",
  woodMain: "#6F4528",
  woodDark: "#4E2F1A",
  woodLight: "#8B5A36",
  hanji: "#FAF2DF",
  hanjiGlow: "#F4E2A8",
  inkStone: "#2C3038",
  inkPool: "#111317",
  flameOuter: "#F59E0B",
  flameInner: "#FEF08A",

  // 장면 2: 조선 옥사 및 소복
  hanbokCream: "#EAE4D7",
  hanbokShadow: "#D5CCB9",
  hanbokCollar: "#FFFFFF",
  hanbokTie: "#B5AC99",
  headband: "#23252B",

  prisonWall: "#363432",
  prisonWallDark: "#272523",
  timberDark: "#4A2E1B",
  timberMid: "#633E26",
  ironBar: "#2C313C",
  ironHighlight: "#50596B",
  dawnLight: "#BEE3F8",

  // 자막
  subtitleBg: "rgba(18, 22, 30, 0.88)",
  subtitleText: "#FFFDF7",
} as const;

export const STROKE = {
  outer: 5.5,
  inner: 4,
  fine: 3,
} as const;
