import React from "react";
import { random, useCurrentFrame } from "remotion";
import { Gear, Glow, INK, L, Motes } from "./kit";

export type Pal = { sky: [string, string, string]; sun: string; far: string; mid: string; near: string; ground: string; g2: string; win: string; roof: string };
export const DUSK: Pal = { sky: ["#3b2a6b", "#d3587a", "#ffb35c"], sun: "#ffe09a", far: "#a3507c", mid: "#6e3a70", near: "#48295c", ground: "#5b3560", g2: "#472850", win: "#ffd675", roof: "#8f3f58" };
export const DAWN: Pal = { sky: ["#3f9fd6", "#9ddcea", "#fff0bf"], sun: "#fffbe0", far: "#8fc3cf", mid: "#e2a06f", near: "#c9694f", ground: "#d9b184", g2: "#bd8f66", win: "#fff6d0", roof: "#9c4343" };
export const NIGHTMARE: Pal = { sky: ["#14122f", "#5a1f4e", "#e0533d"], sun: "#ff9d57", far: "#5c234f", mid: "#3d1c47", near: "#26143a", ground: "#331b41", g2: "#251234", win: "#ff8f4a", roof: "#5e2440" };

export const Sky: React.FC<{ p: Pal; sunY?: number; sunX?: number; stop?: boolean }> = ({ p, sunY = 690, sunX = 700, stop = true }) => {
  const f = useCurrentFrame();
  const id = "sky" + p.near.slice(1);
  return (
    <L d={0.15}>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={p.sky[0]} /><stop offset=".38" stopColor={p.sky[1]} /><stop offset=".62" stopColor={p.sky[2]} />
      </linearGradient>
      <rect x={-300} y={-300} width={1700} height={2500} fill={`url(#${id})`} />
      <Glow x={sunX} y={sunY} r={620} c={p.sun} o={0.75} />
      <circle cx={sunX} cy={sunY} r={150} fill={p.sun} />
      {Array.from({ length: 9 }, (_, i) => {
        const y = 180 + random("cy" + i) * 620, x = random("cx" + i) * 1500 - 250 + (stop ? 0 : f * 0.8), w = 130 + random("cw" + i) * 190;
        return <g key={i} fill={i % 2 ? p.sky[1] : p.sky[2]} opacity={0.5}><rect x={x} y={y} width={w * 1.7} height={34} rx={17} /><rect x={x + w * 0.3} y={y - 26} width={w} height={40} rx={20} /></g>;
      })}
    </L>
  );
};

