// Риг персонажів: «бобові» голови, ламані кінцівки з контуром, пряма кінематика,
// ключові кадри поз, автоматичне моргання, дихання, ходьба й рух губ.
import React from "react";

export const INK = "#241726";

/* ------------------------------------------------------------------ */
/* Пози та ключові кадри                                               */
/* ------------------------------------------------------------------ */

export type Pose = {
  x: number; // позиція на підлозі (світ)
  y: number; // рівень підлоги (світ)
  s: number; // масштаб
  face: number; // 1 — дивиться вправо, -1 — вліво (можна плавно, 0 — анфас)
  lean: number; // нахил корпусу, градуси
  headTilt: number;
  lookX: number; // напрям зіниць -1..1
  lookY: number;
  // руки: кут плеча і ліктя (0 — вниз, 90 — вперед, 180 — вгору), відносно напряму face
  aRs: number;
  aRe: number;
  aLs: number;
  aLe: number;
  // ноги
  lRh: number;
  lRk: number;
  lLh: number;
  lLk: number;
  crouch: number; // присідання 0..1
  mouth: number; // відкритість рота 0..1 (поверх виразу)
  walk: number; // фаза ходьби (рад), 0 — стоїть
  brow: number; // -1 нахмурений … 1 здивований
  eyes: number; // 0 закриті … 1 звичайні … 1.6 широко
  smile: number; // -1 сумний … 1 усмішка
};

export const BASE: Pose = {
  x: 540, y: 1700, s: 1, face: 0.35, lean: 0, headTilt: 0, lookX: 0, lookY: 0,
  aRs: 8, aRe: 8, aLs: 8, aLe: 8, lRh: 0, lRk: 0, lLh: 0, lLk: 0,
  crouch: 0, mouth: 0, walk: 0, brow: 0, eyes: 1, smile: 0,
};

export type Key = Partial<Pose> & { f: number; ease?: "io" | "out" | "in" | "lin" | "snap" };

const easeF = (t: number, e: Key["ease"]) => {
  if (e === "lin") return t;
  if (e === "in") return t * t * t;
  if (e === "out") return 1 - Math.pow(1 - t, 3);
  if (e === "snap") return 1 - Math.pow(1 - t, 5);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};

/** Інтерполяція ключів. Кожне поле береться з найближчих ключів, де воно задане. */
export const poseAt = (f: number, keys: Key[], base: Pose = BASE): Pose => {
  const out: Pose = { ...base };
  const fields = Object.keys(base) as (keyof Pose)[];
  for (const k of fields) {
    let prev: Key | null = null;
    let next: Key | null = null;
    for (const key of keys) {
      if (key[k] === undefined) continue;
      if (key.f <= f) prev = key;
      else if (!next) next = key;
    }
    if (prev && next) {
      const t = (f - prev.f) / (next.f - prev.f);
      const a = prev[k] as number;
      const b = next[k] as number;
      out[k] = a + (b - a) * easeF(Math.min(1, Math.max(0, t)), next.ease);
    } else if (prev) out[k] = prev[k] as number;
    else if (next) out[k] = next[k] as number;
  }
  return out;
};

/* ------------------------------------------------------------------ */
/* Дизайни персонажів                                                  */
/* ------------------------------------------------------------------ */

export type Look = {
  skin: string;
  hair: string;
  hairStyle: "buzz" | "neat" | "ponytail" | "bob" | "none";
  top: string; // колір верху
  topDark: string;
  sleeve: string;
  pants: string;
  shoes: string;
  extra?: "soldier" | "lawyer" | "iryna" | "operator" | "shadow" | "officer" | "patient";
  stubble?: boolean;
  glasses?: boolean;
  orthosis?: boolean; // ортез на лівій руці + пов'язка
};

