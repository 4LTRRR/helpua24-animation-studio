// СЕРІЯ 1 · «МЕНЕ ПОХОВАЛИ НА ПАПЕРІ» — анімована версія.
import React from "react";
import { useCurrentFrame } from "remotion";
import { C, FONT, Impact, LocationCard, NextPlate, Paper, PhoneScreen, Pop, SergiyPhoto, Stamp } from "./kit";
import { Monitor } from "./props";
import { LOOKS, Puppet } from "./rig";
import { Layer, Stage } from "./stage";
import { Blanket, Cnap, Hospital, Office, Void } from "./sets";
import { PhoneCU } from "./cu";
import { ShotFn } from "./EpisodeRunner";

export const SERGIY = "Сергій 🐺 †14.03";
/** Камера на обличчя: голова персонажа (x, y, s) опиниться на екрані на висоті sy. */
export const faceCam = (x: number, y: number, s: number, z: number, sy = 700) => ({ cx: x, cy: y - 880 * s + (960 - sy) / z, z });

/* 1. ХУК — живий тримає витяг «ЗНИКЛИЙ БЕЗВІСТИ» */
const S1: React.FC<{ d: number }> = ({ d }) => {
  const f = useCurrentFrame();
  return (
    <Stage dur={d} cam={[{ f: 0, ...faceCam(540, 1700, 1, 1.7, 640) }, { f: d, ...faceCam(540, 1700, 1, 2.0, 640) }]} kicks={[12]} flash={[0]}
      over={
        <Pop delay={4} from={300}>
          <Paper x={250} y={1000} w={600} rot={-6} title="ВИТЯГ · СТАТУС" rows={[{ t: "Дата: 14.03", delay: 0 }]}>
            <div style={{ height: 120 }} />
            <Stamp t="ЗНИКЛИЙ БЕЗВІСТИ" delay={12} size={42} right={26} bottom={24} />
          </Paper>
        </Pop>
      }>
      <Layer d={0.85}><Cnap part="back" board="" /></Layer>
      <Layer>
        <Puppet look={LOOKS.soldier} f={f} keys={[{ f: 0, x: 540, face: 0.15, aRs: 30, aRe: 60, lookY: 1, eyes: 1, brow: 0 }, { f: 12, eyes: 1.6, brow: 1, mouth: 0.25, lookY: 0.6, ease: "snap" }, { f: d, headTilt: -4 }]} />
      </Layer>
    </Stage>
  );
};

/* 2. ЦНАП — заходить до вікна з талоном */
const S2: React.FC<{ d: number }> = ({ d }) => {
  const f = useCurrentFrame();
  return (
    <Stage dur={d} cam={[{ f: 0, cx: 440, cy: 1080, z: 1.05 }, { f: d, cx: 560, cy: 1060, z: 1.15 }]} over={<LocationCard text="ЦНАП · 09:12" />}>
      <Layer d={0.9}><Cnap part="back" /></Layer>
      <Layer>
        <Puppet look={LOOKS.operator} f={f} seed={7} keys={[{ f: 0, x: 820, y: 1620, s: 0.95, face: -0.5, lookX: 1 }, { f: 50, lookX: -1, ease: "out" }]} talk={[[56, 80]]} />
      </Layer>
      <Layer><Cnap part="front" /></Layer>
      <Layer>
        <Puppet look={LOOKS.soldier} f={f} holdR="ticket" keys={[{ f: 0, x: 60, face: 0.7, walk: 0, aRs: 10 }, { f: 48, x: 400, walk: 8.4, ease: "lin" }, { f: 49, walk: 0, aRs: 10 }, { f: 66, aRs: 82, aRe: 10, ease: "out" }]} />
      </Layer>
    </Stage>
  );
};

/* 3. Операторка: «Видати не можу» + монітор */
const S3: React.FC<{ d: number }> = ({ d }) => {
  const f = useCurrentFrame();
  return (
    <Stage dur={d} cam={[{ f: 0, ...faceCam(820, 1620, 0.95, 2.1, 1020) }, { f: 80, ...faceCam(820, 1620, 0.95, 2.3, 1020) }, { f: 82, ...faceCam(400, 1700, 1, 2.3, 760), ease: "snap" }, { f: d, ...faceCam(400, 1700, 1, 2.55, 760) }]}
      kicks={[30]}
      over={f < 82 ? <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transform: "scale(0.62)", transformOrigin: "50% 12%" }}><Monitor title="РЕЄСТР ВІЙСЬКОВОСЛУЖБОВЦІВ" status="ЗНИКЛИЙ БЕЗВІСТИ" date="14.03" /></div> : null}>
      <Layer d={0.9}><Cnap part="back" /></Layer>
      <Layer>
        <Puppet look={LOOKS.operator} f={f} seed={7} talk={[[4, 76]]} keys={[{ f: 0, x: 820, y: 1620, s: 0.95, face: -0.4, lookX: -1, lookY: -0.4, brow: 0.4, smile: -0.4 }, { f: 40, headTilt: 6, lookX: -0.6 }]} />
      </Layer>
      <Layer><Cnap part="front" /></Layer>
      <Layer>
        <Puppet look={LOOKS.soldier} f={f} keys={[{ f: 0, x: 400, face: 0.65, aRs: 10 }, { f: 82, eyes: 1, brow: 0.3 }, { f: 96, eyes: 1.5, brow: 0.9, mouth: 0.15 }, { f: d, headTilt: 5, lookY: 0.7 }]} />
      </Layer>
    </Stage>
  );
};