export const Tower: React.FC<{ x: number; y: number; s?: number; p: Pal; gear?: boolean; spin?: number }> = ({ x, y, s = 1, p, gear, spin = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-110 0V-560H110V0Z" fill={p.near} /><path d="M30 0V-560H110V0Z" fill="#000" opacity={0.18} />
    <path d="M-140 -560H140V-600H-140Z" fill={p.roof} /><path d="M-130 -600V-850H130V-600Z" fill={p.near} /><path d="M40 -600V-850H130V-600Z" fill="#000" opacity={0.18} />
    <path d="M-160 -850L0 -1090L160 -850Z" fill={p.roof} /><path d="M0 -1090L160 -850H40Z" fill="#000" opacity={0.2} /><path d="M-4 -1160H4V-1080H-4Z" fill={p.roof} />
    <circle cy={-724} r={98} fill="#d9a036" /><circle cy={-724} r={82} fill="#fff3d2" />
    {Array.from({ length: 12 }, (_, i) => <rect key={i} x={-3} y={-798} width={6} height={16} fill={INK} transform={`rotate(${i * 30} 0 -724)`} />)}
    <rect x={-6} y={-770} width={12} height={50} rx={6} fill={INK} transform={`rotate(${210 + spin / 12} 0 -724)`} />
    <rect x={-4} y={-792} width={8} height={72} rx={4} fill={INK} transform={`rotate(${spin} 0 -724)`} />
    {gear && <Gear x={0} y={-724} r={24} />}
    {[-460, -330, -200].map((yy) => <path key={yy} d={`M-22 ${yy}v-50a22 22 0 0 1 44 0v50Z`} fill={p.win} />)}
    <path d="M-44 0V-90A44 44 0 0 1 44 -90V0Z" fill="#23142f" />
  </g>
);

const Row: React.FC<{ seed: string; base: number; c: string; roof: string; win: string; h: number; w: number; detail?: boolean }> = ({ seed, base, c, roof, win, h, w, detail }) => (
  <>
    {Array.from({ length: Math.ceil(1700 / w) }, (_, i) => {
      const r = (k: string) => random(seed + i + k);
      const x = -310 + i * w, H = h * (0.62 + r("h") * 0.7), W = w * 0.97, top = base - H;
      const cols = detail ? 3 : 2, rows = Math.floor(H / (detail ? 118 : 74));
      return (
        <g key={i}>
          <rect x={x} y={top} width={W} height={H + 900} fill={c} />
          <rect x={x + W * 0.72} y={top} width={W * 0.28} height={H + 900} fill="#120a30" opacity={0.16} />
          {r("t") > 0.45 ? <path d={`M${x - 10} ${top}L${x + W / 2} ${top - w * 0.42}L${x + W + 10} ${top}Z`} fill={roof} /> : <rect x={x - 8} y={top - 20} width={W + 16} height={24} fill={roof} />}
          {r("c") > 0.5 && <rect x={x + W * 0.7} y={top - w * 0.4} width={w * 0.12} height={w * 0.42} fill={roof} />}
          {Array.from({ length: cols * rows }, (_, j) => {
            const ww = W / (cols * 2), wx = x + (W / cols) * (j % cols) + ww / 2, wy = top + 26 + Math.floor(j / cols) * (detail ? 118 : 74);
            const on = random(seed + i + "w" + j) > 0.42;
            return <g key={j}><rect x={wx} y={wy} width={ww} height={ww * 1.45} rx={detail ? 5 : 2} fill={on ? win : "#1d1230"} opacity={on ? 0.95 : 0.35} />
              {detail && <><path d={`M${wx + ww / 2} ${wy}v${ww * 1.45}M${wx} ${wy + ww * 0.7}h${ww}`} stroke={c} strokeWidth={5} /><rect x={wx - 6} y={wy + ww * 1.45} width={ww + 12} height={9} fill={roof} /></>}</g>;
          })}
        </g>);
    })}
  </>
);

export const City: React.FC<{ p: Pal; tower?: boolean; near?: boolean; seed?: string; spin?: number; gear?: boolean; sunY?: number; stop?: boolean }> =
  ({ p, tower = true, near = true, seed = "a", spin = 0, gear, sunY, stop }) => (
    <>
      <Sky p={p} sunY={sunY} stop={stop} />
      <L d={0.35}><Row seed={seed + "f"} base={1130} c={p.far} roof={p.far} win={p.sky[2]} h={360} w={120} /></L>
      {tower && <L d={0.5}><Tower x={330} y={1160} p={p} spin={spin} gear={gear} /></L>}
      <L d={0.62}><Row seed={seed + "m"} base={1170} c={p.mid} roof={p.roof} win={p.win} h={near ? 330 : 250} w={196} detail /></L>
      <L d={1}>
        <rect x={-600} y={1160} width={2300} height={1300} fill={p.ground} />
        <rect x={-600} y={1160} width={2300} height={26} fill={p.g2} />
        {Array.from({ length: 70 }, (_, i) => <rect key={i} x={-560 + random("sx" + i) * 2200} y={1210 + random("sy" + i) * 700} width={60 + random("sw" + i) * 70} height={16} rx={8} fill={p.g2} opacity={0.65} />)}
        {[-60, 1130].map((x) => <g key={x}><rect x={x - 8} y={760} width={16} height={470} fill={p.near} /><path d={`M${x - 34} 760L${x - 24} 680H${x + 24}L${x + 34} 760Z`} fill={p.win} stroke={p.near} strokeWidth={9} /><Glow x={x} y={720} r={170} c={p.win} o={0.6} /></g>)}
      </L>
    </>
  );

export const Workshop: React.FC<{ warm?: boolean }> = ({ warm = true }) => {
  const f = useCurrentFrame();
  const w = warm ? ["#8a4f38", "#6d3b30", "#a9673f"] : ["#4c3a5e", "#392a4b", "#5e4a70"];
  return (
    <>
      <L d={0.5}>
        <rect x={-400} y={-300} width={1900} height={1560} fill={w[0]} />
        {Array.from({ length: 15 }, (_, i) => <rect key={i} x={-400 + i * 130} y={-300} width={10} height={1560} fill={w[1]} />)}
        <path d="M660 420h300v400H660Z" fill={warm ? "#ffd98a" : "#d3587a"} stroke={w[1]} strokeWidth={24} /><path d="M810 420v400M660 620h300" stroke={w[1]} strokeWidth={14} />
        {[[130, 420, 96], [360, 330, 70], [350, 600, 104], [120, 730, 74], [540, 480, 58]].map(([x, y, r], i) => (
          <g key={i}><circle cx={x} cy={y} r={r} fill={["#d9a036", "#4fa7a0", "#c65b4a", "#8174c9", "#6b8f4e"][i]} /><circle cx={x} cy={y} r={r * 0.8} fill="#fff3d2" />
            <rect x={x - 4} y={y - r * 0.6} width={8} height={r * 0.62} rx={4} fill={INK} transform={`rotate(${warm ? f * (3 + i) : 210} ${x} ${y})`} />
            <rect x={x - 5} y={y - r * 0.42} width={10} height={r * 0.44} rx={5} fill={INK} transform={`rotate(${210 + i * 20} ${x} ${y})`} /></g>))}
        <rect x={-100} y={880} width={700} height={24} fill={w[1]} />
        {[20, 150, 270, 400, 500].map((x, i) => <g key={x}><rect x={x} y={880 - 60 - (i % 3) * 24} width={70} height={60 + (i % 3) * 24} rx={10} fill={["#e36f7c", "#4fa7a0", "#e2a63c", "#8174c9", "#6b8f4e"][i]} /><circle cx={x + 35} cy={840 - (i % 3) * 12} r={12} fill="#fff3d2" /></g>)}
      </L>
      <L d={1}><rect x={-500} y={1160} width={2100} height={1200} fill={w[2]} />{Array.from({ length: 9 }, (_, i) => <rect key={i} x={-500} y={1160 + i * 90} width={2100} height={8} fill={w[1]} opacity={0.6} />)}</L>
      <Glow x={810} y={600} r={760} c={warm ? "#ffcf7a" : "#a04a80"} o={0.4} />
      <Motes c="#ffe7ae" />
    </>
  );
};

export const TowerTop: React.FC<{ spin?: number; missing?: boolean; hot?: number }> = ({ spin = 0, missing = true, hot = 0 }) => (
  <>
    <L d={0.4}>
      <rect x={-400} y={-300} width={1900} height={1700} fill="#2c1c46" />
      <Glow x={540} y={560} r={1000} c="#ff9d57" o={0.75} />
      <circle cx={540} cy={560} r={470} fill="#ffc873" /><circle cx={540} cy={560} r={470} fill="none" stroke="#6b3f2e" strokeWidth={46} />
      {Array.from({ length: 12 }, (_, i) => <rect key={i} x={526} y={128} width={28} height={76} rx={8} fill="#54304a" transform={`rotate(${i * 30} 540 560)`} />)}
      <rect x={524} y={280} width={32} height={300} rx={16} fill="#54304a" transform={`rotate(${-150 + spin / 12} 540 560)`} />
      <rect x={530} y={190} width={20} height={390} rx={10} fill="#54304a" transform={`rotate(${spin} 540 560)`} />
      {missing ? <circle cx={540} cy={560} r={66} fill="#2c1c46" stroke="#6b3f2e" strokeWidth={12} /> : <Gear x={540} y={560} r={84} rot={spin * 2} />}
      {hot > 0 && <Glow x={540} y={560} r={760} c="#fff1b0" o={hot} />}
    </L>
    <L d={0.7}>
      <Gear x={30} y={1010} r={200} teeth={16} rot={spin} c="#8a5a3c" hole="#2c1c46" /><Gear x={1060} y={950} r={240} teeth={18} rot={-spin * 0.9} c="#74493a" hole="#2c1c46" />
      <Gear x={1000} y={180} r={150} rot={spin} c="#5e3a4a" hole="#2c1c46" /><Gear x={60} y={160} r={180} rot={-spin} c="#5e3a4a" hole="#2c1c46" />
      {[-40, 1060].map((x) => <rect key={x} x={x} y={-300} width={60} height={1700} fill="#3d2540" />)}
    </L>
    <L d={1}><rect x={-500} y={1170} width={2100} height={1200} fill="#5e3a4a" />{Array.from({ length: 8 }, (_, i) => <rect key={i} x={-500} y={1170 + i * 96} width={2100} height={9} fill="#432840" />)}</L>
    <Motes c="#ffd38a" />
  </>
);
