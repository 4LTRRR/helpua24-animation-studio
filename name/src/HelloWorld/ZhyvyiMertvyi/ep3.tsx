// СЕРІЯ 3 · «ТИ Ж МЕРТВИЙ» — анімована версія. Починається з останнього кадру серії 2.
import React from "react";
import { useCurrentFrame } from "remotion";
import { NextPlate, PhoneFrame, PhoneScreen, Pop } from "./kit";
import { Checklist, Notebook, StreetWindow } from "./props";
import { LOOKS, Puppet } from "./rig";
import { Layer, Stage } from "./stage";
import { Kitchen, Stairwell } from "./sets";
import { Doorway, PhoneCU } from "./cu";
import { ShotFn } from "./EpisodeRunner";
import { faceCam } from "./ep1";

const SHOCK = [{ f: 0, x: 540, y: 1720, s: 1, face: 0.1, eyes: 1.7, brow: 1, mouth: 0.6, aRs: 60, aRe: 150 }];

/* 1. ХУК — та сама жінка на порозі */
const S1: React.FC<{ d: number }> = ({ d }) => {
  const f = useCurrentFrame();
  return (
    <Stage dur={d} cam={[{ f: 0, cx: 540, cy: 880, z: 1.6 }, { f: d, cx: 540, cy: 860, z: 1.9 }]} kicks={[0]} flash={[0]} grade="#e6e0b8">
      <Layer d={0.9}><Stairwell part="back" /></Layer>
      <Layer>
        <Doorway f={f} startOpen irynaKeys={[...SHOCK, { f: 30, aRs: 20, aRe: 10, mouth: 0 }]} />
      </Layer>
    </Stage>
  );
};

/* 2. «Нам треба поговорити. Про Сергія.» */
const S2: React.FC<{ d: number }> = ({ d }) => {
  const f = useCurrentFrame();
  return (
    <Stage dur={d} cam={[{ f: 0, cx: 540, cy: 1150, z: 1.05 }, { f: d, cx: 640, cy: 1100, z: 1.2 }]} grade="#e6e0b8">
      <Layer d={0.9}><Stairwell part="back" /></Layer>
      <Layer>
        <Doorway f={f} startOpen irynaKeys={[{ f: 0, x: 540, y: 1720, s: 1, face: 0.1, eyes: 1.3, brow: 0.8, smile: -0.5 }, { f: 40, x: 600, s: 0.92, lookX: 1, ease: "out" }]} />
      </Layer>
      <Layer d={1.25}>
        <Puppet look={LOOKS.soldier} f={f} keys={[{ f: 0, x: 40, y: 2350, s: 1.35, face: 0.85 }]} />
        <Puppet look={LOOKS.lawyer} f={f} seed={3} holdR="folder" talk={[[6, 90]]} keys={[{ f: 0, x: 1100, y: 2350, s: 1.35, face: -0.85 }, { f: 20, x: 1000, lean: 5, aRs: 70, aRe: 30 }]} />
      </Layer>
    </Stage>
  );
};

/* 3. Кухня: чат із Сергієм */
const S3: React.FC<{ d: number }> = ({ d }) => {
  const f = useCurrentFrame();
  return (
    <Stage dur={d} cam={[{ f: 0, cx: 380, cy: 1120, z: 1.3 }, { f: d, cx: 360, cy: 1100, z: 1.4 }]}
      over={<Pop delay={6} from={500}><PhoneFrame x={520} y={300} w={480} rot={3}>
        <PhoneScreen mode="chat" contact="Сергій 🐺 · 12 квітня" time="20:11" lines={[
          { t: "Твій «чоловік» загинув. Документи я зроблю.", delay: 12 },
          { t: "Ти тільки скажеш у суді, що ви жили разом.", delay: 40 },
          { me: true, t: "А гроші?", delay: 80 },
          { t: "Тобі 30%. Картка буде в мене.", delay: 104 },
        ]} />
      </PhoneFrame></Pop>}>
      <Layer d={0.9}><Kitchen part="back" /></Layer>
      <Layer>
        <Puppet look={LOOKS.iryna} f={f} seed={5} holdR="phoneLit" keys={[{ f: 0, x: 300, y: 1680, face: 0.5, aRs: 50, aRe: 80, lookY: 1, brow: 0.6, smile: -0.5 }, { f: 90, headTilt: 6, lookX: 1, lookY: 0.3 }]} />
      </Layer>
      <Layer><Kitchen part="front" /></Layer>
    </Stage>
  );
};

