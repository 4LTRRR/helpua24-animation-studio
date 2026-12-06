import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { LOOKS, Puppet } from "../HelloWorld/ZhyvyiMertvyi/rig";

export const RigTest: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#cfd6d9" }}>
      <svg viewBox="0 0 1080 1920" width="100%" height="100%">
        <Puppet look={LOOKS.soldier} f={f} keys={[{ f: 0, x: 280, y: 900, s: 0.75, face: 0.4 }]} talk={[[0, 999]]} holdR="phoneLit" />
        <Puppet look={LOOKS.lawyer} f={f} keys={[{ f: 0, x: 780, y: 900, s: 0.75, face: -0.4, aRs: 70, aRe: 40, brow: -0.5 }]} holdR="folder" seed={3} />
        <Puppet look={LOOKS.iryna} f={f} keys={[{ f: 0, x: 280, y: 1800, s: 0.75, face: 0.2, eyes: 1.6, brow: 1, mouth: 0.8, aRs: 150, aRe: 30 }]} seed={5} />
        <Puppet look={LOOKS.operator} f={f} keys={[{ f: 0, x: 780, y: 1800, s: 0.75, face: -0.6, walk: 0 }, { f: 60, walk: 8 }]} seed={7} />
      </svg>
    </AbsoluteFill>
  );
};