/* 4. Банк блокує картку */
const S4: React.FC<{ d: number }> = ({ d }) => (
  <Stage dur={d} cam={[{ f: 0, cx: 540, cy: 960, z: 1.1 }, { f: d, z: 1.2 }]} blur={14}
    over={<PhoneCU><PhoneScreen mode="bank" time="10:20" /></PhoneCU>}>
    <Layer><Cnap part="back" /></Layer>
  </Stage>
);

/* 5. Флешбек: шпиталь, він живий, виписка */
const S5: React.FC<{ d: number }> = ({ d }) => {
  const f = useCurrentFrame();
  return (
    <Stage dur={d} cam={[{ f: 0, cx: 480, cy: 1000, z: 1.25 }, { f: 80, cx: 420, cy: 1060, z: 1.5 }, { f: d, cx: 420, cy: 1060, z: 1.6 }]} grade="#9fc6e6" flash={[0]}
      over={
        <>
          <LocationCard text="14.03 · ЕВАКУАЦІЯ" />
          {f >= 76 && (
            <Pop delay={76} from={500}>
              <Paper x={120} y={380} w={840} rot={2} title="ВИПИСКА · ВІЙСЬКОВИЙ ШПИТАЛЬ" rows={[{ t: "Надійшов: 14.03, 06:40", delay: 80 }, { t: "Контузія. Перелом лівої руки.", delay: 88, hi: true }, { t: "16.03 — реанімація", delay: 100 }]}>
                <div style={{ height: 130 }} />
                <Stamp t="ДОСТАВЛЕНИЙ ЖИВИМ" delay={112} color="#1f8a4c" size={40} />
              </Paper>
            </Pop>
          )}
        </>
      }>
      <Layer d={0.9}><Hospital part="back" /></Layer>
      <Layer><Hospital part="front" /></Layer>
      <Layer>
        <Puppet look={LOOKS.soldier} f={f} lying keys={[{ f: 0, x: 900, y: 1200, s: 0.82, face: 0.2, eyes: 0 }]} />
        <Blanket />
      </Layer>
    </Stage>
  );
};

/* 6. Офіс адвоката */
const S6: React.FC<{ d: number }> = ({ d }) => {
  const f = useCurrentFrame();
  return (
    <Stage dur={d} cam={[{ f: 0, cx: 540, cy: 1080, z: 1.0 }, { f: d, cx: 600, cy: 1060, z: 1.12 }]} over={<LocationCard text="ОФІС АДВОКАТА · 13:30" />}>
      <Layer d={0.9}><Office part="back" /></Layer>
      <Layer>
        <Puppet look={LOOKS.lawyer} f={f} seed={3} holdR="folder" talk={[[20, 120]]} keys={[{ f: 0, x: 700, y: 1660, s: 0.95, face: -0.5, aRs: 20, aRe: 30 }, { f: 30, aRs: 75, aRe: 40, brow: 0.3 }, { f: 90, aRs: 60, aRe: 70, headTilt: -5 }]} />
      </Layer>
      <Layer><Office part="front" /></Layer>
      <Layer>
        <Puppet look={LOOKS.soldier} f={f} keys={[{ f: 0, x: -120, face: 0.6, walk: 0 }, { f: 40, x: 230, walk: 8.4, ease: "lin" }, { f: 41, walk: 0 }, { f: 70, lookX: 1, brow: 0.2 }]} />
      </Layer>
    </Stage>
  );
};

