// Окремий ролик «Підпис об 11:00» — відео підігнане під готову озвучку (ElevenLabs, Maks Tsukrenko, 30 с).
// Таймінги кадрів = таймінги слів у записі (розпізнано з точністю до 0,05 с).
import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { C, Cue, FONT, Impact, LocationCard, NextPlate, Paper, PhoneScreen, Pop, Stamp } from "./kit";
import { LOOKS, Puppet } from "./rig";
import { Layer, Stage } from "./stage";
import { Hospital } from "./sets";
import { PhoneCU } from "./cu";
import { EpisodeRunner, ShotFn, totalOf } from "./EpisodeRunner";
import { faceCam } from "./ep1";

const PAT = { x: 380, y: 1690, s: 1 }; // пацієнт сидить у ліжку
const OFF = { x: 1060, y: 1730, s: 1.02 }; // офіцер біля ліжка

/** Ковдра на колінах + забинтоване стегно, крапельниця до руки. */
const BedFront: React.FC = () => {
  const f = useCurrentFrame();
  const drop = (f * 6) % 120;
  return (
    <g>
      <rect x={140} y={1280} width={790} height={500} fill="#b8c4c8" stroke="#121014" strokeWidth={6} />
      <rect x={160} y={1330} width={750} height={8} fill="#8a9a9c" />
      <path d="M 150 1250 Q 170 1170 300 1160 L 900 1170 Q 940 1230 920 1300 L 150 1300 Z" fill="#7fa6c4" stroke="#121014" strokeWidth={6} />
      <path d="M 560 1168 Q 640 1150 720 1172 L 712 1214 Q 640 1196 566 1212 Z" fill="#f4f4ee" stroke="#121014" strokeWidth={5} />
      <path d="M 590 1176 L 600 1206 M 630 1170 L 640 1202 M 670 1172 L 680 1204" stroke="#c7473c" strokeWidth={5} opacity={0.6} />
      {/* трубка крапельниці */}
      <path d="M 925 820 Q 900 1000 760 1060 Q 620 1110 520 1100" stroke="#cfe4ea" strokeWidth={8} fill="none" opacity={0.9} />
      <circle cx={925} cy={830 + drop * 0.6} r={6} fill="#bfe6f5" opacity={drop < 80 ? 1 : 0} />
    </g>
  );
};

/* A. ХУК: «Мене оголосили в розшук» — документ зі штампом */
const A: React.FC<{ d: number }> = ({ d }) => (
  <Stage dur={d} cam={[{ f: 0, cx: 520, cy: 1050, z: 1.3 }, { f: d, z: 1.4 }]} blur={12} kicks={[32]} flash={[0]}
    over={<Pop from={400}><Paper x={130} y={560} w={820} rot={-3} title="ПОВІДОМЛЕННЯ ЧАСТИНИ" rows={[{ t: "Військовослужбовця оголошено", delay: 2 }, { t: "в розшук", delay: 10, hi: true }]}>
      <div style={{ height: 110 }} />
      <Stamp t="РОЗШУК" delay={30} size={56} />
    </Paper></Pop>}>
    <Layer><Hospital part="back" monitor="ДЕНЬ 4" /></Layer>
    <Layer><Hospital part="front" /></Layer>
  </Stage>
);

/* B. Шпиталь: лежить під крапельницею, четвертий день */
const B: React.FC<{ d: number }> = ({ d }) => {
  const f = useCurrentFrame();
  return (
    <Stage dur={d} cam={[{ f: 0, cx: 560, cy: 1020, z: 1.05 }, { f: d, ...faceCam(PAT.x, PAT.y, 1, 1.9, 760) }]} grade="#cfe3ee" over={<LocationCard text="ВІЙСЬКОВИЙ ШПИТАЛЬ · ДЕНЬ 4" />}>
      <Layer d={0.9}><Hospital part="back" monitor="ДЕНЬ 4" /></Layer>
      <Layer><Hospital part="front" /></Layer>
      <Layer>
        <Puppet look={LOOKS.patient} f={f} keys={[{ ...PAT, f: 0, face: 0.3, eyes: 0.6, lookY: -1, aRs: 30, aRe: 60, brow: 0.2 }, { f: 50, eyes: 0.9, lookX: 1, lookY: 0 }, { f: 90, headTilt: -5 }]} />
        <BedFront />
      </Layer>
    </Stage>
  );
};

