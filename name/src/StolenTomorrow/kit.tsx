import React from "react";
import { Easing, interpolate, random, useCurrentFrame } from "remotion";

export const INK = "#241726";
export const lerp = (f: number, a: number, b: number, x: number, y: number) =>
  interpolate(f, [a, b], [x, y], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
export const pop = (f: number, at: number, len = 12) =>
  interpolate(f, [at, at + len], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.back(1.9)),
  });
export const shake = (f: number, at: number, amp = 26) => {
  const k = f - at;
  return k < 0 || k > 12 ? 0 : (k % 2 ? 1 : -1) * amp * (1 - k / 12);
};

/** Камера: шари з різною глибиною d рухаються з різною швидкістю. */
const CamCtx = React.createContext({ z: 1, x: 0, y: 0, cx: 540, cy: 900 });
export const Cam: React.FC<{
  z?: number; x?: number; y?: number; cx?: number; cy?: number; roll?: number;
  children: React.ReactNode;
}> = ({ z = 1, x = 0, y = 0, cx = 540, cy = 900, roll = 0, children }) => (
  <CamCtx.Provider value={{ z, x, y, cx, cy }}>
    <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute" }}>
      <g transform={`rotate(${roll} 540 960)`}>{children}</g>
    </svg>
  </CamCtx.Provider>
);
export const L: React.FC<{ d: number; children: React.ReactNode }> = ({ d, children }) => {
  const c = React.useContext(CamCtx);
  const s = 1 + (c.z - 1) * d;
  return (
    <g transform={`translate(${c.cx + c.x * d} ${c.cy + c.y * d}) scale(${s}) translate(${-c.cx} ${-c.cy})`}>
      {children}
    </g>
  );
};

export const Glow: React.FC<{ x: number; y: number; r: number; c: string; o?: number }> = ({ x, y, r, c, o = 1 }) => {
  const id = `g${c.replace("#", "")}`;
  return (
    <>
      <radialGradient id={id}>
        <stop offset="0" stopColor={c} stopOpacity="1" />
        <stop offset=".35" stopColor={c} stopOpacity=".45" />
        <stop offset="1" stopColor={c} stopOpacity="0" />
      </radialGradient>
      <circle cx={x} cy={y} r={r} fill={`url(#${id})`} opacity={o} />
    </>
  );
};

export const Motes: React.FC<{ c: string; n?: number; up?: number; seed?: string }> = ({ c, n = 34, up = 1.6, seed = "m" }) => {
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const r = (k: string) => random(seed + i + k);
        const y = (((r("y") * 1900 - f * up * (0.5 + r("s"))) % 1900) + 1900) % 1900;
        return (
          <circle key={i} cx={r("x") * 1080 + Math.sin(f / 22 + i) * 22} cy={y} r={2 + r("r") * 6}
            fill={c} opacity={0.25 + 0.5 * Math.abs(Math.sin(f / 15 + i))} />
        );
      })}
    </>
  );
};

export const gearPath = (r: number, teeth: number, depth = 0.17) => {
  const p: string[] = [];
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * Math.PI * 2;
    const s = (Math.PI * 2) / teeth;
    [[0, r], [0.12, r * (1 + depth)], [0.42, r * (1 + depth)], [0.54, r]].forEach(([k, R]) =>
      p.push(`${(Math.cos(a + s * k) * R).toFixed(1)} ${(Math.sin(a + s * k) * R).toFixed(1)}`));
  }
  return `M${p.join("L")}Z`;
};
export const Gear: React.FC<{ x: number; y: number; r: number; teeth?: number; rot?: number; c?: string; hole?: string; ink?: boolean }> =
  ({ x, y, r, teeth = 12, rot = 0, c = "#e2a63c", hole = "#5a3420", ink }) => (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <path d={gearPath(r, teeth)} fill={c} stroke={ink ? INK : "none"} strokeWidth={7} strokeLinejoin="round" />
      <circle r={r * 0.78} fill="#000" opacity={0.13} />
      <circle r={r * 0.66} fill={c} />
      {[0, 1, 2, 3, 4].map((i) => (
        <circle key={i} cx={Math.cos(i * 1.2566) * r * 0.42} cy={Math.sin(i * 1.2566) * r * 0.42} r={r * 0.13} fill={hole} />
      ))}
      <circle r={r * 0.16} fill={hole} />
    </g>
  );