export const LOOKS: Record<string, Look> = {
  soldier: { skin: "#d79c78", hair: "#2e231d", hairStyle: "buzz", top: "#66714a", topDark: "#4a5236", sleeve: "#66714a", pants: "#58623f", shoes: "#2a2622", extra: "soldier", stubble: true, orthosis: true },
  lawyer: { skin: "#e2b08e", hair: "#3a3633", hairStyle: "neat", top: "#24324a", topDark: "#18223a", sleeve: "#24324a", pants: "#1f2a3e", shoes: "#151515", extra: "lawyer", glasses: true },
  iryna: { skin: "#eab896", hair: "#5a3a26", hairStyle: "ponytail", top: "#9a9ea4", topDark: "#7c8187", sleeve: "#9a9ea4", pants: "#33405a", shoes: "#e9e4da", extra: "iryna" },
  operator: { skin: "#e6b393", hair: "#7a3b2a", hairStyle: "bob", top: "#5d86b0", topDark: "#476b92", sleeve: "#5d86b0", pants: "#2c3446", shoes: "#222", extra: "operator" },
  patient: { skin: "#d79c78", hair: "#2e231d", hairStyle: "buzz", top: "#a9cbe0", topDark: "#8fb3cc", sleeve: "#a9cbe0", pants: "#a9cbe0", shoes: "#ddd", extra: "patient", stubble: true },
  officer: { skin: "#dba27f", hair: "#7a7470", hairStyle: "neat", top: "#4e5536", topDark: "#3c422a", sleeve: "#4e5536", pants: "#454b30", shoes: "#1c1a18", extra: "officer" },
  shadow: { skin: "#07080a", hair: "#07080a", hairStyle: "none", top: "#07080a", topDark: "#07080a", sleeve: "#07080a", pants: "#07080a", shoes: "#07080a", extra: "shadow" },
};

/* ------------------------------------------------------------------ */
/* Геометрія                                                           */
/* ------------------------------------------------------------------ */

const R = Math.PI / 180;
type P = { x: number; y: number };
const dir = (deg: number, face: number): P => ({ x: Math.sin(deg * R) * face, y: Math.cos(deg * R) });
const add = (a: P, d: P, l: number): P => ({ x: a.x + d.x * l, y: a.y + d.y * l });

// розміри в одиницях персонажа (зріст ~1000)
const HIP_Y = -430;
const SH_Y = -690;
const NECK_Y = -705;
const HEAD_Y = -880;
const UPPER = 170;
const FORE = 150;
const THIGH = 215;
const SHIN = 200;

const Limb: React.FC<{ pts: P[]; w: number; color: string; ink?: number }> = ({ pts, w, color, ink = 9 }) => {
  const d = "M" + pts.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" L");
  return (
    <>
      <path d={d} stroke={INK} strokeWidth={w + ink * 2} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={d} stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </>
  );
};

export type HandProp = "phone" | "phoneLit" | "folder" | "paper" | "ticket" | "notebook" | "card" | "none";

const PropAt: React.FC<{ kind: HandProp; at: P; ang: number; face: number }> = ({ kind, at, ang, face }) => {
  if (kind === "none") return null;
  const rot = ang * face;
  return (
    <g transform={`translate(${at.x} ${at.y}) rotate(${rot})`}>
      {(kind === "phone" || kind === "phoneLit") && (
        <>
          <rect x={-34} y={-10} width={68} height={120} rx={12} fill="#111820" stroke={INK} strokeWidth={8} />
          <rect x={-25} y={0} width={50} height={96} rx={5} fill={kind === "phoneLit" ? "#8fe3ff" : "#22303c"} />
        </>
      )}
      {kind === "folder" && <rect x={-30} y={-20} width={150} height={190} rx={8} fill="#c4252d" stroke={INK} strokeWidth={8} />}
      {kind === "paper" && (
        <g>
          <rect x={-20} y={-10} width={170} height={220} fill="#f4efe3" stroke={INK} strokeWidth={7} />
          {[30, 60, 90, 120].map((y) => <rect key={y} x={0} y={y} width={120} height={8} fill="#9aa1a3" />)}
          <rect x={20} y={150} width={110} height={40} fill="none" stroke="#d23a30" strokeWidth={7} transform="rotate(-10 75 170)" />
        </g>
      )}
      {kind === "ticket" && <rect x={-10} y={-10} width={90} height={60} fill="#fbf8ef" stroke={INK} strokeWidth={6} />}
      {kind === "notebook" && <rect x={-20} y={-20} width={130} height={170} rx={6} fill="#2b3a4a" stroke={INK} strokeWidth={8} />}
      {kind === "card" && <rect x={-20} y={-10} width={120} height={78} rx={10} fill="#3a4a5a" stroke={INK} strokeWidth={6} />}
    </g>
  );
};