/* C. Медкарта: осколок у стегні, 14 березня */
const Cc: React.FC<{ d: number }> = ({ d }) => (
  <Stage dur={d} cam={[{ f: 0, cx: 560, cy: 1050, z: 1.3 }, { f: d, z: 1.38 }]} blur={12} grade="#cfe3ee"
    over={<Pop from={400}><Paper x={110} y={420} w={860} rot={1.5} title="МЕДИЧНА КАРТА" rows={[
      { t: "Осколкове поранення стегна", delay: 2, hi: true },
      { t: "Надійшов: 14.03", delay: 30, hi: true },
      { t: "Операція. Ліжковий режим.", delay: 56 },
    ]}>
      <div style={{ height: 120 }} />
      <Stamp t="НЕ ХОДИТЬ" delay={70} color="#1f6fa8" size={44} />
    </Paper></Pop>}>
    <Layer><Hospital part="back" monitor="ДЕНЬ 4" /></Layer>
    <Layer><Hospital part="front" /></Layer>
  </Stage>
);

/* D. Телефон: «самовільно залишив службу» */
const D: React.FC<{ d: number }> = ({ d }) => (
  <Stage dur={d} cam={[{ f: 0, cx: 520, cy: 1050, z: 1.3 }, { f: d, z: 1.4 }]} blur={14} kicks={[54]}
    over={<PhoneCU buzz orthosis={false} sleeve="#a9cbe0"><PhoneScreen mode="message" contact="ВІЙСЬКОВА ЧАСТИНА" text="СЗЧ з 14.03. Самовільно залишив службу." time="09:40" /></PhoneCU>}>
    <Layer><Hospital part="back" monitor="ДЕНЬ 4" /></Layer>
    <Layer><Hospital part="front" /></Layer>
  </Stage>
);

/* E. Офіцер у палаті: «Ти в СЗЧ. Повертайся, розберемось.» */
const E: React.FC<{ d: number }> = ({ d }) => {
  const f = useCurrentFrame();
  return (
    <Stage dur={d} cam={[{ f: 0, cx: 700, cy: 1080, z: 1.0 }, { f: 40, cx: 780, cy: 1060, z: 1.15 }, { f: d, ...faceCam(OFF.x, OFF.y, OFF.s, 1.7, 760) }]} kicks={[4]} grade="#cfe3ee">
      <Layer d={0.9}><Hospital part="back" monitor="ДЕНЬ 4" /></Layer>
      <Layer><Hospital part="front" /></Layer>
      <Layer>
        <Puppet look={LOOKS.patient} f={f} keys={[{ ...PAT, f: 0, face: 0.6, lookX: 1, eyes: 1.2, brow: 0.6 }]} />
        <BedFront />
        <Puppet look={LOOKS.officer} f={f} seed={9} talk={[[0, 38], [46, 96]]} keys={[{ ...OFF, f: 0, x: 1300, face: -0.6, walk: 0 }, { f: 22, x: OFF.x, walk: 5.8, ease: "lin" }, { f: 23, walk: 0 }, { f: 30, brow: -0.6, smile: -0.3, aRs: 40, aRe: 50 }, { f: 50, aRs: 90, aRe: 20, lean: 4, ease: "out" }, { f: 90, aRs: 60, aRe: 50 }]} />
      </Layer>
    </Stage>
  );
};

/* F. «Куди? Я не можу встати. Я пробував. Не вийшло, бачив?» */
const F: React.FC<{ d: number }> = ({ d }) => {
  const f = useCurrentFrame();
  return (
    <Stage dur={d} cam={[{ f: 0, ...faceCam(PAT.x, PAT.y, 1, 1.9, 760) }, { f: 60, ...faceCam(PAT.x, PAT.y, 1, 2.1, 760) }, { f: d, ...faceCam(PAT.x, PAT.y, 1, 2.3, 760) }]} kicks={[92]} grade="#cfe3ee">
      <Layer d={0.9}><Hospital part="back" monitor="ДЕНЬ 4" /></Layer>
      <Layer><Hospital part="front" /></Layer>
      <Layer>
        <Puppet look={LOOKS.patient} f={f} talk={[[2, 52], [62, 128]]} keys={[
          { ...PAT, f: 0, face: 0.6, lookX: 1, brow: 0.7, aRs: 30, aRe: 40 },
          { f: 24, aRs: 50, aRe: 20, lookY: 0.8, lookX: 0.4 },
          { f: 60, lean: 0, aRs: 20, aRe: 10, lookY: 0 },
          { f: 80, lean: 14, crouch: 0, brow: -0.8, eyes: 0.5, smile: -0.8, ease: "out" },
          { f: 92, lean: -2, eyes: 0.9, brow: 0.5, smile: -0.4, ease: "snap" },
          { f: 110, lookX: 1, aRs: 60, aRe: 30 },
        ]} />
        <BedFront />
      </Layer>
    </Stage>
  );
};