export type Look = {
  skin: string; coat: string; coat2: string; pants: string;
  hair: "bun" | "tophat" | "cap" | "tuft" | "bob" | "bald"; hairC: string;
  monocle?: boolean; beard?: boolean; scarf?: string; long?: boolean;
};
export const MORTEN: Look = { skin: "#e8c3a4", coat: "#7c2f4a", coat2: "#c98a35", pants: "#2f2740", hair: "tophat", hairC: "#efe6da", monocle: true, beard: true, long: true };
export const LADA: Look = { skin: "#d99a6c", coat: "#f0b429", coat2: "#fff1c9", pants: "#31597a", hair: "bun", hairC: "#4a2440", scarf: "#e2543f" };
export const KIDS: Look[] = [
  { skin: "#f0c19a", coat: "#4fa7a0", coat2: "#fff", pants: "#3c4a6b", hair: "tuft", hairC: "#c5602c" },
  { skin: "#a86c48", coat: "#e36f7c", coat2: "#fff", pants: "#4b3560", hair: "bob", hairC: "#2b1b2a" },
  { skin: "#f3cfae", coat: "#8174c9", coat2: "#fff", pants: "#2f4858", hair: "cap", hairC: "#d9483b" },
];
export const FOLK: Look[] = [
  { skin: "#e6b08a", coat: "#3f7f8c", coat2: "#fff", pants: "#2d3550", hair: "cap", hairC: "#6b4a2f" },
  { skin: "#8f5a3c", coat: "#c65b4a", coat2: "#fff", pants: "#3a2a44", hair: "bob", hairC: "#1f1622" },
  { skin: "#f1c9a8", coat: "#6b8f4e", coat2: "#fff", pants: "#4a3a2c", hair: "bald", hairC: "#000" },
];
export type Mood = "calm" | "angry" | "sad" | "happy" | "shock" | "smug";

