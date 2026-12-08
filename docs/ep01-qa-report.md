# 이상한 하루 EP.01 — QA 검수 결과 및 V3 연출 업그레이드 보고서

## 1. 최종 출력 파일 무결성 및 실측 결과 (V1 vs V2 vs V3)

| 구분 | V1 (초기 완성본) | V2 (작화·리깅 리메이크판) | V3 (연출·가독성·타이밍 감독판) |
| :--- | :--- | :--- | :--- |
| **MP4 파일** | [ep01-today-refund-v1.mp4](../out/ep01-today-refund-v1.mp4) | [ep01-today-refund-v2.mp4](../out/ep01-today-refund-v2.mp4) | [ep01-today-refund-v3.mp4](../out/ep01-today-refund-v3.mp4) |
| **파일 크기** | `57,215,534 bytes` (`57.2 MB`) | `60,440,459 bytes` (`60.4 MB`) | `58,735,668 bytes` (`58.7 MB`) |
| **비디오 스트림 (`ffprobe`)** | `H.264`, `1080×1920`, `30 fps`, `3,405 frames` (`113.50s`) | `H.264`, `1080×1920`, `30 fps`, `3,405 frames` (`113.50s`) | `H.264`, `1080×1920`, `30 fps`, `3,405 frames` (`113.515s`) |
| **오디오 스트림 (`ffprobe`)** | `AAC (LC)`, `48,000 Hz`, `stereo` | `AAC (LC)`, `48,000 Hz`, `stereo` | `AAC (LC)`, `48,000 Hz`, `stereo`, `5,323 packets` |
| **전체 디코딩 무결성 (`ffmpeg`)** | 에러 `0`건 (`exit 0`) | 에러 `0`건 (`exit 0`) | 에러 `0`건 (`exit 0`) |
| **전체 평균/최대 음량** | `mean: -18.9 dB` / `max: 0.0 dB` | `mean: -18.7 dB` / `max: 0.0 dB` | `mean: -18.6 dB` / `max: 0.0 dB` |
| **씬 10 정적 구간 (3.0초)** | `-91.0 dB` (`103.0s~105.5s`) | `-91.0 dB` (`103.0s~105.5s`) | `-91.0 dB` (`102.45s~105.20s`, `230f~319f`) |
| **정적 코드 검사 (`npm run lint`)** | `eslint src && tsc` 에러 `0`건 | `eslint src && tsc` 에러 `0`건 | `eslint src && tsc` 에러 `0`건 |
| **대표/검수 프레임 폴더** | `out/ep01-frames/` (18장) | `out/ep01-frames-v2/` (19장) | `out/ep01-frames-v3/` (26장) |

---

## 2. V3 연출·가독성·타이밍 개선 핵심 내역

1. **28~58초 (`Scene04`, `Scene05`, `Scene06`) 구도 다변화 및 리액션 컷 강화**
   - [OverShoulderForegrounds.tsx](../src/ep01/ui/OverShoulderForegrounds.tsx) 신설로 민수·직원의 어깨 너머 시점(OTS)을 전경에 배치하여 단조로운 정면 계산대 풀샷 반복을 해소.
   - `Scene04`: 민수 애원 타이트 CU(직원 OTS) -> 민수 OTS+직원 손가락 '1' 제스처 -> `"뭔데요?"` 당황 CU -> 로우앵글 직원 익스트림 CU 4단 컷 편집.
   - `Scene05`·`Scene06`: [MacroReceiptInsert.tsx](../src/ep01/props/MacroReceiptInsert.tsx) 대형 영수증 인서트(`커피 한 모금 -1`, `적립 포인트 -20P`, `치즈 고양이 반납`)와 후드 주머니 고양이 단독 리액션 컷(`"..?"`, `"움찔!"`) 추가.
2. **58~82초 (`Scene07`, `Scene08`) 회상 및 선택의 감정선 강화**
   - `Scene07`: 시간이 거꾸로 돌아가는 동안 민수의 검은 우산·회색 후드 소매·손길이 빗속 아기 고양이 위에서 역방향으로 물러나며 사라지는 연출을 추가해 상실감과 보호 본능을 시각화.
   - `Scene08`: 푸른빛→금빛 매치컷 전환, 연결된 왼팔 소매 위 고양이 손 핥기+귀 뒤 쓰다듬기 매크로 인서트(`골골~` + 분홍 하트), 느린 돌리인 미소, 민수 OTS 고개 끄덕임(`환불 안 할게요`), 직원의 지그시 눈 감았다 뜨는 미소 클로즈업으로 감정 고조.
3. **93~113초 (`Scene10`, `Scene11`) 반전 답장 및 엔딩 개그 타이밍 정밀화**
   - `Scene10` (`320f`, 84f 시작): 두 번째 반전 메시지 `"내일 아침 8시부터 3시간 동안 회의 줄이는 방법 회의하자."`를 `156f~229f` 단독 확대 카드로 충분한 판독 시간을 준 뒤, `230f~319f`(3.00초) 동안 **메신저·자막·음향을 완전히 소거(`-91.0 dB`)**한 2.95배 극화 석화 하드 컷(고양이 무표정 깜빡임 1회)으로 개그 타격감 극대화.
   - `Scene11` (`245f`): 민수의 `"저기요! 지금부터 15분 환불해 주세요!!"`(`4f~106f`)가 끝난 뒤 `92f~118f`에 셔터가 급하강하고 `118f` 바닥 충격음(`철컹!!` — `from: 86` + `1.08s`)이 정확히 동기화되며 `영업 종료` → `150f` 고양이 `"야옹."` → 절망 영혼 가출 → `END.`로 연결.
