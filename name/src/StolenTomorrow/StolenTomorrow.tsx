import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import shots from "./shots.json";
import { Cake, Cam, Crow, FOLK, Gear, Glow, INK, KIDS, L, LADA, MORTEN, Motes, Person, lerp, pop, shake } from "./kit";
import { City, DAWN, DUSK, NIGHTMARE, Tower, TowerTop, Workshop } from "./world";

export const STOLEN_TOMORROW_FRAMES = shots.reduce((a, s) => a + s.d, 0);
const G = 1262; // лінія, на якій стоять герої
type P = { f: number; d: number };

const Rays: React.FC<{ x: number; y: number; c: string; o: number; f: number }> = ({ x, y, c, o, f }) => (
  <g opacity={o}>{Array.from({ length: 16 }, (_, i) => <path key={i} d="M0 0L-60 -1900H60Z" fill={c} opacity={0.35} transform={`translate(${x} ${y}) rotate(${i * 22.5 + f * 0.35})`} />)}</g>
);
const Box: React.FC = () => <g transform="translate(20 10)"><path d="M-90 -120H90V20H-90Z" fill="#f3e3ea" stroke={INK} strokeWidth={8} strokeLinejoin="round" /><path d="M-12 -120H12V20H-12Z" fill="#e2543f" /><path d="M0 -122q-50 -50 -56 -6q20 20 56 6q50 -50 56 -6q-20 20 -56 6Z" fill="#e2543f" stroke={INK} strokeWidth={6} /></g>;

