import React from "react";
import { AbsoluteFill, Audio, Freeze, Sequence, getStaticFiles, staticFile, useCurrentFrame } from "remotion";
import { Captions, Cue, Header, HookTitle } from "./kit";

/** d — тривалість у серії; src — «рідна» тривалість анімації (якщо задана, кадр рівномірно розтягується/стискається під d). */
export type ShotFn = { d: number; src?: number; at?: [number, number][]; render: (d: number) => React.ReactNode };

/** at — опорні точки [кадр анімації, кадр у серії], щоб репліка всередині кадру лягла на голос. */
const Warp: React.FC<{ d: number; src: number; at?: [number, number][]; children: React.ReactNode }> = ({ d, src, at = [], children }) => {
  const f = useCurrentFrame();
  const pts: [number, number][] = [[0, 0], ...at, [src, d]];
  let k = 0;
  while (k < pts.length - 2 && f > pts[k + 1][1]) k++;
  const [s0, n0] = pts[k];
  const [s1, n1] = pts[k + 1];
  return <Freeze frame={s0 + ((f - n0) * (s1 - s0)) / (n1 - n0)}>{children}</Freeze>;
};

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
            {s.src && s.src !== s.d ? <Warp d={s.d} src={s.src} at={s.at}>{s.render(s.src)}</Warp> : s.render(s.d)}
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