/* 4. Ірина: «Картка весь час була в нього…» */
const S4: React.FC<{ d: number }> = ({ d }) => {
  const f = useCurrentFrame();
  return (
    <Stage dur={d} cam={[{ f: 0, ...faceCam(420, 1680, 1, 2.3, 740) }, { f: d, ...faceCam(420, 1680, 1, 2.7, 740) }]}>
      <Layer d={0.9}><Kitchen part="back" /></Layer>
      <Layer>
        <Puppet look={LOOKS.iryna} f={f} seed={5} talk={[[4, 100]]} keys={[{ f: 0, x: 420, y: 1680, face: 0.3, brow: 0.7, smile: -0.6, lookY: 0.8, lookX: 0.5 }, { f: 40, aRs: 80, aRe: 60, lookY: 0, lookX: 1 }, { f: 80, headTilt: -6, aRs: 30, aRe: 20 }]} />
      </Layer>
    </Stage>
  );
};

/* 5. SMS «Він у тебе?» */
const S5: React.FC<{ d: number }> = ({ d }) => (
  <Stage dur={d} cam={[{ f: 0, cx: 420, cy: 1100, z: 1.4 }, { f: d, z: 1.5 }]} blur={12} kicks={[0, 60]} flash={[0]}
    over={<PhoneCU buzz bracelet={false} orthosis={false} skin="#eab896" sleeve="#9a9ea4"><PhoneScreen mode="message" contact="Сергій 🐺" text="Він у тебе?" time="20:14" /></PhoneCU>}>
    <Layer><Kitchen part="back" /></Layer>
    <Layer><Kitchen part="front" /></Layer>
  </Stage>
);

/* 6. Вікно: за ними стежать */
const S6: React.FC<{ d: number }> = ({ d }) => (
  <Stage dur={d} cam={[{ f: 0, cx: 540, cy: 960, z: 1 }, { f: d, z: 1.12 }]} over={<StreetWindow />}>
    <Layer><Kitchen part="back" /></Layer>
  </Stage>
);

/* 7. План адвоката */
const S7: React.FC<{ d: number }> = ({ d }) => {
  const f = useCurrentFrame();
  return (
    <Stage dur={d} cam={[{ f: 0, cx: 560, cy: 1150, z: 1.35 }, { f: d, cx: 570, cy: 1120, z: 1.45 }]} over={<Checklist items={["Скріншоти й листування", "Заява до правоохоронців", "Запит до частини: виправити статус", "Зупинити виплати", "Перегляд рішення суду"]} />}>
      <Layer d={0.9}><Kitchen part="back" /></Layer>
      <Layer>
        <Puppet look={LOOKS.lawyer} f={f} seed={3} holdR="phoneLit" talk={[[6, 190]]} keys={[{ f: 0, x: 260, y: 1700, face: 0.4, aRs: 60, aRe: 70, brow: -0.4, lookY: 0.6 }, { f: 60, lookY: 0, lookX: 1, aRs: 80, aRe: 40 }, { f: 130, aRs: 40, aRe: 80, lean: 3 }]} />
      </Layer>
      <Layer><Kitchen part="front" /></Layer>
    </Stage>
  );
};

