import type React from "react";
import { Audio } from "@remotion/media";
import { Sequence, staticFile } from "remotion";
import { VOICE_DATA } from "../config/audioGeneratedData";
import type { SceneCue } from "../config/timeline";

export type SfxEvent = {
  readonly id: string;
  readonly src: string; // public 기준 상대 경로 (예: "ep01/sfx/kakao_ping.mp3")
  readonly from: number;
  readonly durationInFrames?: number;
  readonly volume?: number;
  readonly loop?: boolean;
};

type SceneAudioTrackProps = {
  readonly cues: readonly SceneCue[];
  readonly sfxEvents?: readonly SfxEvent[];
  readonly voiceVolume?: number;
};

/**
 * 씬별 대사 음성(TTS + 고양이 합성음)과 효과음·배경음을 정확한 프레임에 재생한다.
 */
export const SceneAudioTrack: React.FC<SceneAudioTrackProps> = ({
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
        const meta = VOICE_DATA[cue.voiceId];
        if (!meta) {
          return null;
        }
        return (
          <Sequence
            key={cue.id}
            from={cue.startFrame}
            durationInFrames={cue.durationInFrames}
            name={`Voice-${cue.id}`}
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
          name={`SFX-${ev.id}`}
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
