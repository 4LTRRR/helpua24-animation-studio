// СЕРІЯ 2 · «ПОВІДОМЛЕННЯ З ТОГО СВІТУ» — анімована версія. Починається з останнього кадру серії 1.
import React from "react";
import { useCurrentFrame } from "remotion";
import { C, FONT, LocationCard, NextPlate, Paper, PhoneScreen, Pop, SergiyPhoto, Stamp } from "./kit";
import { MilitaryId, SplitDocs } from "./props";
import { LOOKS, Puppet } from "./rig";
import { Layer, Stage } from "./stage";
import { Archive, Hospital, Office, Stairwell, Void } from "./sets";
import { Doorway, PhoneCU } from "./cu";
import { ShotFn } from "./EpisodeRunner";
import { SERGIY, faceCam } from "./ep1";

/* 1. ХУК — той самий екран, що й наприкінці серії 1 */
const S1: React.FC<{ d: number }> = ({ d }) => (
  <Stage dur={d} cam={[{ f: 0, cx: 330, cy: 1100, z: 1.6 }, { f: d, z: 1.75 }]} blur={14} kicks={[0]} flash={[0]}
    over={<PhoneCU buzz rise={false}><PhoneScreen mode="message" contact={SERGIY} text="Не шукай її." time="14:06" /></PhoneCU>}>
    <Layer><Office part="back" /></Layer>
    <Layer><Office part="front" /></Layer>
  </Stage>
);

/* 2. «Не відповідай. Зроби скріншот.» */
const S2: React.FC<{ d: number }> = ({ d }) => {
  const f = useCurrentFrame();
  return (
    <Stage dur={d} cam={[{ f: 0, cx: 470, cy: 1100, z: 1.3 }, { f: d, cx: 520, cy: 1080, z: 1.42 }]}>
      <Layer d={0.9}><Office part="back" /></Layer>
      <Layer>
        <Puppet look={LOOKS.lawyer} f={f} seed={3} talk={[[6, 70]]} keys={[{ f: 0, x: 700, y: 1660, s: 0.95, face: -0.6, aRs: 20, brow: -0.5, lookX: -1 }, { f: 14, aRs: 88, aRe: 0, lean: 6, ease: "out" }, { f: 80, aRs: 60, aRe: 40, lean: 2 }]} />
      </Layer>
      <Layer><Office part="front" /></Layer>
      <Layer>
        <Puppet look={LOOKS.soldier} f={f} holdR="phoneLit" keys={[{ f: 0, x: 240, face: 0.6, aRs: 50, aRe: 80, lookY: 1, brow: 0.6 }, { f: 16, lookY: 0, lookX: 1, ease: "out" }, { f: 70, aRs: 70, aRe: 60, lookY: 1 }]} />
      </Layer>
    </Stage>
  );
};

/* 3. Дзвінок — «абонент поза зоною» */
const S3: React.FC<{ d: number }> = ({ d }) => {
  const f = useCurrentFrame();
  return (
    <Stage dur={d} cam={[{ f: 0, ...faceCam(260, 1700, 1, 2.2, 760) }, { f: d, ...faceCam(260, 1700, 1, 2.5, 760) }]}
      over={f > 36 ? (
        <Pop delay={36} from={40}>
          <div style={{ position: "absolute", left: 160, top: 300, right: 160, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 40, color: C.white, background: "#0b1016dd", border: `3px solid ${C.red}`, borderRadius: 20, padding: "18px 10px" }}>
            📵 АБОНЕНТ ПОЗА ЗОНОЮ
          </div>
        </Pop>
      ) : null}>
      <Layer d={0.9}><Office part="back" /></Layer>
      <Layer>
        <Puppet look={LOOKS.soldier} f={f} holdR="phoneLit" keys={[{ f: 0, x: 260, face: 0.45, aRs: 60, aRe: 80, lookX: 0.5 }, { f: 14, aRs: 55, aRe: 95, lookY: 1, ease: "out" }, { f: 40, brow: -0.6, eyes: 0.8, lookY: 0.6 }, { f: d, headTilt: -5 }]} />
      </Layer>
    </Stage>
  );
};

/* 4. Наступного ранку — архів суду */
const S4: React.FC<{ d: number }> = ({ d }) => {
  const f = useCurrentFrame();
  return (
    <Stage dur={d} cam={[{ f: 0, cx: 300, cy: 1000, z: 1.1 }, { f: d, cx: 640, cy: 1040, z: 1.2 }]} over={<LocationCard text="НАСТУПНОГО РАНКУ · АРХІВ СУДУ" />}>
      <Layer d={0.85}><Archive part="back" /></Layer>
      <Layer>
        <Puppet look={LOOKS.lawyer} f={f} seed={3} holdR="folder" keys={[{ f: 0, x: 0, y: 1700, face: 0.6, walk: 0 }, { f: 80, x: 600, walk: 14.5, ease: "lin" }, { f: 81, walk: 0, aRs: 40 }, { f: 100, lookY: 0.8, brow: 0.3 }]} />
      </Layer>
      <Layer><Archive part="front" /></Layer>
    </Stage>
  );
};