/** Персонаж. Точка (x,y) — підошви. Кути рук: 0 = вниз, 90 = убік, 180 = угору. */
export const Person: React.FC<{
  k: Look; x: number; y: number; s?: number; mood?: Mood; look?: number; flip?: boolean;
  al?: number; ar?: number; walk?: boolean; shade?: string; so?: number; rim?: string;
  held?: React.ReactNode; seed?: number; eyes?: string; tear?: boolean;
}> = ({ k, x, y, s = 1, mood = "calm", look = 0, flip, al = 14, ar = 14, walk, shade = "#2a1a55", so = 0.25, rim, held, seed = 0, eyes, tear }) => {
  const f = useCurrentFrame();
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const breathe = Math.sin((f + seed * 17) / 13);
  const ph = f / 4 + seed;
  const bob = walk ? -Math.abs(Math.sin(ph)) * 16 : breathe * 3;
  const blinkT = (f + seed * 23 + 12) % 68;
  const lid = blinkT < 5 && mood !== "shock" ? [0.6, 0.1, 0.05, 0.4, 0.8][blinkT] : 1;
  const step = walk ? Math.sin(ph) * 38 : 0;
  const sq = mood === "shock" ? 1.14 : mood === "happy" ? 1.02 : mood === "calm" ? 1 : 0.86;
  const arm = (side: 1 | -1, deg: number) => {
    const a = ((deg + (walk ? Math.sin(ph) * side * 16 : breathe * 2)) * Math.PI) / 180;
    const sx = side * 74, sy = -318;
    const hx = sx + side * Math.sin(a) * 158, hy = sy + Math.cos(a) * 158;
    const mx = (sx + hx) / 2 + side * 16, my = (sy + hy) / 2 + 12;
    const d = `M${sx} ${sy}Q${mx} ${my} ${hx} ${hy}`;
    return { hx, hy, el: (
      <g key={side}>
        <path d={d} stroke={INK} strokeWidth={50} fill="none" strokeLinecap="round" />
        <circle cx={hx} cy={hy} r={29} fill={INK} />
        <path d={d} stroke={k.coat} strokeWidth={36} fill="none" strokeLinecap="round" />
        <circle cx={hx} cy={hy} r={22} fill={k.skin} />
      </g>) };
  };
  const R = arm(1, ar), A = arm(-1, al);
  const bodyD = k.long
    ? "M-84 -340Q0 -372 84 -340L122 -66Q0 -34 -122 -66Z"
    : "M-82 -340Q0 -372 82 -340L92 -130Q0 -104 -92 -130Z";
  const headD = "M0 -690C96 -690 140 -616 138 -520C136 -416 84 -362 0 -362C-84 -362 -136 -416 -138 -520C-140 -616 -96 -690 0 -690Z";
  const browY = mood === "shock" ? -628 : mood === "happy" ? -616 : -594;
  const tilt = { calm: 0, angry: 17, smug: 10, sad: -15, happy: -5, shock: -7 }[mood];
  const mouth = {
    calm: "M-26 -432Q0 -424 26 -432", angry: "M-36 -420Q0 -450 36 -420", smug: "M-28 -430Q16 -412 42 -446",
    sad: "M-30 -418Q0 -444 30 -418", happy: "M-46 -450Q0 -386 46 -450Z", shock: "M0 -456C24 -456 26 -404 0 -404C-26 -404 -24 -456 0 -456Z",
  }[mood];
  const open = mood === "happy" || mood === "shock";
  return (
    <g transform={`translate(${x} ${y}) scale(${(flip ? -1 : 1) * s} ${s})`}>
      <ellipse cx={0} cy={2} rx={132} ry={20} fill="#120a24" opacity={0.35} />
      {[-1, 1].map((sd) => {
        const dx = sd * step, up = walk ? Math.max(0, Math.cos(ph) * sd) * 26 : 0;
        return (
          <g key={sd}>
            <path d={`M${sd * 36} -150L${sd * 38 + dx} ${-24 - up}`} stroke={INK} strokeWidth={56} strokeLinecap="round" />
            <path d={`M${sd * 36} -150L${sd * 38 + dx} ${-24 - up}`} stroke={k.pants} strokeWidth={42} strokeLinecap="round" />
            <path d={`M${sd * 38 + dx - 34} ${-up}q0 -36 34 -36q44 0 50 36Z`} fill="#38243a" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
          </g>);
      })}
      <g transform={`translate(0 ${bob}) rotate(${walk ? 4 : 0})`}>
        {A.el}
        <path d={bodyD} fill={k.coat} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        <clipPath id={uid + "b"}><path d={bodyD} /></clipPath>
        <g clipPath={`url(#${uid}b)`}>
          <path d="M-16 -360H16V0H-16Z" fill={k.coat2} opacity={0.9} />
          {[-290, -235, -180].map((yy) => <circle key={yy} cx={0} cy={yy} r={8} fill={INK} />)}
          <path d="M26 -400H200V0H60Z" fill={shade} opacity={so + 0.1} />
          {rim && <path d={bodyD} fill="none" stroke={rim} strokeWidth={22} strokeDasharray="0 0" transform="translate(9 5)" opacity={0.55} />}
        </g>
        {k.scarf && (
          <g stroke={INK} strokeWidth={7} strokeLinejoin="round" fill={k.scarf}>
            <path d={`M-60 -346Q-170 ${-330 + Math.sin(f / 6) * 22} -226 ${-300 + Math.sin(f / 6 - 1) * 42}l14 52Q-140 -290 -44 -310Z`} />
            <path d="M-92 -372Q0 -330 92 -372L88 -318Q0 -286 -88 -318Z" />
          </g>)}
        {k.hair === "bob" && <path d="M-156 -400C-190 -640 -110 -722 0 -722C110 -722 190 -640 156 -400Z" fill={k.hairC} stroke={INK} strokeWidth={8} />}
        {k.hair === "bun" && <><circle cx={-54} cy={-732} r={58} fill={k.hairC} stroke={INK} strokeWidth={8} />
          <path d="M-152 -470C-184 -640 -110 -716 0 -716C110 -716 184 -640 152 -470Z" fill={k.hairC} stroke={INK} strokeWidth={8} /></>}
        <path d={headD} fill={k.skin} stroke={INK} strokeWidth={8} />
        <clipPath id={uid + "h"}><path d={headD} /></clipPath>
        <g clipPath={`url(#${uid}h)`}>
          <path d="M60 -720Q128 -530 30 -350H200V-720Z" fill={shade} opacity={so} />
          {(k.hair === "bun" || k.hair === "bob") && <path d="M-160 -580Q-60 -590 6 -672Q60 -596 160 -580V-740H-160Z" fill={k.hairC} stroke={INK} strokeWidth={7} />}
          {rim && <path d={headD} fill="none" stroke={rim} strokeWidth={24} transform="translate(9 5)" opacity={0.6} />}
        </g>
        {[-1, 1].map((sd) => (
          <g key={sd} transform={`translate(${sd * 50 + look * 9} -524)`}>
            <ellipse rx={38} ry={45 * sq * lid} fill={eyes ?? "#fffaf0"} stroke={INK} strokeWidth={5} />
            {!eyes && lid > 0.3 && <><circle cx={look * 15} cy={3} r={mood === "shock" ? 11 : 16} fill={INK} /><circle cx={look * 15 - 5} cy={-4} r={5} fill="#fff" /></>}
          </g>))}
        {[-1, 1].map((sd) => (
          <path key={sd} d="M-32 4Q0 -12 32 2" transform={`translate(${sd * 52 + look * 9} ${browY}) rotate(${sd * -tilt})`}
            stroke={k.beard ? "#b9aa9c" : k.hair === "bald" ? INK : k.hairC} strokeWidth={15} fill="none" strokeLinecap="round" />))}
        {k.beard && <path d="M-122 -470Q-70 -478 0 -462Q70 -478 122 -470Q126 -318 0 -272Q-126 -318 -122 -470Z" fill={k.hairC} stroke={INK} strokeWidth={8} strokeLinejoin="round" />}
        <path d={mouth} fill={open ? "#5b1b2c" : "none"} stroke={INK} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
        {k.monocle && <><circle cx={50 + look * 9} cy={-524} r={55} fill="#ffe9a8" fillOpacity={0.16} stroke="#d9a036" strokeWidth={11} />
          <path d="M100 -500Q134 -420 82 -330" stroke="#d9a036" strokeWidth={5} fill="none" /></>}
        {tear && <path d={`M-58 ${-476 + ((f * 2.4) % 90)}q-14 22 0 28q14 -6 0 -28Z`} fill="#8fd8ff" stroke={INK} strokeWidth={4} />}
        {k.hair === "tophat" && <g fill="#3a2440" stroke={INK} strokeWidth={8} strokeLinejoin="round">
          <path d="M-106 -650L-118 -850Q0 -876 118 -850L106 -650Z" /><path d="M-108 -692L-110 -730H110L108 -692Z" fill="#d9a036" />
          <rect x={-176} y={-672} width={352} height={34} rx={17} /></g>}
        {k.hair === "cap" && <path d="M-142 -590Q-140 -724 0 -724Q140 -724 142 -590L206 -572Q150 -548 -142 -574Z" fill={k.hairC} stroke={INK} strokeWidth={8} strokeLinejoin="round" />}
        {k.hair === "tuft" && <path d="M-136 -572Q-150 -690 -70 -704L-60 -760L-14 -712L30 -774L52 -704Q140 -690 136 -572Q60 -640 -136 -572Z" fill={k.hairC} stroke={INK} strokeWidth={8} strokeLinejoin="round" />}
        {R.el}
        {held && <g transform={`translate(${R.hx} ${R.hy})`}>{held}</g>}
      </g>
    </g>
  );
};