4. **모바일 가독성 전면 확대**
   - `KakaoMessengerCard`: 폭 `930px`, 헤더 `36px`, 말풍선 본문 `37px`, `읽음 12` `30px` 확대; `Scene03` Cut 3 미니 카드를 고대비 대형 경고 배너(`40px`)로 교체.
   - `TimeShopInteriorBackground`: 간판 부제를 한글 **`최근 15분까지 반품 가능` (`28px`)**으로 변경; `ReceiptPrinterProp` 단말기 라벨 한글화(`시간 반품 단말기`) 및 폭 확대; `RainyAlleyBackground`·`FlashbackVignette` 시각 배지 `36px` 확대; `EpisodeSubtitleOverlay` 자막 `50px`·화자 배지 `28px` 확대.
5. **무대사 구간 자연스러운 미세 움직임 (`enableIdleMotion`)**
   - [MinsuCharacter.tsx](../src/ep01/characters/MinsuCharacter.tsx), [ClerkCharacter.tsx](../src/ep01/characters/ClerkCharacter.tsx), [KittenCharacter.tsx](../src/ep01/characters/KittenCharacter.tsx)에 `useCurrentFrame()` 기반 미세 호흡·고개 기울임·시선 이동·손 유동·고양이 귀 쫑긋 추가(`Scene10` 석화 컷만 `enableIdleMotion={false}`로 완전 정지).

---

## 3. V2 vs V3 비교 검수 및 즉시 보완 로그

- **Remotion Studio 브라우저 검수 (`browser-mcp`)**: `http://localhost:3000/TimeRefundEp01` 접속 시 런타임 콘솔 에러 `0`건 확인 ([studio-preview-v3.png](../out/ep01-frames-v3/studio-preview-v3.png)).
- **1차 V3 25장 vs V2 19장 비교 검수 후 즉시 수정한 7건 (이후 해당 11장 재추출 재검증 완료)**:
  1. `Scene03` (`scene-03.png`, `scene-03-chat.png`): 줌인 시 우상단 `7분 전 · 21:53` 배지와 `읽음 12` 배너가 겹치던 점을 `top: 270`·폭 `840`으로 내려 완전 분리하고, Cut 2 `두둥!!`을 `y={895}`로 내려 `전송` 버튼과 분리.
  2. `OverShoulderForegrounds.tsx`: OTS 어깨 위에 얹혀 어색해 보이던 작은 고양이 머리 스티커와 동떨어진 흰 카라 사각형을 제거해 깔끔한 전경 실루엣으로 정돈 (`scene-04-plead.png`, `scene-04-ots.png`, `scene-06.png`).
  3. `Scene04` (`scene-04-clerk.png`): Cut 4 클로즈업 시 하단 자막 뒤로 살짝 비치던 직원의 손 높이를 `y: 215`로 낮춰 화면 안정감 보강.
  4. `Scene06` (`scene-06-cat.png`): 고양이 오른쪽 귀 끝에 걸리던 `"움찔!"` 배지를 `x={835}, y={675}`로 우측 상단 이격.
  5. `Scene07` (`scene-07-clock.png`): 거꾸로 물러나는 민수의 왼팔에 회색 소맷단과 손가락 마디선을 추가해 손 포즈 명시성 개선.
  6. `Scene08` (`scene-08-lick.png`, `scene-08.png`): Cut 2 하단 받침 손바닥을 화면 좌측 바깥까지 회색 소매로 자연스럽게 잇고 분홍 하트 추가, Cut 5 직원 미소 뒤로 상승하는 금빛 입자 추가.
  7. `Scene10` (`scene-10.png`): 3초 석화 클로즈업 하단 양손 주먹을 `x: ±112, y: 176`으로 정돈.

---

## 4. 9대 검수 기준 최종 판정 (V2)

| # | 검수 항목 | 결과 | 근거 |
| :---: | :--- | :---: | :--- |
| 1 | 11개 씬 빠짐없이 재생 | **통과** | `S01`~`S11` 전 구간 `3,405 frames` 연속 렌더링 |
| 2 | 캐릭터 외형 일관성 | **통과** | 민수·직원·고양이 리메이크 컴포넌트 11개 전 씬 일관 적용 |
| 3 | 움직임 부드러움 / 탄성 | **통과** | 2-Bone IK + `snapSpring` + `getSquashStretch` + 30fps RMS 립싱크 |
| 4 | 대사·자막 타이밍 | **통과** | 26개 음원 실측 프레임 동기화 |
| 5 | 한국어 글자 깨짐 없음 | **통과** | 자막·카톡·간판·영수증 한글 깨짐 0건 |
| 6 | 모바일 자막 가독성 | **통과** | `1080×1920` 안전 영역, 화자 배지, `45px` 폰트 |
| 7 | 화면 이탈 / 겹침 없음 | **통과** | 18장 + 수정 3장 재검수로 전 씬 레이아웃 확인 |
| 8 | 반전 장면 연출 완성도 | **통과** | 극화 석화 3초 무음 정적(`-91.0 dB`) + 셔터 먼지 구름 + 영혼 가출 |
| 9 | MP4 정상 재생 여부 | **통과** | `ffmpeg` 전 프레임 디코딩 에러 `0`건 (`DECODE_CHECK_EXIT=0`) |

---

## 5. V3 확장 제안 (성우 더빙 / 후속 에피소드)

1. `public/ep01/voices/<cueId>.mp3`를 실제 성우 녹음 파일로 교체하고 `python scripts/generate_ep01_audio.py`의 립싱크 추출기를 실행하면 입 모양과 큐 길이가 자동 재동기화됩니다.
2. EP.02 이후 에피소드는 현재 `src/ep01/rig/`, `src/ep01/characters/`, `src/ep01/ui/`를 공용 라이브러리(`src/shared/`)로 승격하면 곧바로 시리즈 제작에 재사용할 수 있습니다.