const S: Record<string, React.FC<P>> = {
  hook: ({ f, d }) => {
    const hit = 26;
    return <Cam z={lerp(f, 0, d, 1.55, 1.75)} cx={330} cy={440} x={150 + shake(f, hit)} y={260}>
      <City p={DUSK} spin={Math.min(0, f - hit) * 14} />
      {f >= hit && <Glow x={480} y={700} r={lerp(f, hit, hit + 16, 100, 1100)} c="#fff1b0" o={lerp(f, hit, hit + 20, 0.9, 0)} />}
      <Motes c="#ffe2a0" up={f < hit ? 3 : 0.01} />
    </Cam>;
  },
  frozen: ({ f, d }) => <Cam z={lerp(f, 0, d, 1.25, 1.1)} x={lerp(f, 0, d, -80, 50)}>
    <City p={DUSK} seed="b" />
    <L d={0.8}>{[[250, 640], [430, 560], [600, 650]].map(([x, y], i) => <path key={i} d={`M${x} ${y}q30 -40 56 0q26 -40 56 0q-30 -14 -56 14q-26 -28 -56 -14Z`} fill={INK} />)}</L>
    <L d={1}><Person k={FOLK[0]} x={300} y={G} s={0.78} mood="shock" look={0.8} al={30} ar={150} so={0.35} rim="#ffc27a" />
      <Person k={KIDS[1]} x={720} y={G + 20} s={0.55} look={-0.3} mood="shock" ar={120} rim="#ffc27a" seed={3} /></L>
  </Cam>,
  villain: ({ f, d }) => <Cam z={lerp(f, 0, d, 1.5, 1.85)} cy={760} y={60} roll={-3}>
    <TowerTop spin={f * 0.6} />
    <L d={1}><Person k={MORTEN} x={540} y={G + 60} s={1.12} mood={f < 40 ? "calm" : "smug"} look={f < 36 ? -0.7 : 0.4} al={20} ar={lerp(f, 30, 48, 14, 128)} so={0.5} rim="#ffb35c"
      held={<Gear x={0} y={-70} r={64} rot={f * 3} ink />} /></L>
    {f > 40 && <Glow x={690} y={520} r={90} c="#ffffff" o={lerp(f, 40, 58, 1, 0)} />}
  </Cam>,
  toys: ({ f, d }) => <Cam z={lerp(f, 0, d, 1.02, 1.16)}>
    <Workshop />
    <L d={1}>
      <Person k={{ ...MORTEN, hair: "bald" }} x={310} y={G} s={0.98} mood="happy" look={0.8} ar={76} al={24}
        held={<g transform={`rotate(${Math.sin(f / 5) * 9})`}><rect x={-52} y={-84} width={104} height={84} rx={14} fill="#4fa7a0" stroke={INK} strokeWidth={7} /><rect x={-36} y={-150} width={72} height={64} rx={12} fill="#7cc9c0" stroke={INK} strokeWidth={7} /><circle cx={-14} cy={-120} r={9} fill={INK} /><circle cx={14} cy={-120} r={9} fill={INK} /><path d="M0 -150v-26" stroke={INK} strokeWidth={7} /><circle cy={-182} r={10} fill="#e2543f" /></g>} />
      {KIDS.slice(0, 2).map((k, i) => <Person key={i} k={k} x={690 + i * 210} y={G + 26 - Math.abs(Math.sin(f / 5 + i)) * 34} s={0.56} mood="happy" look={-0.9} al={150} ar={140} seed={i + 1} />)}
    </L>
  </Cam>,
  notice: ({ f, d }) => <Cam z={lerp(f, 0, d, 1.1, 1.24)} x={shake(f, 34, 20)}>
    <Workshop warm={false} />
    <L d={1}><Person k={{ ...MORTEN, hair: "bald" }} x={300} y={G} s={1} mood={f < 34 ? "calm" : "sad"} look={0.9} ar={92} so={0.42} /></L>
    <g transform={`translate(720 ${lerp(f, 0, 16, 300, 800)}) rotate(${lerp(f, 0, 16, 24, 6)}) scale(1.05)`}>
      <path d="M-180 -240H180V240H-180Z" fill="#f6ead2" stroke={INK} strokeWidth={8} /><rect x={-180} y={-240} width={360} height={64} fill="#c65b4a" stroke={INK} strokeWidth={8} />
      {[-120, -80, -40].map((y, i) => <rect key={y} x={-140} y={y} width={280 - i * 50} height={14} rx={7} fill="#b9a78c" />)}
      <path d="M-90 170V60L0 0L90 60V170Z" fill="#8a4f38" /><rect x={-24} y={96} width={48} height={74} fill="#ffd98a" />
      {f >= 34 && <g transform={`scale(${lerp(f, 34, 40, 2.4, 1)})`}><path d="M-130 -20L130 190M130 -20L-130 190" stroke="#d8242f" strokeWidth={34} strokeLinecap="round" /></g>}
    </g>
  </Cam>,
  steal: ({ f, d }) => { const out = lerp(f, 40, 52, 0, 1);
    return <Cam z={lerp(f, 0, d, 1.08, 1.22)} x={shake(f, 44, 30)} y={shake(f, 45, 18)}>
      <TowerTop spin={f < 44 ? f * 2 : 88} missing={f >= 44} />
      <L d={1}><Person k={MORTEN} x={540} y={G + 20} s={0.98} mood={f < 44 ? "angry" : "smug"} al={lerp(f, 44, 60, 160, 40)} ar={lerp(f, 40, 52, 168, 128)} so={0.55} rim="#ffcf7a" /></L>
      {f >= 44 && <><Glow x={540 + 250 * out} y={620 + 10 * out} r={300} c="#ffd34f" o={0.9} /><Gear x={540 + 250 * out} y={620 + 10 * out} r={110} rot={f * 6} ink />
        {Array.from({ length: 18 }, (_, i) => { const a = random("sp" + i) * 6.28, r = (f - 44) * (9 + random("sr" + i) * 16); return <circle key={i} cx={760 + Math.cos(a) * r} cy={620 + Math.sin(a) * r + (f - 44) ** 2 * 0.35} r={9} fill="#ffe08a" opacity={lerp(f, 50, 76, 1, 0)} />; })}</>}
    </Cam>; },
  loop: ({ f }) => { const n = f < 40 ? 0 : f < 64 ? 1 : f < 82 ? 2 : 3; const st = [0, 40, 64, 82][n], len = [40, 24, 18, 14][n]; const k = (f - st) / len;
    return <Cam z={1.12 + n * 0.12} x={shake(f, st, n ? 22 : 0)}>
      <City p={DUSK} seed="c" spin={k * 360} />
      <L d={1}><Person k={FOLK[2]} x={-60 + k * 950} y={G} s={0.82} walk mood="happy" look={0.6} rim="#ffc27a" />
        <Person k={KIDS[0]} x={1040 - k * 500} y={G + 40} s={0.55} walk flip mood="happy" look={0.6} seed={2} /></L>
    </Cam>; },
  crowd: ({ f, d }) => <Cam z={lerp(f, 0, d, 1.2, 1.05)}>
    <City p={DUSK} seed="d" tower={false} />
    <L d={1}>{[FOLK[0], KIDS[2], FOLK[1], KIDS[0], FOLK[2]].map((k, i) => <Person key={i} k={k} x={130 + i * 205} y={G + (i % 2) * 34} s={i % 2 ? 0.56 : 0.8} mood="happy" look={Math.sin(f / 14 + i) * 0.7} seed={i * 2} ar={i === 2 ? 150 + Math.sin(f / 3) * 16 : 16} rim="#ffc27a" />)}</L>
  </Cam>,
  lada: ({ f, d }) => <Cam z={lerp(f, 0, d, 1.15, 1.35)} cy={900} roll={2}>
    <City p={DUSK} seed="e" />
    <L d={1}><Person k={LADA} x={lerp(f, 0, 34, -160, 520)} y={G} s={1.12} walk={f < 34} mood={f < 50 ? "happy" : "angry"} look={f < 50 ? 0.6 : -0.6} ar={84} held={<Box />} rim="#ffd08a" /></L>
  </Cam>,
  cake: ({ f, d }) => <Cam z={lerp(f, 0, d, 1.05, 1.28)} cy={1050}>
    <Workshop warm={false} />
    <L d={1}><rect x={190} y={1130} width={700} height={40} rx={12} fill="#a9673f" stroke={INK} strokeWidth={8} /><rect x={260} y={1170} width={50} height={600} fill="#8a4f38" /><rect x={770} y={1170} width={50} height={600} fill="#8a4f38" />
      <Cake x={540} y={1116} s={1.35} mold={f > 14 ? 1 : 0} /></L>
    <g transform={`translate(540 ${430 + shake(f, 18, 14)})`}><rect x={-190} y={-130} width={380} height={270} rx={24} fill="#fff3d2" stroke={INK} strokeWidth={9} /><path d="M-190 -60V-106Q-190 -130 -166 -130H166Q190 -130 190 -106V-60Z" fill="#e2543f" stroke={INK} strokeWidth={9} />
      <text y={96} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={150} fill={INK}>{Math.round(lerp(f, 6, 58, 1, 400))}</text></g>
  </Cam>,
  cakeeye: ({ f, d }) => <Cam z={lerp(f, 0, d, 1.9, 2.2)} cy={1010} cx={540} y={-70} roll={-4}>
    <Workshop warm={false} /><L d={1}><rect x={0} y={1130} width={1080} height={800} fill="#a9673f" /><Cake x={540} y={1116} s={1.35} eye={pop(f, 14)} look={f < 34 ? -1 : lerp(f, 34, 40, -1, 1)} /></L>
  </Cam>,
  march: ({ f, d }) => <Cam z={lerp(f, 0, d, 1.02, 1.12)} x={lerp(f, 0, d, 60, -60)}>
    <City p={NIGHTMARE} tower={false} near={false} seed="g" sunY={640} /><L d={0.7}><Tower x={730} y={1180} s={1.12} p={NIGHTMARE} /></L>
    <Glow x={700} y={400} r={420} c="#ff9d57" o={0.5 + Math.sin(f / 6) * 0.12} />
    <L d={1}><rect x={-600} y={1160} width={2300} height={900} fill={NIGHTMARE.ground} /><path d="M560 1160H760L640 2000H-60Z" fill={NIGHTMARE.g2} /><Person k={LADA} x={lerp(f, 0, d, 150, 430)} y={G + 20} s={0.9} walk mood="angry" look={0.8} ar={80} held={<Box />} so={0.45} rim="#ff9d57" /></L>
    <Motes c="#ff9d57" />
  </Cam>,
  crows: ({ f, d }) => <Cam z={lerp(f, 0, d, 1, 1.2)} roll={lerp(f, 0, d, 3, -3)}>
    <City p={NIGHTMARE} tower={false} near={false} seed="h" />
    {Array.from({ length: 9 }, (_, i) => { const t = Math.max(0, f - i * 3) / d; const a = (i * 0.37) % 1, b = (i * 0.618) % 1, c = (i * 0.27) % 1; return <Crow key={i} x={1250 - t * (420 + a * 1050)} y={150 + b * 820 + Math.sin(f / 8 + i) * 34 + t * 160} s={0.3 + t * (0.4 + c * 1.1)} ph={i} />; })}
    <Motes c="#ff9d57" up={4} />
  </Cam>,
  throw: ({ f, d }) => <Cam z={lerp(f, 0, 24, 1.3, 1.1)} x={shake(f, 28, 24)}>
    <City p={NIGHTMARE} tower={false} near={false} seed="g" />
    {f > 26 && <g opacity={0.5}>{Array.from({ length: 20 }, (_, i) => <rect key={i} x={((random("ln" + i) * 1500 + f * 90) % 1700) - 400} y={random("ly" + i) * 1200} width={300} height={7} fill="#ffe2a0" />)}</g>}
    <L d={1}><Person k={LADA} x={330} y={G} s={1.1} mood="angry" look={0.9} al={40} ar={f < 26 ? lerp(f, 0, 22, 90, 178) : lerp(f, 26, 32, 178, 82)} so={0.4} rim="#ff9d57" />
      <g transform={`translate(${f < 28 ? 470 : 470 + (f - 28) * 26} ${f < 28 ? lerp(f, 0, 22, 860, 700) : 700 - (f - 28) * 6}) rotate(${f < 28 ? 0 : (f - 28) * 9}) scale(${lerp(f, 28, d, 1, 1.7)})`}><Cake x={0} y={60} s={0.7} eye={1} look={1} /></g></L>
  </Cam>,
  splat: ({ f, d }) => <Cam z={lerp(f, 0, d, 1.12, 1.24)} x={shake(f, 2, 40)} y={shake(f, 3, 24)}>
    <City p={NIGHTMARE} tower={false} near={false} seed="h" />
    {Array.from({ length: 6 }, (_, i) => { const y0 = 330 + (i % 3) * 210, fall = Math.max(0, f - 12 - i * 5); return <Crow key={i} x={190 + (i % 3) * 330 + (i > 2 ? 90 : 0)} y={Math.min(y0 + (i > 2 ? 90 : 0) + fall * fall * 1.1, 1200 + (i % 2) * 60)} s={0.85} cream flip={i % 2 === 0} />; })}
    {Array.from({ length: 34 }, (_, i) => { const a = random("ca" + i) * 6.28, r = Math.sqrt(f) * (50 + random("cb" + i) * 110); return <circle key={i} cx={540 + Math.cos(a) * r} cy={640 + Math.sin(a) * r + f * f * 0.2} r={12 + random("cc" + i) * 34} fill={i % 3 ? "#d9ecc4" : "#fff3f6"} />; })}
  </Cam>,
  meet: ({ f, d }) => <Cam z={lerp(f, 0, d, 1, 1.12)}>
    <TowerTop spin={f * 0.3} />
    <L d={1}><Person k={MORTEN} x={790} y={G} s={0.98} flip mood="angry" look={0.8} so={0.5} rim="#ffb35c" ar={70} held={<Gear x={0} y={-60} r={62} rot={f * 2} ink />} />
      <Person k={LADA} x={lerp(f, 0, 30, -140, 270)} y={G + 24} s={0.84} walk={f < 30} mood="angry" look={0.9} so={0.4} rim="#ffb35c" /></L>
  </Cam>,
  line1: ({ f, d }) => <Cam z={lerp(f, 0, d, 1.65, 1.9)} cy={700} y={90} roll={2}><TowerTop spin={f * 0.3} /><L d={1}><Person k={MORTEN} x={560} y={G + 60} s={1.12} flip mood={f < 46 ? "angry" : "sad"} look={0.8} ar={lerp(f, 20, 40, 30, 80)} so={0.5} rim="#ffb35c" /></L></Cam>,
  line2: ({ f, d }) => <Cam z={lerp(f, 0, d, 1.6, 1.95)} cy={740} y={110} roll={-2}><TowerTop spin={f * 0.3} /><L d={1}><Person k={LADA} x={520} y={G + 60} s={1.12} mood={f < 40 ? "calm" : "sad"} look={0.8} so={0.36} rim="#ffcf7a" ar={lerp(f, 24, 44, 14, 60)} /></L></Cam>,
  kids: ({ f, d }) => <Cam z={lerp(f, 0, d, 1.35, 1.1)}>
    <City p={DUSK} seed="d" />
    <L d={1}><g stroke="#7a4a3a" strokeWidth={14}><path d="M700 1240V760H980V1240" fill="none" /></g>
      {[820, 890, 960, 1030, 1100].map((y, i) => <path key={y} d={`M700 ${y}h${i % 2 ? 34 : 60}`} stroke="#ffe2a0" strokeWidth={8} />)}
      <path d="M690 928H990" stroke="#e2543f" strokeWidth={12} strokeDasharray="24 14" opacity={0.6 + 0.4 * Math.sin(f / 4)} />
      <Person k={KIDS[0]} x={840} y={G} s={0.5} mood="sad" look={-0.3} rim="#ffc27a" /><Person k={KIDS[1]} x={250} y={G + 10} s={0.56} mood="sad" look={0.7} rim="#ffc27a" seed={2} /><Person k={KIDS[2]} x={480} y={G + 44} s={0.56} mood="sad" look={0.6} rim="#ffc27a" seed={5} /></L>
    <Motes c="#ffe2a0" up={0.05} />
  </Cam>,
  return: ({ f, d }) => { const put = 48; const k = lerp(f, 18, put, 0, 1);
    return <Cam z={lerp(f, 0, d, 1.1, 1.3)} cy={700} x={shake(f, put, 30)}>
      <TowerTop spin={f < put ? 0 : (f - put) ** 1.5} missing={f < put} hot={lerp(f, put, d, 0, 1)} />
      {f >= put && <Rays x={540} y={600} c="#fff1b0" o={lerp(f, put, put + 20, 0, 1)} f={f} />}
      <L d={1}><Person k={MORTEN} x={540} y={G + 40} s={0.92} mood={f < put ? "sad" : "happy"} tear={f < put} al={24} ar={lerp(f, 10, put, 60, 172)} so={0.45} rim="#ffe08a" /></L>
      {f < put && <><Glow x={690 - 150 * k} y={960 - 370 * k} r={230} c="#ffd34f" /><Gear x={690 - 150 * k} y={960 - 370 * k} r={86} rot={f * 4} ink /></>}
    </Cam>; },
  dawn: ({ f, d }) => <Cam z={lerp(f, 0, d, 1.3, 1.02)}>
    <City p={DAWN} seed="b" sunY={lerp(f, 0, d, 980, 520)} spin={f * 9} stop={false} />
    <L d={0.8}>{[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${f * 9 + i * 90 - 160} ${560 + (i % 2) * 70}q30 ${-30 - Math.sin(f / 2 + i) * 26} 50 0q20 ${-30 - Math.sin(f / 2 + i) * 26} 50 0q-26 -8 -50 14q-24 -22 -50 -14Z`} fill={INK} />)}</L>
    <L d={1}>{[FOLK[0], KIDS[1], FOLK[1], KIDS[0]].map((k, i) => <Person key={i} k={k} x={180 + i * 240} y={G + (i % 2) * 30 - Math.abs(Math.sin(f / 5 + i)) * 46} s={i % 2 ? 0.58 : 0.8} mood="happy" al={155} ar={155} so={0.12} shade="#b0603a" seed={i} />)}</L>
    <Motes c="#fff" up={3} />
  </Cam>,
  ruin: ({ f, d }) => <Cam z={lerp(f, 0, d, 1.06, 1.18)} x={shake(f, 22, 34)}>
    <City p={DAWN} seed="k" tower={false} spin={f * 9} />
    <L d={1}>
      {f < 24 ? <g><path d="M330 1220V820H770V1220Z" fill="#8a4f38" stroke={INK} strokeWidth={8} /><path d="M280 830L550 600L820 830Z" fill="#7c2f4a" stroke={INK} strokeWidth={8} /><circle cx={550} cy={740} r={54} fill="#fff3d2" stroke={INK} strokeWidth={8} /><rect x={490} y={1010} width={120} height={210} fill="#ffd98a" stroke={INK} strokeWidth={8} /></g>
        : <g stroke={INK} strokeWidth={8} strokeLinejoin="round"><path d="M260 1230L330 1110L420 1150L500 1040L600 1120L690 1070L760 1160L860 1230Z" fill="#8a4f38" /><path d="M400 1090L620 1000L640 1040L430 1140Z" fill="#7c2f4a" /><circle cx={690} cy={1140} r={54} fill="#fff3d2" /></g>}
      {f >= 22 && Array.from({ length: 16 }, (_, i) => <circle key={i} cx={550 + (random("du" + i) - 0.5) * (300 + (f - 22) * 14)} cy={1180 - random("dv" + i) * (f - 22) * 9} r={50 + random("dw" + i) * 70} fill="#e9d3b0" opacity={lerp(f, 24, 70, 0.95, 0)} />)}
      <g transform={`rotate(${interpolate(f, [0, 22, 44, 66, 90], [48, -4, -30, -8, -18])} 800 -200)`}><path d="M800 -200V850" stroke={INK} strokeWidth={16} /><circle cx={800} cy={920} r={96} fill="#4a4f66" stroke={INK} strokeWidth={9} /><circle cx={770} cy={888} r={26} fill="#7f87a5" /></g>
    </L>
  </Cam>,
  tent: ({ f, d }) => { const p = pop(f, 8, 18);
    return <Cam z={lerp(f, 0, d, 1.22, 1.05)}>
      <City p={DAWN} seed="k" sunY={520} spin={f * 9} stop={false} />
      <L d={1}>
        <g transform={`translate(540 1230) scale(${0.2 + 0.8 * p} ${p})`} stroke={INK} strokeWidth={8} strokeLinejoin="round">
          <path d="M-330 0V-430H330V0Z" fill="#a9673f" /><path d="M-390 -410L-330 -620H330L390 -410Z" fill="#fff3d2" />
          {[-3, -1, 1].map((i) => <path key={i} d={`M${i * 110} -620H${(i + 1) * 110}L${(i + 1) * 130} -410H${i * 130}Z`} fill="#e2543f" />)}
          <rect x={-270} y={-760} width={540} height={124} rx={18} fill="#4fa7a0" /><text y={-674} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={72} fill="#fff" stroke="none">ГОДИННИКИ</text>
        </g>
        <Person k={MORTEN} x={540} y={G - 10} s={0.78} mood={f < 44 ? "shock" : "happy"} tear={f > 60} al={26} ar={f < 50 ? 20 : 150 + Math.sin(f / 4) * 14} so={0.15} shade="#b0603a" />
        <rect x={270} y={1110} width={540} height={130} rx={10} fill="#c98a5a" stroke={INK} strokeWidth={8} />
        <Person k={KIDS[0]} x={170} y={G + 50} s={0.58} mood="happy" look={0.8} al={150} ar={150} so={0.12} seed={1} /><Person k={KIDS[2]} x={910} y={G + 50} s={0.58} mood="happy" look={-0.8} al={150} ar={150} so={0.12} seed={4} />
      </L>
      {Array.from({ length: 46 }, (_, i) => <rect key={i} x={random("k" + i) * 1080} y={((random("ky" + i) * 1500 + f * 9) % 1500) - 100} width={20} height={12} fill={["#e2543f", "#4fa7a0", "#f0b429", "#8174c9"][i % 4]} transform={`rotate(${f * 8 + i * 40} ${random("k" + i) * 1080 + 10} ${((random("ky" + i) * 1500 + f * 9) % 1500) - 94})`} opacity={lerp(f, 20, 28, 0, 1)} />)}
    </Cam>; },
  end: ({ f, d }) => { const o = pop(f, 58, 8);
    return <Cam z={lerp(f, 0, d, 1, 1.16)} cy={1000} x={shake(f, 58, 26)}>
      <TowerTop spin={f * 0.4} missing={false} />
      <rect x={-100} y={-100} width={1300} height={2200} fill="#0e0820" opacity={0.5} />
      <Glow x={540} y={1000} r={560} c="#8fd06a" o={0.35 + o * 0.45} />
      <L d={1}>
        <Cake x={540} y={1170} s={1.1} eye={o} look={f < 86 ? 0 : 1} />
        <g transform={`translate(${o * 330} ${-o * 260}) rotate(${o * 40} 540 1000)`}><path d="M320 1190V800H760V1190Z" fill="#f3e3ea" stroke={INK} strokeWidth={9} opacity={1 - o} /><path d="M296 830V760H784V830Z" fill="#fff" stroke={INK} strokeWidth={9} /><path d="M500 760H580V830H500Z" fill="#e2543f" /></g>
        <Person k={LADA} x={175} y={G + 60} s={0.6} mood="shock" look={0.9} al={40} ar={130} so={0.45} /><Person k={MORTEN} x={905} y={G + 60} s={0.62} flip mood="shock" look={0.9} ar={130} so={0.45} />
      </L>
    </Cam>; },
};

const Caption: React.FC<{ t: string; f: number; d: number }> = ({ t, f, d }) => {
  let hot = false;
  const words = t.split(" ").map((w) => { if (w.startsWith("*")) hot = true; const r = { w: w.replace(/\*/g, ""), hot }; if (w.lastIndexOf("*") > 0) hot = false; return r; });
  const step = Math.min(5, (d * 0.42) / words.length);
  return (
    <div style={{ position: "absolute", left: 70, right: 130, top: 1345, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "4px 20px", fontFamily: "Inter, Arial, sans-serif", fontWeight: 900, lineHeight: 1.14 }}>
      {words.map((w, i) => { const p = pop(f, 2 + i * step, 8);
        return <span key={i} style={{ fontSize: w.hot ? 88 : 74, color: w.hot ? "#ffd23f" : "#fff", opacity: Math.min(1, p * 2), transform: `translateY(${(1 - p) * 34}px) scale(${0.7 + 0.3 * p})`, WebkitTextStroke: `16px ${INK}`, paintOrder: "stroke fill" }}>{w.w}</span>; })}
    </div>);
};

const Shot: React.FC<{ s: (typeof shots)[number]; i: number }> = ({ s, i }) => {
  const f = useCurrentFrame();
  const C = S[s.id];
  const flash = ["frozen", "splat", "dawn"].includes(s.id) ? lerp(f, 0, 10, 0.95, 0) : i ? lerp(f, 0, 4, 0.25, 0) : 0;
  return (
    <AbsoluteFill style={{ background: "#1a1030", overflow: "hidden" }}>
      <C f={f} d={s.d} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 42%,transparent 52%,rgba(18,8,40,.5) 100%),linear-gradient(transparent 62%,rgba(18,8,40,.55) 85%)" }} />
      <Caption t={s.t} f={f} d={s.d} />
      {flash > 0 && <AbsoluteFill style={{ background: "#fff6dc", opacity: flash }} />}
    </AbsoluteFill>);
};

export const StolenTomorrow: React.FC = () => (
  <AbsoluteFill style={{ background: "#1a1030" }}>
    {shots.map((s, i) => { const from = shots.slice(0, i).reduce((a, x) => a + x.d, 0); return <Sequence key={s.id} from={from} durationInFrames={s.d}><Shot s={s} i={i} /></Sequence>; })}
    <Audio src={staticFile("audio/stolen-tomorrow.mp3")} />
  </AbsoluteFill>
);