/* 7. Витяг про виплати */
const S7: React.FC<{ d: number }> = ({ d }) => (
  <Stage dur={d} cam={[{ f: 0, cx: 560, cy: 1080, z: 1.15 }, { f: d, z: 1.2 }]} blur={12}
    over={<Pop from={400}><Paper x={90} y={300} w={900} rot={-1} title="ВИТЯГ ПРО ВИПЛАТИ" rows={[
      { t: "Березень ·· 20 100 ₴ ·· виплачено", delay: 8 },
      { t: "Квітень ···· 20 100 ₴ ·· виплачено", delay: 16 },
      { t: "Травень ···· 20 100 ₴ ·· виплачено", delay: 24 },
      { t: "Червень ···· 20 100 ₴ ·· виплачено", delay: 32 },
      { t: "Липень ····· 20 100 ₴ ·· виплачено", delay: 40 },
      { t: "Отримувач: ЧЛЕН СІМ'Ї", delay: 100, hi: true },
    ]} /></Pop>}>
    <Layer><Office part="back" /></Layer>
    <Layer><Office part="front" /></Layer>
  </Stage>
);

/* 8. «У мене немає сім'ї» */
const S8: React.FC<{ d: number }> = ({ d }) => {
  const f = useCurrentFrame();
  return (
    <Stage dur={d} cam={[{ f: 0, ...faceCam(230, 1700, 1, 2.4, 760) }, { f: 56, ...faceCam(230, 1700, 1, 2.5, 760) }, { f: 60, ...faceCam(230, 1700, 1, 2.9, 760), ease: "snap" }, { f: d, ...faceCam(230, 1700, 1, 3.0, 760) }]} kicks={[58]}
      over={f < 56 ? <Impact text="ЧЛЕН СІМ'Ї?" y={250} color={C.red} size={96} /> : null}>
      <Layer d={0.9}><Office part="back" /></Layer>
      <Layer>
        <Puppet look={LOOKS.soldier} f={f} talk={[[64, 112]]} keys={[{ f: 0, x: 230, face: 0.5, lookY: 1, lookX: 0.6 }, { f: 52, lookY: 1 }, { f: 58, lookY: 0, lookX: 1, brow: -0.8, eyes: 1.2, headTilt: -6, ease: "snap" }, { f: d, headTilt: -3 }]} />
      </Layer>
    </Stage>
  );
};

/* 9. Рішення суду */
const S9: React.FC<{ d: number }> = ({ d }) => (
  <Stage dur={d} cam={[{ f: 0, cx: 560, cy: 1080, z: 1.15 }, { f: d, z: 1.22 }]} blur={12} kicks={[66]}
    over={<Pop from={400}><Paper x={100} y={280} w={880} rot={1} title="РІШЕННЯ СУДУ" rows={[
      { t: "Встановити факт проживання однією сім'єю", delay: 10 },
      { t: "К. Ірини Олександрівни", delay: 30, hi: true },
      { t: "та військовослужбовця, зниклого безвісти", delay: 46 },
    ]}>
      <div style={{ height: 150 }} />
      <Stamp t="НАБРАЛО ЗАКОННОЇ СИЛИ" delay={64} size={32} />
    </Paper></Pop>}>
    <Layer><Office part="back" /></Layer>
    <Layer><Office part="front" /></Layer>
  </Stage>
);

