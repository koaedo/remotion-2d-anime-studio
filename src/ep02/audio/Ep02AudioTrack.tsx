import type React from "react";
import { Audio } from "@remotion/media";
import { Sequence, staticFile } from "remotion";
import { VOICE_DATA_EP02 } from "../config/audioGeneratedData";
import type { Ep02Cue } from "../config/timeline";

export type Ep02SfxEvent = {
  readonly id: string;
  readonly src: string; // public 기준 상대 경로 (예: "ep02/sfx/tab_pop_swarm.mp3")
  readonly from: number;
  readonly durationInFrames?: number;
  readonly volume?: number;
  readonly loop?: boolean;
};

type Ep02AudioTrackProps = {
  readonly cues: readonly Ep02Cue[];
  readonly sfxEvents?: readonly Ep02SfxEvent[];
  readonly voiceVolume?: number;
};

/**
 * EP.02 씬별 음성(민수/나레이션) 및 효과음/배경음 동기화 재생기.
 */
export const Ep02AudioTrack: React.FC<Ep02AudioTrackProps> = ({
  cues,
  sfxEvents = [],
  voiceVolume = 1.0,
}) => {
  return (
    <>
      {cues.map((cue) => {
        if (!cue.voiceId) {
          return null;
        }
        const meta = VOICE_DATA_EP02[cue.voiceId];
        if (!meta) {
          return null;
        }
        return (
          <Sequence
            key={cue.id}
            from={cue.startFrame}
            durationInFrames={cue.durationInFrames}
            name={`Ep02Voice-${cue.id}`}
          >
            <Audio src={staticFile(meta.file)} volume={voiceVolume} />
          </Sequence>
        );
      })}

      {sfxEvents.map((ev) => (
        <Sequence
          key={ev.id}
          from={ev.from}
          durationInFrames={ev.durationInFrames}
          name={`Ep02SFX-${ev.id}`}
        >
          <Audio
            src={staticFile(ev.src)}
            volume={ev.volume ?? 0.55}
            loop={ev.loop}
          />
        </Sequence>
      ))}
    </>
  );
};