/* ------------------------------------------------------------------ */
/* Голова й обличчя                                                    */
/* ------------------------------------------------------------------ */

const Head: React.FC<{ look: Look; pose: Pose; blink: boolean; talk: number }> = ({ look, pose, blink, talk }) => {
  const fx = pose.face; // зсув рис обличчя
  const W = 250;
  const H = 270;
  const cx = fx * 14;
  const eyeY = 10;
  const eyeDX = 52;
  const eo = blink ? 0.05 : pose.eyes;
  const ex = cx + fx * 20;
  const browLift = pose.brow * 16;
  const browAng = pose.brow * -10;
  const mOpen = Math.min(1, pose.mouth + talk);
  const mouthY = 92;
  const sm = pose.smile * 14;
  const isShadow = look.extra === "shadow";
  const bean = `M ${-W / 2} ${-H * 0.05} C ${-W / 2} ${-H * 0.62}, ${W / 2} ${-H * 0.66}, ${W / 2} ${-H * 0.08} C ${W / 2 + 6} ${H * 0.42}, ${W * 0.2} ${H * 0.55}, 0 ${H * 0.54} C ${-W * 0.24} ${H * 0.55}, ${-W / 2 - 4} ${H * 0.4}, ${-W / 2} ${-H * 0.05} Z`;
  return (
    <g>
      {/* хвіст позаду */}
      {look.hairStyle === "ponytail" && (
        <path d={`M ${-fx * 100} -70 Q ${-fx * 210} -10 ${-fx * 170} 150 Q ${-fx * 140} 60 ${-fx * 90} -10 Z`} fill={look.hair} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
      )}
      {/* вуха */}
      {!isShadow && <ellipse cx={-W / 2 + 4 - fx * 10} cy={20} rx={22} ry={30} fill={look.skin} stroke={INK} strokeWidth={8} />}
      {!isShadow && Math.abs(fx) < 0.7 && <ellipse cx={W / 2 - 4 - fx * 10} cy={20} rx={22} ry={30} fill={look.skin} stroke={INK} strokeWidth={8} />}
      <path d={bean} fill={look.skin} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
      {/* тінь з одного боку */}
      {!isShadow && <path d={`M ${-W / 2 + 10} ${-H * 0.05} C ${-W / 2 + 10} ${H * 0.35}, ${-W * 0.2} ${H * 0.5}, 0 ${H * 0.52} C ${-W * 0.3} ${H * 0.3}, ${-W * 0.42} ${H * 0.1}, ${-W / 2 + 10} ${-H * 0.05} Z`} fill="#000" opacity={0.08} />}
      {/* щетина */}
      {look.stubble && <path d={`M ${-W * 0.38} ${H * 0.18} C ${-W * 0.3} ${H * 0.52}, ${W * 0.3} ${H * 0.52}, ${W * 0.4} ${H * 0.16} C ${W * 0.2} ${H * 0.32}, ${-W * 0.2} ${H * 0.32}, ${-W * 0.38} ${H * 0.18} Z`} fill="#3a2c26" opacity={0.13} />}
      {/* волосся */}
      {look.hairStyle === "buzz" && <path d={`M ${-W / 2 + 2} ${-H * 0.12} C ${-W / 2} ${-H * 0.66}, ${W / 2} ${-H * 0.7}, ${W / 2 - 2} ${-H * 0.14} C ${W * 0.3} ${-H * 0.34}, ${-W * 0.3} ${-H * 0.36}, ${-W / 2 + 2} ${-H * 0.12} Z`} fill={look.hair} stroke={INK} strokeWidth={9} />}
      {look.hairStyle === "neat" && (
        <>
          <path d={`M ${-W / 2 + 2} ${-H * 0.02} C ${-W / 2 - 6} ${-H * 0.72}, ${W / 2 + 6} ${-H * 0.74}, ${W / 2 - 2} ${-H * 0.04} C ${W * 0.42} ${-H * 0.3}, ${W * 0.1} ${-H * 0.36}, ${-W * 0.1} ${-H * 0.3} C ${-W * 0.3} ${-H * 0.28}, ${-W * 0.44} ${-H * 0.2}, ${-W / 2 + 2} ${-H * 0.02} Z`} fill={look.hair} stroke={INK} strokeWidth={9} />
          <path d={`M ${-W / 2 + 6} ${-H * 0.05} L ${-W / 2 + 18} ${-H * 0.2}`} stroke="#9a9a9a" strokeWidth={10} strokeLinecap="round" />
        </>
      )}
      {(look.hairStyle === "ponytail" || look.hairStyle === "bob") && (
        <path d={`M ${-W / 2 - 4} ${look.hairStyle === "bob" ? H * 0.3 : 0} C ${-W / 2 - 14} ${-H * 0.74}, ${W / 2 + 14} ${-H * 0.76}, ${W / 2 + 4} ${look.hairStyle === "bob" ? H * 0.3 : 0} C ${W * 0.44} ${-H * 0.2}, ${W * 0.1} ${-H * 0.34}, ${cx - fx * 30} ${-H * 0.32} C ${-W * 0.2} ${-H * 0.32}, ${-W * 0.44} ${-H * 0.2}, ${-W / 2 - 4} ${look.hairStyle === "bob" ? H * 0.3 : 0} Z`} fill={look.hair} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
      )}
      {!isShadow && (
        <>
          {/* брови */}
          {[-1, 1].map((sd) => (
            <path key={sd} d={`M ${ex + sd * eyeDX - 26} ${eyeY - 46 - browLift + sd * browAng * 0.6} L ${ex + sd * eyeDX + 26} ${eyeY - 46 - browLift - sd * browAng * 0.6}`} stroke={INK} strokeWidth={11} strokeLinecap="round" />
          ))}
          {/* очі */}
          {[-1, 1].map((sd) => (
            <g key={sd}>
              <ellipse cx={ex + sd * eyeDX} cy={eyeY} rx={17 + (eo - 1) * 6} ry={Math.max(2, 22 * eo)} fill="#fff" stroke={INK} strokeWidth={7} />
              {eo > 0.3 && <circle cx={ex + sd * eyeDX + pose.lookX * 7 + fx * 3} cy={eyeY + pose.lookY * 7} r={eo > 1.3 ? 6 : 9} fill={INK} />}
            </g>
          ))}
          {look.glasses && (
            <g stroke={INK} strokeWidth={6} fill="none">
              <rect x={ex - eyeDX - 32} y={eyeY - 26} width={64} height={52} rx={14} />
              <rect x={ex + eyeDX - 32} y={eyeY - 26} width={64} height={52} rx={14} />
              <path d={`M ${ex - eyeDX + 32} ${eyeY - 4} L ${ex + eyeDX - 32} ${eyeY - 4}`} />
            </g>
          )}
          {/* ніс */}
          <path d={`M ${ex + fx * 6} ${eyeY + 22} Q ${ex + fx * 26} ${eyeY + 50} ${ex + fx * 2} ${eyeY + 56}`} stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" />
          {/* рот */}
          {mOpen > 0.08 ? (
            <ellipse cx={ex} cy={mouthY + mOpen * 6} rx={20 + mOpen * 6 - Math.abs(sm) * 0.3} ry={4 + mOpen * 22} fill="#5a1e26" stroke={INK} strokeWidth={7} />
          ) : (
            <path d={`M ${ex - 26} ${mouthY - sm * 0.2} Q ${ex} ${mouthY + sm} ${ex + 26} ${mouthY - sm * 0.2}`} stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />
          )}
        </>
      )}
    </g>
  );
};