/* 10. Фото «Ірина К.?» — «Я її ніколи в житті не бачив» */
const S10: React.FC<{ d: number }> = ({ d }) => {
  const f = useCurrentFrame();
  return (
    <Stage dur={d} cam={[{ f: 0, cx: 420, cy: 1150, z: 1.35 }, { f: d, cx: 420, cy: 1120, z: 1.45 }]}
      over={<Pop delay={2} from={120}><div style={{ position: "absolute", left: 600, top: 520, width: 360, height: 450, background: "#f3eee4", padding: 18, transform: `rotate(${6 + Math.sin(f / 9) * 1.5}deg)`, boxShadow: "0 30px 70px #000c" }}>
        <div style={{ width: "100%", height: 340, background: "linear-gradient(#5a5048,#221c18)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 900, fontSize: 200, color: "#ffffff55" }}>?</div>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 30, color: C.paperInk, textAlign: "center", marginTop: 20 }}>ІРИНА К.</div>
      </div></Pop>}>
      <Layer d={0.9}><Office part="back" /></Layer>
      <Layer>
        <Puppet look={LOOKS.soldier} f={f} talk={[[4, 90]]} keys={[{ f: 0, x: 260, face: 0.55, lookX: 1, brow: 0.5, aRs: 10 }, { f: 20, headTilt: -7 }, { f: 34, headTilt: 7 }, { f: 48, headTilt: -6 }, { f: 62, headTilt: 0, aRs: 40, aRe: 60 }, { f: d, aRs: 40 }]} />
      </Layer>
    </Stage>
  );
};

/* 11. Адвокат: «Хтось дуже старався…» */
const S11: React.FC<{ d: number }> = ({ d }) => {
  const f = useCurrentFrame();
  return (
    <Stage dur={d} cam={[{ f: 0, ...faceCam(700, 1660, 0.95, 2.2, 720) }, { f: d, ...faceCam(700, 1660, 0.95, 2.6, 720) }]}>
      <Layer d={0.9}><Office part="back" /></Layer>
      <Layer>
        <Puppet look={LOOKS.lawyer} f={f} seed={3} talk={[[6, 110]]} keys={[{ f: 0, x: 700, y: 1660, s: 0.95, face: -0.3, brow: -0.6, lean: 0, lookX: -1 }, { f: 50, lean: 6, aRs: 70, aRe: 50 }, { f: d, lean: 8 }]} />
      </Layer>
      <Layer><Office part="front" /></Layer>
    </Stage>
  );
};

/* 12a. Телефон вібрує — він дістає його */
const S12a: React.FC<{ d: number }> = ({ d }) => {
  const f = useCurrentFrame();
  return (
    <Stage dur={d} cam={[{ f: 0, cx: 480, cy: 1150, z: 1.15 }, { f: d, cx: 330, cy: 1100, z: 1.5 }]} kicks={[6]}>
      <Layer d={0.9}><Office part="back" /></Layer>
      <Layer>
        <Puppet look={LOOKS.lawyer} f={f} seed={3} holdR="folder" keys={[{ f: 0, x: 700, y: 1660, s: 0.95, face: -0.5, lookX: -1, aRs: 20 }, { f: 30, brow: 0.6, eyes: 1.3 }]} />
      </Layer>
      <Layer><Office part="front" /></Layer>
      <Layer>
        <Puppet look={LOOKS.soldier} f={f} holdR={f > 28 ? "phoneLit" : "none"} keys={[{ f: 0, x: 240, face: 0.55, aRs: 10, eyes: 1, lookX: 1 }, { f: 8, lookY: 1, lookX: 0.3, eyes: 1.3, brow: 0.6, ease: "snap" }, { f: 28, aRs: 10, aRe: 0 }, { f: 50, aRs: 50, aRe: 80, ease: "out" }, { f: d, headTilt: 6 }]} />
      </Layer>
    </Stage>
  );
};

/* 12b. Повідомлення від «загиблого» Сергія */
const S12b: React.FC<{ d: number }> = ({ d }) => (
  <Stage dur={d} cam={[{ f: 0, cx: 330, cy: 1100, z: 1.5 }, { f: d, z: 1.6 }]} blur={14}
    over={<PhoneCU buzz><PhoneScreen mode="message" contact={SERGIY} text="Не шукай її." time="14:06" /></PhoneCU>}>
    <Layer><Office part="back" /></Layer>
    <Layer><Office part="front" /></Layer>
  </Stage>
);

/* 13. Кліфгенгер */
const S13: React.FC<{ d: number }> = ({ d }) => (
  <Stage dur={d} cam={[{ f: 0, z: 1 }, { f: d, z: 1.08 }]} kicks={[0, 40]} flash={[0]} grade="#ff9a8a"
    over={<><Impact text="НЕ ШУКАЙ ЇЇ." y={430} color={C.red} size={120} /><SergiyPhoto x={350} y={790} w={380} rot={-5} /></>}>
    <Layer><Void /></Layer>
  </Stage>
);

export const EP1_SHOTS: ShotFn[] = [
  { d: 112, src: 96, render: (d) => <S1 d={d} /> },
  { d: 67, src: 90, render: (d) => <S2 d={d} /> },
  { d: 179, src: 140, render: (d) => <S3 d={d} /> },
  { d: 134, src: 110, render: (d) => <S4 d={d} /> },
  { d: 129, src: 150, render: (d) => <S5 d={d} /> },
  { d: 121, src: 140, render: (d) => <S6 d={d} /> },
  { d: 133, src: 150, render: (d) => <S7 d={d} /> },
  { d: 105, src: 120, render: (d) => <S8 d={d} /> },
  { d: 157, src: 170, render: (d) => <S9 d={d} /> },
  { d: 73, src: 110, render: (d) => <S10 d={d} /> },
  { d: 86, src: 130, render: (d) => <S11 d={d} /> },
  { d: 52, src: 84, render: (d) => <S12a d={d} /> },
  { d: 120, src: 96, render: (d) => <S12b d={d} /> },
  { d: 100, render: (d) => <S13 d={d} /> },
  { d: 90, render: () => <NextPlate label="ДАЛІ · СЕРІЯ 2" title="ПОВІДОМЛЕННЯ З ТОГО СВІТУ" /> },
];