/* 5. Заява «Позов визнаю» від 16.03 */
const S5: React.FC<{ d: number }> = ({ d }) => (
  <Stage dur={d} cam={[{ f: 0, cx: 560, cy: 1080, z: 1.15 }, { f: d, z: 1.22 }]} blur={12} kicks={[70]}
    over={<Pop from={400}><Paper x={110} y={300} w={860} rot={-1.5} title="ЗАЯВА" rows={[
      { t: "Позов визнаю повністю.", delay: 8 },
      { t: "Прошу розглядати без моєї участі.", delay: 20 },
      { t: "Дата: 16.03", delay: 72, hi: true },
    ]} signature={{ delay: 40, label: "Підпис військовослужбовця" }} /></Pop>}>
    <Layer><Archive part="back" /></Layer>
    <Layer><Archive part="front" /></Layer>
  </Stage>
);

/* 6. 16.03 ≠ 16.03 — шпиталь */
const S6: React.FC<{ d: number }> = ({ d }) => (
  <Stage dur={d} cam={[{ f: 0, cx: 480, cy: 1000, z: 1.2 }, { f: d, z: 1.3 }]} blur={10} kicks={[0, 28]} flash={[0]} grade="#a9cde6"
    over={<SplitDocs left={["ЗАЯВА", "16.03", "ПІДПИСАНО"]} right={["ШПИТАЛЬ", "16.03", "РЕАНІМАЦІЯ, БЕЗ СВІДОМОСТІ"]} />}>
    <Layer><Hospital part="back" /></Layer>
    <Layer><Hospital part="front" /></Layer>
  </Stage>
);

/* 7. Копія втраченого військового квитка */
const S7: React.FC<{ d: number }> = ({ d }) => (
  <Stage dur={d} cam={[{ f: 0, cx: 560, cy: 1080, z: 1.15 }, { f: d, z: 1.25 }]} blur={12} kicks={[42]}
    over={<Pop from={400}><MilitaryId /><div style={{ position: "absolute", left: 170, top: 420, width: 740, height: 520 }}><Stamp t="ВТРАЧЕНО 14.03" delay={40} color={C.orange} size={52} /></div></Pop>}>
    <Layer><Archive part="back" /></Layer>
    <Layer><Archive part="front" /></Layer>
  </Stage>
);

/* 8. Військовий: «Хтось забрав мої документи…» */
const S8: React.FC<{ d: number }> = ({ d }) => {
  const f = useCurrentFrame();
  return (
    <Stage dur={d} cam={[{ f: 0, ...faceCam(440, 1700, 1, 2.3, 740) }, { f: d, ...faceCam(440, 1700, 1, 2.7, 740) }]}>
      <Layer d={0.85}><Archive part="back" /></Layer>
      <Layer>
        <Puppet look={LOOKS.soldier} f={f} talk={[[6, 100]]} keys={[{ f: 0, x: 440, face: 0.3, brow: -0.7, lookX: 0.4, aRs: 10 }, { f: 40, aRs: 70, aRe: 70, ease: "out" }, { f: 70, lean: 4, headTilt: 4 }]} />
      </Layer>
    </Stage>
  );
};

/* 9. Показання свідка */
const S9: React.FC<{ d: number }> = ({ d }) => (
  <Stage dur={d} cam={[{ f: 0, cx: 560, cy: 1080, z: 1.15 }, { f: d, z: 1.25 }]} blur={12}
    over={<Pop from={400} style={{ transformOrigin: "50% 70%" }}><Paper x={100} y={300} w={880} rot={1} title="ПОКАЗАННЯ СВІДКА" rows={[
      { t: "Підтверджую: проживали однією сім'єю.", delay: 8 },
      { t: "Свідок: Сергій ██████", delay: 28 },
      { t: "Дата: 28.03", delay: 92, hi: true },
    ]} signature={{ delay: 48, label: "Підпис свідка" }} /></Pop>}>
    <Layer><Archive part="back" /></Layer>
    <Layer><Archive part="front" /></Layer>
  </Stage>
);

/* 10. Поворот: «загиблий» підписав через два тижні */
const S10: React.FC<{ d: number }> = ({ d }) => (
  <Stage dur={d} cam={[{ f: 0, z: 1 }, { f: d, z: 1.1 }]} kicks={[0, 40]} flash={[0]}
    over={<>
      <SergiyPhoto x={90} y={330} w={440} rot={-5} />
      <Pop delay={14}>
        <div style={{ position: "absolute", left: 590, top: 400, fontFamily: FONT, fontWeight: 900, color: C.white, fontSize: 56, lineHeight: 1.25 }}>
          <div style={{ color: C.muted, fontSize: 30 }}>ЗАГИНУВ</div>
          <div>14.03</div>
          <div style={{ color: C.muted, fontSize: 30, marginTop: 40 }}>ПІДПИСАВ</div>
          <div style={{ color: C.red, fontSize: 84 }}>28.03</div>
        </div>
      </Pop>
    </>}>
    <Layer><Void /></Layer>
  </Stage>
);