/* ------------------------------------------------------------------ */
/* Персонаж                                                            */
/* ------------------------------------------------------------------ */

export type Talk = [number, number][]; // проміжки кадрів, коли персонаж говорить

export const Puppet: React.FC<{
  look: Look;
  keys: Key[];
  f: number;
  talk?: Talk;
  holdR?: HandProp;
  holdL?: HandProp;
  seed?: number;
  lying?: boolean;
}> = ({ look, keys, f, talk = [], holdR = "none", holdL = "none", seed = 1, lying = false }) => {
  const p = poseAt(f, keys);
  const face = p.face === 0 ? 0.001 : p.face;
  const fs = face >= 0 ? 1 : -1; // знак для кінцівок
  // моргання: кожні 0,7–2,3 с, 4 кадри
  const period = 40 + ((seed * 37) % 30);
  const blink = (f + seed * 13) % period < 4;
  // мова
  const speaking = talk.some(([a, b]) => f >= a && f < b);
  const talkAmt = speaking ? Math.max(0, Math.sin(f * 0.9 + seed) * 0.5 + Math.sin(f * 0.37) * 0.35) : 0;
  // дихання
  const breath = Math.sin((f + seed * 9) / 22) * 4;
  // ходьба
  const w = p.walk;
  const walking = Math.abs(w) > 0.01;
  const legRh = walking ? Math.sin(w) * 26 : p.lRh;
  const legLh = walking ? -Math.sin(w) * 26 : p.lLh;
  const legRk = walking ? Math.max(0, -Math.cos(w)) * 40 : p.lRk;
  const legLk = walking ? Math.max(0, Math.cos(w)) * 40 : p.lLk;
  const bob = walking ? -Math.abs(Math.sin(w)) * 14 : 0;
  const armSwing = walking ? Math.sin(w) * 22 : 0;

  const crouchDrop = p.crouch * 140;
  const hip: P = { x: 0, y: HIP_Y + crouchDrop + bob };
  const leanR = p.lean * R * fs;
  const torsoTop: P = { x: Math.sin(leanR) * (SH_Y - HIP_Y) * -1, y: hip.y + (SH_Y - HIP_Y) * Math.cos(leanR) + breath * 0.3 };
  const shR: P = { x: torsoTop.x + 92 * (face >= 0 ? 0.75 : 1), y: torsoTop.y + 10 };
  const shL: P = { x: torsoTop.x - 92 * (face >= 0 ? 1 : 0.75), y: torsoTop.y + 10 };
  // «передня» рука — та, що з боку погляду
  const front = fs > 0 ? shR : shL;
  const back = fs > 0 ? shL : shR;

  const arm = (sh: P, s: number, e: number) => {
    const el = add(sh, dir(s, fs), UPPER);
    const hd = add(el, dir(s + e, fs), FORE);
    return { el, hd, ang: s + e };
  };
  // права рука = передня (aR), ліва = задня (aL) з точки зору ролей пози
  const aR = arm(front, p.aRs + armSwing, p.aRe);
  const orth = look.orthosis;
  const aL = orth ? arm(back, 28, 95) : arm(back, p.aLs - armSwing, p.aLe);

  const kneeR = add({ x: hip.x + 40, y: hip.y }, dir(legRh, fs), THIGH - crouchDrop * 0.4);
  const ankR = add(kneeR, dir(legRh - legRk - p.crouch * 30, fs), SHIN);
  const kneeL = add({ x: hip.x - 40, y: hip.y }, dir(legLh, fs), THIGH - crouchDrop * 0.4);
  const ankL = add(kneeL, dir(legLh - legLk - p.crouch * 30, fs), SHIN);

  const headC: P = { x: torsoTop.x + Math.sin(leanR) * -120, y: HEAD_Y + crouchDrop + bob + breath * 0.4 };
  const torsoPath = `M ${shL.x - 10} ${shL.y - 6} Q ${torsoTop.x} ${torsoTop.y - 30} ${shR.x + 10} ${shR.y - 6} L ${hip.x + 78} ${hip.y + 30} Q ${hip.x} ${hip.y + 46} ${hip.x - 78} ${hip.y + 30} Z`;

  const isShadow = look.extra === "shadow";
  const transform = lying
    ? `translate(${p.x} ${p.y}) rotate(-90) scale(${p.s})`
    : `translate(${p.x} ${p.y}) scale(${p.s})`;

  const backArm = (
    <g>
      <Limb pts={[back, aL.el, aL.hd]} w={52} color={look.sleeve} />
      {orth && (
        <g>
          {/* ортез на передпліччі + пов'язка через шию */}
          <path d={`M ${torsoTop.x + fs * 30} ${torsoTop.y - 10} L ${aL.hd.x} ${aL.hd.y}`} stroke="#eef1f2" strokeWidth={22} strokeLinecap="round" />
          <Limb pts={[aL.el, { x: (aL.el.x + aL.hd.x) / 2, y: (aL.el.y + aL.hd.y) / 2 }, aL.hd]} w={66} color="#1f3a5c" ink={8} />
          {[0.28, 0.68].map((t) => {
            const vx = aL.hd.x - aL.el.x;
            const vy = aL.hd.y - aL.el.y;
            const len = Math.hypot(vx, vy) || 1;
            const nx = (-vy / len) * 36;
            const ny = (vx / len) * 36;
            const cx = aL.el.x + vx * t;
            const cy = aL.el.y + vy * t;
            return <path key={t} d={`M ${cx - nx} ${cy - ny} L ${cx + nx} ${cy + ny}`} stroke="#eef1f2" strokeWidth={16} />;
          })}
        </g>
      )}
      <circle cx={aL.hd.x} cy={aL.hd.y} r={30} fill={isShadow ? look.skin : look.skin} stroke={INK} strokeWidth={8} />
      <PropAt kind={holdL} at={aL.hd} ang={aL.ang - 180} face={fs} />
    </g>
  );

  return (
    <g transform={transform}>
      {!lying && <ellipse cx={0} cy={6} rx={150} ry={22} fill="#000" opacity={0.28} />}
      {/* ноги */}
      <Limb pts={[{ x: hip.x - 40, y: hip.y }, kneeL, ankL]} w={70} color={look.pants} />
      <Limb pts={[{ x: hip.x + 40, y: hip.y }, kneeR, ankR]} w={70} color={look.pants} />
      {[ankL, ankR].map((a, i) => (
        <path key={i} d={`M ${a.x - 30 * fs} ${a.y - 18} L ${a.x + 56 * fs} ${a.y - 10} Q ${a.x + 74 * fs} ${a.y + 14} ${a.x + 50 * fs} ${a.y + 22} L ${a.x - 34 * fs} ${a.y + 22} Z`} fill={look.shoes} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      ))}
      {!orth && backArm}
      {/* корпус */}
      <path d={torsoPath} fill={look.top} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
      {look.extra === "soldier" && (
        <g>
          {/* плитоноска, підсумки, піксельні плями */}
          <path d={`M ${shL.x + 22} ${shL.y + 14} L ${shR.x - 22} ${shR.y + 14} L ${hip.x + 70} ${hip.y - 10} L ${hip.x - 70} ${hip.y - 10} Z`} fill={look.topDark} stroke={INK} strokeWidth={8} />
          {[-46, 0, 46].map((dx) => <rect key={dx} x={hip.x + dx - 18 + torsoTop.x * 0.4} y={hip.y - 120} width={36} height={60} rx={6} fill="#5b6542" stroke={INK} strokeWidth={6} />)}
          {[[-50, -200], [30, -230], [-10, -150], [55, -170]].map(([dx, dy], i) => <rect key={i} x={hip.x + dx + torsoTop.x * 0.5} y={hip.y + dy} width={22} height={14} fill="#3f4630" opacity={0.7} />)}
          <rect x={torsoTop.x - 30} y={torsoTop.y + 46} width={60} height={30} rx={4} fill="#2f8a52" stroke={INK} strokeWidth={5} />
        </g>
      )}
      {look.extra === "lawyer" && (
        <g>
          <path d={`M ${torsoTop.x - 46} ${torsoTop.y - 16} L ${torsoTop.x} ${torsoTop.y + 110} L ${torsoTop.x + 46} ${torsoTop.y - 16} Z`} fill="#f3f1ea" stroke={INK} strokeWidth={7} />
          <path d={`M ${torsoTop.x} ${torsoTop.y + 10} L ${torsoTop.x - 14} ${torsoTop.y + 160} L ${torsoTop.x} ${torsoTop.y + 190} L ${torsoTop.x + 14} ${torsoTop.y + 160} Z`} fill="#8a2a33" stroke={INK} strokeWidth={5} />
          <path d={`M ${torsoTop.x - 46} ${torsoTop.y - 16} L ${torsoTop.x - 10} ${torsoTop.y + 150} M ${torsoTop.x + 46} ${torsoTop.y - 16} L ${torsoTop.x + 10} ${torsoTop.y + 150}`} stroke={INK} strokeWidth={7} />
        </g>
      )}
      {look.extra === "iryna" && (
        <g>
          <path d={`M ${torsoTop.x - 34} ${torsoTop.y - 18} L ${torsoTop.x} ${torsoTop.y + 70} L ${torsoTop.x + 34} ${torsoTop.y - 18} Z`} fill="#f2eee4" stroke={INK} strokeWidth={6} />
          <path d={`M ${torsoTop.x} ${torsoTop.y + 70} L ${hip.x} ${hip.y + 40}`} stroke={INK} strokeWidth={6} />
          {[110, 170, 230].map((dy) => <circle key={dy} cx={torsoTop.x + 14} cy={torsoTop.y + dy} r={7} fill="#e8e8e8" stroke={INK} strokeWidth={3} />)}
        </g>
      )}
      {look.extra === "officer" && (
        <g>
          <rect x={shL.x - 6} y={shL.y - 10} width={64} height={22} rx={5} fill="#3c422a" stroke={INK} strokeWidth={5} />
          <rect x={shR.x - 58} y={shR.y - 10} width={64} height={22} rx={5} fill="#3c422a" stroke={INK} strokeWidth={5} />
          {[0, 1, 2].map((i) => <circle key={i} cx={shL.x + 10 + i * 18} cy={shL.y + 1} r={5} fill="#d8b77a" />)}
          <rect x={torsoTop.x + 20} y={torsoTop.y + 60} width={70} height={60} rx={6} fill="#454b30" stroke={INK} strokeWidth={5} />
          <rect x={torsoTop.x - 90} y={torsoTop.y + 50} width={60} height={20} fill="#2f6aa8" stroke={INK} strokeWidth={4} />
        </g>
      )}
      {look.extra === "patient" && <path d={`M ${torsoTop.x - 40} ${torsoTop.y - 16} L ${torsoTop.x} ${torsoTop.y + 40} L ${torsoTop.x + 40} ${torsoTop.y - 16}`} fill="none" stroke={INK} strokeWidth={6} />}
      {look.extra === "operator" && <path d={`M ${torsoTop.x - 40} ${torsoTop.y - 16} Q ${torsoTop.x} ${torsoTop.y + 40} ${torsoTop.x + 40} ${torsoTop.y - 16}`} fill="#f2eee4" stroke={INK} strokeWidth={6} />}
      {/* шия + голова */}
      <Limb pts={[{ x: torsoTop.x, y: torsoTop.y }, { x: headC.x, y: NECK_Y + crouchDrop + bob }]} w={60} color={look.skin} ink={7} />
      <g transform={`translate(${headC.x} ${headC.y}) rotate(${p.headTilt * fs}) scale(1.22)`}>
        <Head look={look} pose={{ ...p, face }} blink={blink} talk={talkAmt} />
      </g>
      {orth && backArm}
      {/* передня рука */}
      <Limb pts={[front, aR.el, aR.hd]} w={52} color={look.sleeve} />
      <circle cx={aR.hd.x} cy={aR.hd.y} r={30} fill={look.skin} stroke={INK} strokeWidth={8} />
      {look.orthosis && <rect x={aR.hd.x - 34} y={aR.hd.y - 52} width={68} height={18} rx={6} fill="#f7f7f2" stroke={INK} strokeWidth={5} transform={`rotate(${(aR.ang - 0) * fs * -1 + 0} ${aR.hd.x} ${aR.hd.y})`} />}
      <PropAt kind={holdR} at={aR.hd} ang={aR.ang - 180} face={fs} />
    </g>
  );
};

/** Ходьба: повертає фазу кроку за пройденою відстанню. */
export const stride = (dx: number) => (Math.abs(dx) / 130) * Math.PI;