/* 8. «Є ще дещо» — Ірина дістає записник */
const S8: React.FC<{ d: number }> = ({ d }) => {
  const f = useCurrentFrame();
  return (
    <Stage dur={d} cam={[{ f: 0, cx: 540, cy: 1120, z: 1.25 }, { f: d, cx: 600, cy: 1100, z: 1.4 }]}>
      <Layer d={0.9}><Kitchen part="back" /></Layer>
      <Layer>
        <Puppet look={LOOKS.iryna} f={f} seed={5} holdR={f > 30 ? "notebook" : "none"} talk={[[4, 60]]} keys={[{ f: 0, x: 380, y: 1680, face: 0.5, brow: 0.4, lookX: 1 }, { f: 30, aRs: 10, aRe: 10 }, { f: 60, aRs: 85, aRe: 5, ease: "out" }]} />
        <Puppet look={LOOKS.soldier} f={f} keys={[{ f: 0, x: 900, y: 1720, face: -0.6, lookX: -1 }, { f: 64, lookY: 0.6, brow: 0.5 }]} />
      </Layer>
      <Layer><Kitchen part="front" /></Layer>
    </Stage>
  );
};

/* 9. Записник: шість прізвищ */
const S9: React.FC<{ d: number }> = ({ d }) => (
  <Stage dur={d} cam={[{ f: 0, cx: 540, cy: 1100, z: 1.2 }, { f: d, z: 1.3 }]} blur={12} over={<Pop from={500}><Notebook /></Pop>}>
    <Layer><Kitchen part="back" /></Layer>
    <Layer><Kitchen part="front" /></Layer>
  </Stage>
);

/* 10. «Я їх знаю. Це мої хлопці.» */
const S10: React.FC<{ d: number }> = ({ d }) => {
  const f = useCurrentFrame();
  return (
    <Stage dur={d} cam={[{ f: 0, ...faceCam(600, 1720, 1, 2.4, 740) }, { f: d, ...faceCam(600, 1720, 1, 2.9, 740) }]}>
      <Layer d={0.9}><Kitchen part="back" /></Layer>
      <Layer>
        <Puppet look={LOOKS.soldier} f={f} talk={[[10, 90]]} keys={[{ f: 0, x: 600, y: 1720, face: -0.3, lookY: 1, brow: 0.8, smile: -0.7, eyes: 0.9 }, { f: 50, lookY: 0.2, headTilt: 5 }, { f: d, headTilt: 7, eyes: 0.7 }]} />
      </Layer>
    </Stage>
  );
};

/* 11. Інший почерк: «Статуси підтвердив — ком. роти» */
const S11: React.FC<{ d: number }> = ({ d }) => (
  <Stage dur={d} cam={[{ f: 0, cx: 540, cy: 1100, z: 1.2 }, { f: d, z: 1.3 }]} blur={14} kicks={[26]} flash={[26]} over={<Notebook zoomBottom />}>
    <Layer><Kitchen part="back" /></Layer>
  </Stage>
);

/* 12. Дзвонить військова частина */
const S12: React.FC<{ d: number }> = ({ d }) => (
  <Stage dur={d} cam={[{ f: 0, cx: 540, cy: 1100, z: 1.3 }, { f: d, z: 1.4 }]} blur={14} kicks={[0]}
    over={<PhoneCU buzz><PhoneScreen mode="call" contact="ВІЙСЬКОВА ЧАСТИНА" time="20:31" /></PhoneCU>}>
    <Layer><Kitchen part="back" /></Layer>
    <Layer><Kitchen part="front" /></Layer>
  </Stage>
);

export const EP3_SHOTS: ShotFn[] = [
  { d: 120, render: (d) => <S1 d={d} /> },
  { d: 110, render: (d) => <S2 d={d} /> },
  { d: 170, render: (d) => <S3 d={d} /> },
  { d: 110, render: (d) => <S4 d={d} /> },
  { d: 120, render: (d) => <S5 d={d} /> },
  { d: 120, render: (d) => <S6 d={d} /> },
  { d: 200, render: (d) => <S7 d={d} /> },
  { d: 100, render: (d) => <S8 d={d} /> },
  { d: 180, render: (d) => <S9 d={d} /> },
  { d: 110, render: (d) => <S10 d={d} /> },
  { d: 170, render: (d) => <S11 d={d} /> },
  { d: 170, render: (d) => <S12 d={d} /> },
  { d: 90, render: () => <NextPlate label="СПРАВА ТРИВАЄ" title="ХТО ПІДПИСУВАВ СТАТУСИ?" note="ПРОДОВЖЕННЯ — СКОРО · ПІДПИШИСЬ" /> },
];

