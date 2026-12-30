# remotion-2d-anime-studio

[English](./README.md) | **한국어**

> **Remotion + 2D 역기구학(IK) 관절 리깅 + Python 절차적 효과음·BGM 합성 + 30fps 자동 립싱크를 결합해, 100% 코드만으로 2D 캐릭터 숏폼 애니메이션을 제작하는 스튜디오 프로젝트입니다.**

[![License: MIT](https://img.shields.io/badge/License-MIT-0f3d3e.svg)](./LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178c6.svg)](https://www.typescriptlang.org/)
[![Remotion](https://img.shields.io/badge/Remotion-4.0-0b84f3.svg)](https://www.remotion.dev/)

---

## 실제 렌더링 프레임 (100% 코드로 생성)

아래 캐릭터, 배경, 소품, 손동작, 표정, 자막은 외부 일러스트 이미지 없이 모두 React + SVG + TypeScript 코드로 직접 렌더링된 결과물입니다.

<table>
  <tr>
    <td align="center"><img src="./docs/assets/ep01-time-refund-shop.png" alt="EP.01 시간 반품점" width="210" /><br /><sub><b>EP.01</b> 시간 반품점</sub></td>
    <td align="center"><img src="./docs/assets/ep01-time-refund-receipt.png" alt="EP.01 반품 영수증" width="210" /><br /><sub><b>EP.01</b> 반품 내역 UI</sub></td>
    <td align="center"><img src="./docs/assets/ep02-paradox-tabs.png" alt="EP.02 열린 탭 25개" width="210" /><br /><sub><b>EP.02</b> 선택의 역설</sub></td>
    <td align="center"><img src="./docs/assets/ep02-paradox-jam.png" alt="EP.02 잼 실험 비교" width="210" /><br /><sub><b>EP.02</b> 잼 실험 인포그래픽</sub></td>
  </tr>
</table>

---

## 포함된 에피소드 & 컴포지션

| 컴포지션 ID | 규격 | 씬 수 | 설명 |
| :--- | :--- | :---: | :--- |
| **`TimeRefundEp01`** | `1080×1920` (9:16 · 30fps · 113.5초) | 11 | *이상한 하루 EP.01 — "오늘을 반품하러 왔습니다"*: 2D IK 캐릭터 리깅, 치즈 고양이 애니메이션, 영수증 UI, 빗소리/셔터 Foley 효과음, 30fps 립싱크를 결합한 코믹 드라마 단편 |
| **`ParadoxOfChoiceEp02`** | `1080×1920` (9:16 · 30fps) | 8 | *이상한 하루 EP.02 — "완벽한 시작을 기다리다"*: 잼 6종 vs 24종 '선택의 역설' 심리 실험을 8비트 칩튠·피아노 신스 오디오와 함께 풀어낸 생산성 숏폼 |
| **`JoseonGeneral`** | `1920×1080` (16:9 · 30fps · 9초) | 2 | 커스텀 2D IK 사지 리깅(`src/utils/ik.tsx`)을 실험한 코믹 역사 단편 테스트베드 |

모든 개별 씬(`Ep01Scene01`~`Ep01Scene11`, `Ep02Scene01`~`Ep02Scene08`)이 Remotion Studio에 독립 컴포지션으로 등록되어 있어, 원하는 씬만 골라 빠르게 미리보기·QA·단독 렌더링할 수 있습니다.

---

## 핵심 기술 포인트

- **2D 역기구학(IK) & 절차적 캐릭터 리깅** (`src/ep01/rig/ik2d.tsx`, `CartoonHand.tsx`, `motion.ts`, `src/utils/ik.tsx`): 2관절 IK 팔·다리 해석기, 호흡·눈 깜빡임·스쿼시&스트레치 모션 유틸리티, 감정별 손 포즈 컴포넌트
- **외부 음원 없는 절차적 오디오 & 립싱크 파이프라인** (`scripts/generate_ep01_audio.py`, `scripts/generate_ep02_audio.py`):
  - `edge-tts` 한국어 음성 + 치찰음 EQ 정돈 및 공간 잔향(Room Reverb) 처리
  - NumPy/SciPy 기반 효과음·BGM 직접 합성 (Rosenberg 성대 펄스 + 3중 포먼트 아기 고양이 울음소리, 빗소리, 금속 셔터, 8비트 칩튠, FM 일렉트릭 피아노·첼레스타)
  - 생성된 음성에서 **30fps RMS 립싱크 엔벨로프를 자동 추출**해 TypeScript 데이터(`audioGeneratedData.ts`)로 출력
- **사전 생성 오디오 포함 (`public/`)**: Python을 별도 실행하지 않아도 저장소를 클론하고 `npm run dev`만 치면 음성·효과음·립싱크가 포함된 전체 에피소드를 바로 재생할 수 있습니다.

---

## 빠른 시작 (Quick Start)

### 1. Remotion Studio 브라우저 미리보기

```bash
git clone https://github.com/koaedo/remotion-2d-anime-studio.git
cd remotion-2d-anime-studio
npm install
npm run dev
```

브라우저에서 `http://localhost:3000`을 열고 `TimeRefundEp01`, `ParadoxOfChoiceEp02` 또는 원하는 개별 씬을 선택해 확인합니다.

### 2. MP4 영상 렌더링

```bash
# EP.01 전체 9:16 숏폼 렌더링
npx remotion render TimeRefundEp01 out/ep01-time-refund.mp4

# EP.02 전체 9:16 숏폼 렌더링
npx remotion render ParadoxOfChoiceEp02 out/ep02-paradox-of-choice.mp4

# 특정 씬만 단독 렌더링
npx remotion render Ep01Scene01 out/ep01-scene01.mp4
```

### 3. 음성 · 효과음 · 립싱크 데이터 재생성 (선택)

**Python 3.10+**, **FFmpeg**, `pip install edge-tts numpy scipy`가 필요합니다.

```bash
python scripts/generate_ep01_audio.py
python scripts/generate_ep02_audio.py
```

---

## 문서

- [EP.01 스토리보드 및 타임라인 (`docs/ep01-storyboard-timeline.md`)](./docs/ep01-storyboard-timeline.md)
- [EP.01 QA 검수 리포트 (`docs/ep01-qa-report.md`)](./docs/ep01-qa-report.md)

---

## 라이선스

본 저장소의 소스 코드는 **MIT License**로 공개됩니다 ([LICENSE](./LICENSE) 참고).  
> **참고**: 이 프로젝트는 [Remotion](https://www.remotion.dev/)을 사용합니다. Remotion은 개인 및 3인 이하 소규모 팀에서는 무료로 사용할 수 있으며, 그 이상 규모의 영리 기업은 별도의 [Remotion 기업 라이선스](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md)가 필요합니다.

제작: **[Kodofox (코도폭스)](https://kodofox.is-a.dev)** · [GitHub](https://github.com/koaedo)