/* G. «Твій рапорт.» — офіцер простягає папір */
const G: React.FC<{ d: number }> = ({ d }) => {
  const f = useCurrentFrame();
  return (
    <Stage dur={d} cam={[{ f: 0, cx: 760, cy: 1100, z: 1.2 }, { f: d, cx: 720, cy: 1080, z: 1.32 }]} grade="#cfe3ee">
      <Layer d={0.9}><Hospital part="back" monitor="ДЕНЬ 4" /></Layer>
      <Layer><Hospital part="front" /></Layer>
      <Layer>
        <Puppet look={LOOKS.patient} f={f} keys={[{ ...PAT, f: 0, face: 0.6, lookX: 1, brow: 0.4 }, { f: 30, lookY: 0.4, brow: 0.8, eyes: 1.3 }]} />
        <BedFront />
        <Puppet look={LOOKS.officer} f={f} seed={9} holdR="paper" talk={[[0, 30]]} keys={[{ ...OFF, f: 0, face: -0.6, aRs: 20, aRe: 40, brow: -0.5 }, { f: 18, aRs: 92, aRe: 5, lean: 8, ease: "out" }]} />
      </Layer>
    </Stage>
  );
};

/* H. Рапорт: «відмовився від лікування, 14 березня, 11 ранку» */
const H: React.FC<{ d: number }> = ({ d }) => (
  <Stage dur={d} cam={[{ f: 0, cx: 720, cy: 1080, z: 1.3 }, { f: d, z: 1.4 }]} blur={12} kicks={[86]}
    over={<Pop from={400}><Paper x={100} y={380} w={880} rot={-1.5} title="РАПОРТ" rows={[
      { t: "Від лікування відмовляюсь.", delay: 6, hi: true },
      { t: "Дата: 14.03", delay: 46, hi: true },
      { t: "Час: 11:00", delay: 86, hi: true },
    ]} signature={{ delay: 20, label: "Підпис" }} /></Pop>}>
    <Layer><Hospital part="back" monitor="ДЕНЬ 4" /></Layer>
    <Layer><Hospital part="front" /></Layer>
  </Stage>
);

/* I. «Підпис був мій. Майже.» — порівняння підписів */
const Sig: React.FC<{ y: number; label: string; color: string; wobble: number; delay: number }> = ({ y, label, color, wobble, delay }) => {
  const f = useCurrentFrame();
  const draw = interpolate(f, [delay, delay + 22], [700, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: 90, top: y, width: 900, height: 330, background: C.paper, boxShadow: "0 30px 80px #000c", borderLeft: `14px solid ${color}`, padding: "22px 34px" }}>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 30, color }}>{label}</div>
      <svg width={820} height={240}>
        <path d={`M 30 170 Q 110 ${40 + wobble} 170 150 T 330 ${120 - wobble} Q 400 ${60 + wobble * 2} 450 165 T 640 ${110 + wobble} T 790 140`} stroke="#1d3d7a" strokeWidth={9} fill="none" strokeLinecap="round" strokeDasharray={700} strokeDashoffset={draw} />
      </svg>
    </div>
  );
};
const I: React.FC<{ d: number }> = ({ d }) => {
  const f = useCurrentFrame();
  return (
    <Stage dur={d} cam={[{ f: 0, z: 1.3, cx: 600, cy: 1080 }, { f: d, z: 1.36 }]} blur={14} kicks={[42]}
      over={<>
        <Sig y={330} label="ЙОГО ПІДПИС" color={C.blue} wobble={0} delay={0} />
        <Sig y={720} label="У РАПОРТІ" color={C.red} wobble={26} delay={14} />
        {f > 40 && <div style={{ position: "absolute", left: 520, top: 800, width: 260, height: 200, border: `8px solid ${C.red}`, borderRadius: "50%", transform: `scale(${interpolate(f, [40, 48], [1.6, 1], { extrapolateRight: "clamp" })})` }} />}
      </>}>
      <Layer><Hospital part="back" monitor="ДЕНЬ 4" /></Layer>
    </Stage>
  );
};