export const Cake: React.FC<{ x: number; y: number; s?: number; eye?: number; look?: number; mold?: number }> = ({ x, y, s = 1, eye = 0, look = 0, mold = 1 }) => {
  const f = useCurrentFrame();
  const w = Math.sin(f / 7) * 1.5;
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${w * eye})`}>
      <ellipse cy={6} rx={210} ry={26} fill="#120a24" opacity={0.35} />
      <g stroke={INK} strokeWidth={8} strokeLinejoin="round">
        <path d="M-200 -12H200L160 14H-160Z" fill="#dfe6ee" />
        <path d="M-160 -150H160V-14H-160Z" fill="#c7785a" />
        <path d="M-166 -160Q0 -186 166 -160V-104q-24 44 -48 0q-28 70 -58 0q-26 40 -52 0q-32 80 -62 0q-26 40 -52 0q-26 56 -60 0Z" fill={mold ? "#b9d6a0" : "#ffe3ec"} />
        <path d="M-104 -262H104V-160H-104Z" fill="#d98c69" />
        <path d="M-110 -268Q0 -292 110 -268V-226q-28 40 -54 0q-28 56 -58 0q-26 36 -54 0q-24 40 -54 0Z" fill={mold ? "#a7cb8a" : "#fff3f6"} />
        <circle cy={-300} r={26} fill="#d8344a" />
      </g>
      {mold > 0 && [[-120, -140, 20], [90, -126, 26], [20, -250, 16], [-60, -60, 15], [128, -50, 13]].map(([a, b, r], i) => (
        <g key={i}><circle cx={a} cy={b} r={r} fill="#5d8a55" /><circle cx={a - 4} cy={b - 4} r={r * 0.5} fill="#8fbf74" />
          <path d={`M${a} ${b - r}q${6 + w * 6} -22 0 -40`} stroke="#5d8a55" strokeWidth={5} fill="none" /><circle cx={a} cy={b - r - 42} r={7} fill="#e8f0a0" /></g>))}
      {eye > 0 && [-1, 1].map((sd) => (
        <g key={sd} transform={`translate(${sd * 54} -86) scale(1 ${eye})`}>
          <ellipse rx={38} ry={34} fill="#fffbe0" stroke={INK} strokeWidth={7} /><circle cx={look * 14} r={15} fill={INK} /></g>))}
    </g>
  );
};

export const Crow: React.FC<{ x: number; y: number; s?: number; ph?: number; cream?: boolean; flip?: boolean }> = ({ x, y, s = 1, ph = 0, cream, flip }) => {
  const f = useCurrentFrame();
  const w = cream ? 50 : Math.sin(f / 2.2 + ph) * 70;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} stroke={INK} strokeWidth={7} strokeLinejoin="round">
      <path d={`M10 -20Q70 ${-60 - w} 180 ${-40 - w * 1.6}L140 ${-w}L150 ${20 - w * 0.6}L90 ${14 - w * 0.2}L40 30Z`} fill="#46506e" />
      <path d="M-100 0Q-60 -62 20 -44Q110 -26 170 24L90 40Q-20 70 -100 0Z" fill="#66718f" />
      <circle cx={-92} cy={-26} r={46} fill="#7c88a8" />
      <path d="M-128 -40L-206 -14L-126 0Z" fill="#e0a13a" />
      <circle cx={-104} cy={-34} r={16} fill={cream ? "#4a4a55" : "#ff5338"} />
      <path d={`M0 -10Q50 ${-70 - w} 130 ${-70 - w * 1.8}L104 ${-20 - w}L112 ${-w * 0.6}L60 16Z`} fill="#8d9abb" />
      <circle cx={20} cy={8} r={13} fill="#e0a13a" />
      {cream && <path d="M-140 -60Q-90 -110 -40 -70Q30 -96 70 -40Q110 -6 60 10q-14 46 -34 0q-20 60 -44 0q-24 36 -46 -10q-40 30 -50 -20Q-160 -30 -140 -60Z" fill="#cfe5b6" />}
    </g>
  );
};