/* 11. Адвокат: «Мертві до суду не ходять» */
const S11: React.FC<{ d: number }> = ({ d }) => {
  const f = useCurrentFrame();
  return (
    <Stage dur={d} cam={[{ f: 0, ...faceCam(600, 1700, 1, 2.2, 720) }, { f: d, ...faceCam(600, 1700, 1, 2.7, 720) }]}>
      <Layer d={0.85}><Archive part="back" /></Layer>
      <Layer>
        <Puppet look={LOOKS.lawyer} f={f} seed={3} talk={[[4, 100]]} keys={[{ f: 0, x: 600, face: -0.25, brow: -0.7, lookX: 0 }, { f: 60, lean: 5, headTilt: -4, aRs: 70, aRe: 30 }, { f: d, lean: 7 }]} />
      </Layer>
      <Layer><Archive part="front" /></Layer>
    </Stage>
  );
};

/* 12. Того ж вечора — під'їзд, ідуть до дверей 42 */
const S12: React.FC<{ d: number }> = ({ d }) => {
  const f = useCurrentFrame();
  return (
    <Stage dur={d} cam={[{ f: 0, cx: 200, cy: 1000, z: 1.05 }, { f: d, cx: 760, cy: 1020, z: 1.1 }]} grade="#e6e0b8" over={<LocationCard text="ТОГО Ж ВЕЧОРА · ВУЛ. ЛУГОВА, 17" />}>
      <Layer d={0.9}><Stairwell part="back" /></Layer>
      <Layer>
        <g transform="translate(700 0)"><Doorway f={f} openAt={9999} irynaKeys={[{ f: 0, x: 540, y: 1720 }]} /></g>
        <Puppet look={LOOKS.lawyer} f={f} seed={3} holdR="folder" keys={[{ f: 0, x: -200, face: 0.7, walk: 0 }, { f: 100, x: 760, walk: 23, ease: "lin" }, { f: 101, walk: 0 }]} />
        <Puppet look={LOOKS.soldier} f={f} keys={[{ f: 0, x: -460, face: 0.7, walk: 0 }, { f: 100, x: 440, walk: 21.7, ease: "lin" }, { f: 101, walk: 0 }]} />
      </Layer>
    </Stage>
  );
};

/* 13. Кліфгенгер: стук, двері відчиняються */
const S13: React.FC<{ d: number }> = ({ d }) => {
  const f = useCurrentFrame();
  return (
    <Stage dur={d} cam={[{ f: 0, cx: 540, cy: 1060, z: 1.0 }, { f: 50, cx: 540, cy: 1040, z: 1.05 }, { f: 66, cx: 540, cy: 900, z: 1.45, ease: "snap" }, { f: d, cx: 540, cy: 880, z: 1.6 }]} kicks={[62]} grade="#e6e0b8">
      <Layer d={0.9}><Stairwell part="back" /></Layer>
      <Layer>
        <Doorway f={f} openAt={52} knockAt={[8, 16, 24]} irynaKeys={[{ f: 0, x: 540, y: 1720, s: 1, face: 0.1, eyes: 1 }, { f: 60, eyes: 1.7, brow: 1, mouth: 0.6, ease: "snap" }, { f: 80, aRs: 60, aRe: 150, ease: "out" }]} />
      </Layer>
      <Layer d={1.25}>
        <Puppet look={LOOKS.soldier} f={f} keys={[{ f: 0, x: 40, y: 2350, s: 1.35, face: 0.85, aRs: 120, aRe: 40 }, { f: 30, aRs: 10, aRe: 10 }]} />
        <Puppet look={LOOKS.lawyer} f={f} seed={3} keys={[{ f: 0, x: 1060, y: 2350, s: 1.35, face: -0.85 }]} />
      </Layer>
    </Stage>
  );
};

export const EP2_SHOTS: ShotFn[] = [
  { d: 175, src: 120, at: [[56, 64]], render: (d) => <S1 d={d} /> },
  { d: 73, src: 110, render: (d) => <S2 d={d} /> },
  { d: 102, src: 100, render: (d) => <S3 d={d} /> },
  { d: 117, src: 110, render: (d) => <S4 d={d} /> },
  { d: 218, src: 150, at: [[80, 117]], render: (d) => <S5 d={d} /> },
  { d: 132, src: 150, render: (d) => <S6 d={d} /> },
  { d: 189, src: 150, render: (d) => <S7 d={d} /> },
  { d: 97, src: 110, render: (d) => <S8 d={d} /> },
  { d: 182, src: 160, at: [[80, 124]], render: (d) => <S9 d={d} /> },
  { d: 134, src: 150, render: (d) => <S10 d={d} /> },
  { d: 95, src: 120, render: (d) => <S11 d={d} /> },
  { d: 163, src: 120, render: (d) => <S12 d={d} /> },
  { d: 183, src: 160, at: [[60, 49]], render: (d) => <S13 d={d} /> },
  { d: 90, render: () => <NextPlate label="ДАЛІ · СЕРІЯ 3" title="ТИ Ж МЕРТВИЙ" /> },
];
