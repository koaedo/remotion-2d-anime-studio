# remotion-2d-anime-studio

**English** | [한국어](./README.ko.md)

> **A code-driven 2D character short-form animation studio built with Remotion, 2D inverse-kinematics (IK) rigging, procedural Python Foley/BGM synthesis, and automatic 30fps lip-sync.**

[![License: MIT](https://img.shields.io/badge/License-MIT-0f3d3e.svg)](./LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178c6.svg)](https://www.typescriptlang.org/)
[![Remotion](https://img.shields.io/badge/Remotion-4.0-0b84f3.svg)](https://www.remotion.dev/)

---

## Showcase Frames (100% Rendered From Code)

Every character, background, prop, hand gesture, facial expression, and subtitle below is rendered directly from React + SVG + TypeScript code — no external illustration assets required.

<table>
  <tr>
    <td align="center"><img src="./docs/assets/ep01-time-refund-shop.png" alt="EP.01 Time Refund Shop" width="210" /><br /><sub><b>EP.01</b> Time Refund Shop</sub></td>
    <td align="center"><img src="./docs/assets/ep01-time-refund-receipt.png" alt="EP.01 Refund Receipt" width="210" /><br /><sub><b>EP.01</b> Return Receipt UI</sub></td>
    <td align="center"><img src="./docs/assets/ep02-paradox-tabs.png" alt="EP.02 25 Open Tabs" width="210" /><br /><sub><b>EP.02</b> Paradox of Choice</sub></td>
    <td align="center"><img src="./docs/assets/ep02-paradox-jam.png" alt="EP.02 Jam Experiment" width="210" /><br /><sub><b>EP.02</b> Jam Experiment Card</sub></td>
  </tr>
</table>

---

## Included Episodes & Compositions

| Composition ID | Format | Scenes | Description |
| :--- | :--- | :---: | :--- |
| **`TimeRefundEp01`** | `1080×1920` (9:16 · 30fps · 113.5s) | 11 | *Strange Day EP.01 — "I Came to Return Today"*: A short comic-drama episode with 2D IK character rigs, kitten animation, receipt props, rain/shutter Foley, and 30fps lip-sync. |
| **`ParadoxOfChoiceEp02`** | `1080×1920` (9:16 · 30fps) | 8 | *Strange Day EP.02 — "Waiting for the Perfect Start"*: A psychology & productivity short visualizing the Paradox of Choice (6 jams vs. 24 jams) with chiptune/piano synth audio. |
| **`JoseonGeneral`** | `1920×1080` (16:9 · 30fps · 9s) | 2 | Historical comic testbed featuring custom 2D IK limb rigging (`src/utils/ik.tsx`). |

Individual scenes (`Ep01Scene01`..`Ep01Scene11`, `Ep02Scene01`..`Ep02Scene08`) are registered as standalone Remotion compositions for fast iteration and per-scene QA inspection.

---

## Technical Highlights

- **2D Inverse Kinematics & Procedural Character Rigging** (`src/ep01/rig/ik2d.tsx`, `CartoonHand.tsx`, `motion.ts`, `src/utils/ik.tsx`): Analytical 2-bone IK arm/leg solver, procedural breathing/blinking/squash-and-stretch motion helpers, and expressive hand poses.
- **Zero-Asset Procedural Audio & Lip-Sync Pipeline** (`scripts/generate_ep01_audio.py`, `scripts/generate_ep02_audio.py`):
  - Korean neural TTS (`edge-tts`) with EQ / de-essing & synthetic room reverb
  - Procedural Foley & BGM synthesis in NumPy/SciPy (Rosenberg glottal-pulse + 3-formant kitten meow, rain, metal shutter, 8-bit chiptune, FM electric piano/celesta)
  - Automatic **30fps RMS lip-sync envelope extraction** exported straight to typed TypeScript (`audioGeneratedData.ts`)
- **Pre-generated Audio Included (`public/`)**: Clone and run `npm run dev` immediately to preview full episodes with audio and lip-sync without running Python first.

---

## Quick Start

### 1. Preview in Remotion Studio

```bash
git clone https://github.com/koaedo/remotion-2d-anime-studio.git
cd remotion-2d-anime-studio
npm install
npm run dev
```

Open `http://localhost:3000` in your browser and select `TimeRefundEp01`, `ParadoxOfChoiceEp02`, or any individual scene.

### 2. Render MP4 Videos

```bash
# Render full EP.01 (9:16 Shorts)
npx remotion render TimeRefundEp01 out/ep01-time-refund.mp4

# Render full EP.02 (9:16 Shorts)
npx remotion render ParadoxOfChoiceEp02 out/ep02-paradox-of-choice.mp4

# Render a single scene for quick review
npx remotion render Ep01Scene01 out/ep01-scene01.mp4
```

### 3. Re-synthesize Voices, SFX & Lip-Sync Data (Optional)

Requires **Python 3.10+**, **FFmpeg**, and `pip install edge-tts numpy scipy`:

```bash
python scripts/generate_ep01_audio.py
python scripts/generate_ep02_audio.py
```

---

## Documentation

- [EP.01 Storyboard & Timeline (`docs/ep01-storyboard-timeline.md`)](./docs/ep01-storyboard-timeline.md)
- [EP.01 QA Review Report (`docs/ep01-qa-report.md`)](./docs/ep01-qa-report.md)

---

## License

The source code in this repository is released under the **MIT License** — see [LICENSE](./LICENSE).  
> **Note**: This project uses [Remotion](https://www.remotion.dev/), which is free for individuals and small teams (up to 3 employees) and requires a [Remotion Company License](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md) for larger commercial entities.

Built by **[Kodofox](https://kodofox.is-a.dev)** · [GitHub](https://github.com/koaedo).