/* J. «Хто підписав це об 11?» — кліфгенгер */
const J: React.FC<{ d: number }> = ({ d }) => {
  const f = useCurrentFrame();
  return (
    <Stage dur={d} cam={[{ f: 0, ...faceCam(PAT.x, PAT.y, 1, 2.2, 820) }, { f: d, ...faceCam(PAT.x, PAT.y, 1, 2.8, 820) }]} kicks={[32]} flash={[32]} grade="#ffb8a8"
      over={f >= 32 ? <Impact text="11:00" y={250} color={C.red} size={170} sub="ХТО ПІДПИСАВ?" /> : null}>
      <Layer d={0.9}><Hospital part="back" monitor="ДЕНЬ 4" /></Layer>
      <Layer><Hospital part="front" /></Layer>
      <Layer>
        <Puppet look={LOOKS.patient} f={f} keys={[{ ...PAT, f: 0, face: 0.25, lookX: 0, brow: -0.9, eyes: 1.1 }, { f: 32, face: 0.05, eyes: 1.4, brow: -1 }]} />
        <BedFront />
      </Layer>
    </Stage>
  );
};

// межі кадрів = секунди слів × 30
export const SZCH_SHOTS: ShotFn[] = [
  { d: 55, render: (d) => <A d={d} /> }, // 0.00 «Мене оголосили в розшук»
  { d: 106, render: (d) => <B d={d} /> }, // 1.84 «Я лежав під крапельницею. Чотири дні після операції»
  { d: 110, render: (d) => <Cc d={d} /> }, // 5.38 «Осколок у стегні, 14 березня…»
  { d: 107, render: (d) => <D d={d} /> }, // 9.04 «…частина пише, що я самовільно залишив службу»
  { d: 104, render: (d) => <E d={d} /> }, // 12.60 «Ти в СЗЧ. Повертайся, розберемось»
  { d: 135, render: (d) => <F d={d} /> }, // 16.08 «Куди? Я не можу встати… бачив?»
  { d: 32, render: (d) => <G d={d} /> }, // 20.56 «Твій рапорт»
  { d: 114, render: (d) => <H d={d} /> }, // 21.64 «Ти відмовився від лікування, 14 березня, 11 ранку»
  { d: 79, render: (d) => <I d={d} /> }, // 25.42 «Підпис був мій. Майже»
  { d: 66, render: (d) => <J d={d} /> }, // 28.06 «Хто підписав це об 11?»
  { d: 60, render: () => <NextPlate label="ПРОДОВЖЕННЯ — СКОРО" title="ХТО ПІДПИСАВ ОБ 11:00?" /> },
];

export const SZCH_CUES: Cue[] = [
  { s: 0, e: 54, t: "Мене оголосили в розшук.", who: "ВІЙСЬКОВИЙ" },
  { s: 55, e: 107, t: "Я лежав під крапельницею." },
  { s: 108, e: 160, t: "Чотири дні після операції." },
  { s: 161, e: 268, t: "Осколок у стегні. 14 березня мене привезли сюди," },
  { s: 271, e: 377, t: "а тепер частина пише, що я самовільно залишив службу." },
  { s: 378, e: 422, t: "Ти в СЗЧ.", who: "ОФІЦЕР" },
  { s: 424, e: 481, t: "Повертайся, розберемось.", who: "ОФІЦЕР" },
  { s: 482, e: 540, t: "Куди? Я не можу встати.", who: "ВІЙСЬКОВИЙ" },
  { s: 542, e: 616, t: "Я пробував. Не вийшло, бачив?", who: "ВІЙСЬКОВИЙ" },
  { s: 617, e: 648, t: "Твій рапорт.", who: "ОФІЦЕР" },
  { s: 649, e: 762, t: "Ти відмовився від лікування. 14 березня, 11 ранку.", who: "ОФІЦЕР" },
  { s: 763, e: 840, t: "Підпис був мій. Майже." },
  { s: 842, e: 904, t: "Хто підписав це об 11?" },
];

export const SZCH_TOTAL = totalOf(SZCH_SHOTS);

export const ShortSzch: React.FC = () => (
  <EpisodeRunner ep={0} label="HELPUA24" title="ПІДПИС ОБ 11:00" hook="МЕНЕ ОГОЛОСИЛИ|В РОЗШУК" shots={SZCH_SHOTS} cues={SZCH_CUES} plateFrames={60} audio="audio/zm-short-szch-mix.mp3" />
);
