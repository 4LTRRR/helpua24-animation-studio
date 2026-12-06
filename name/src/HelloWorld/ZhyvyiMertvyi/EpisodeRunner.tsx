import React from "react";
import { AbsoluteFill, Audio, Sequence, getStaticFiles, staticFile } from "remotion";
import { Captions, Cue, Header, HookTitle } from "./kit";

export type ShotFn = { d: number; render: (d: number) => React.ReactNode };

export const totalOf = (shots: ShotFn[]) => shots.reduce((a, s) => a + s.d, 0);

/** Збирає серію: кадри підряд + шапка + хук + субтитри. */
export const EpisodeRunner: React.FC<{
  ep: number;
  title: string;
  hook: string;
  shots: ShotFn[];
  cues: Cue[];
  plateFrames: number;
  audio?: string; // звук і музика (необов'язково — підключається, якщо файл є в public/)
  label?: string;
}> = ({ ep, title, hook, shots, cues, plateFrames, audio, label }) => {
  const hasAudio = audio ? getStaticFiles().some((f) => f.name === audio) : false;
  const total = totalOf(shots);
  let from = 0;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {shots.map((s, i) => {
        const start = from;
        from += s.d;
        return (
          <Sequence key={i} from={start} durationInFrames={s.d} name={`Кадр ${i + 1}`}>
            {s.render(s.d)}
          </Sequence>
        );
      })}
      <Sequence durationInFrames={total - plateFrames} name="Шапка">
        <Header ep={ep} title={title} total={total} label={label} />
      </Sequence>
      <Sequence durationInFrames={95} name="Хук">
        <HookTitle text={hook} until={92} />
      </Sequence>
      {hasAudio && audio && <Audio src={staticFile(audio)} />}
      <Sequence name="Субтитри">
        <Captions cues={cues} />
      </Sequence>
    </AbsoluteFill>
  );
};
