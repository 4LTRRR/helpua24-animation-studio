// СЕРІЯ 2 «КРОК» — timeline (30 fps, 2025 frames), per storyboard series-raport/02_EP2.md.
// Same world and cast as ep.1 (sets.ts / palette.ts). Voice is recorded later by the author: LINES hold the planned
// windows; once the take is placed, `w` carries the frame of every caption word.
import * as THREE from "three";
import type { ActorSpec } from "./cards";
import { blinkAt } from "./cards";
import type { World } from "./sets";
import { SEED, CastKey } from "./palette";
import { Shot, Line, Cam, sm, L, LV, seg, move, lin, show, setFlagFrame } from "./ep1";
import { drawReport, drawPhone, drawMonitor, drawCalendar, drawCode, drawRoster, rosterTip, drawMedLog, medTip, PhoneMode } from "./props2d";

export const TOTAL2 = 2025;
/** time warp: the picture was cut to the planned windows; the voice take breathes differently, so the picture follows it.
 *  [timeline frame, output frame] pairs (same table: audio/raport/ep2_warp.json). Captions run on output frames. */
export const WARP2: [number, number][] = [[0, 0], [4, 2], [62, 91], [112, 140], [120, 142], [138, 160], [152, 170], [236, 314], [270, 343], [282, 353], [304, 371], [398, 446], [454, 486], [510, 512], [516, 514], [604, 600], [724, 720], [812, 814], [856, 886], [934, 971], [1050, 1108], [1140, 1174], [1210, 1230], [1290, 1322], [1326, 1342], [1358, 1374], [1372, 1403], [1430, 1432], [1504, 1520], [1548, 1548], [1598, 1625], [1626, 1637], [1714, 1711], [1742, 1773], [1790, 1843], [1834, 1862], [1898, 1922], [1912, 1941], [1915, 1944], [2025, 2054]];
export const OUT_TOTAL2 = WARP2[WARP2.length - 1][1];

const phone = (w: World, m: PhoneMode, key: string) => w.dyn.phone.draw(key, (g, W, H) => drawPhone(g, W, H, m));
const sheet = (w: World, key: string, fn: (g: CanvasRenderingContext2D, W: number, H: number) => void) => { w.dyn.report.draw(key, fn); show(w, ["sheet"], true); };
/** paper fraction (0..1, 0..1) -> world point on the insert sheet (0.21 x 0.297 at z = -0.3) */
const onSheet = (fx: number, fy: number, z = -0.298) => new THREE.Vector3(-0.105 + 0.21 * fx, 0.1485 - 0.297 * fy, z);

// tints: the scene light on the flat cards
type RGB = [number, number, number];
const T_HEAD: RGB = [1.0, 0.95, 0.86], T_DAY: RGB = [0.86, 0.88, 0.92], T_SIL: RGB = [0.045, 0.048, 0.06];
const T_MED: RGB = [1.02, 1.04, 1.08], T_COR: RGB = [0.82, 0.84, 0.86], T_LAMP: RGB = [1.0, 0.88, 0.74], T_DARKLAMP: RGB = [0.78, 0.62, 0.48];

const A = (f: number, who: CastKey, s: Omit<ActorSpec, "who">): ActorSpec => ({ who, blink: blinkAt(f, SEED[who]), ...s });

// ---------------- the company in formation (yard, morning) ----------------
const ROW_Z = -6, ROW_X = (i: number) => -4.6 + i * 0.84;
const GAP = 7, ANDRIY_I = 6;
const SOLDIERS: CastKey[] = ["SOLDIER1", "SOLDIER2", "SOLDIER3", "SOLDIER4"];
const formation = (f: number, skip: number[] = [], expr: ActorSpec["expr"] = "neutral") => {
  const out: ActorSpec[] = [];
  for (let i = 0; i < 12; i++) {
    if (i === GAP || skip.includes(i)) continue;
    if (i === ANDRIY_I) out.push(A(f, "ANDRIY", { at: [ROW_X(i), 0, ROW_Z], expr: "neutral", tint: T_DAY, res: 2 }));
    else out.push(A(f + i * 7, SOLDIERS[(i * 3) % 4], { at: [ROW_X(i), 0, ROW_Z + (i % 2) * 0.05], expr: i % 3 ? expr : "stern", tint: T_DAY, res: 2 }));
  }
  return out;
};
const MORNING = { color: "#8d97a3", density: 0.034, bg: "#8d97a3" };

// ---------------- shots ----------------
export const SHOTS2: Shot[] = [
  // 1 hook: the boot hangs over the yellow line at the gate (side view, 50 % slow motion)
  {
    id: "1", a: 0, b: 60, set: "yard", grade: "night",
    cam: move({ pos: [1.3, 0.62, -17.3], look: [0.3, 0.0, -17.58], fov: 44 }, { pos: [1.12, 0.52, -17.36], look: [0.3, 0.02, -17.6], fov: 38 }, lin),
    actors: (c) => [A(c.f, "ANDRIY", { at: [0.3, 0, -17.42], side: true, mode: "stroll", phase: L(0.27, 0.31, c.u), expr: "stern", tint: T_HEAD, res: 4 })],
    dof: () => ({ cInf: 12, focus: [0.3, 0.1, -17.55] }),
    pose: (w) => openGate(w, 1),
  },
  // 2 from above, beyond the line: bars of shadow close over him (overlay)
  {
    id: "2", a: 60, b: 120, set: "yard", grade: "night",
    cam: move({ pos: [-0.4, 5.4, -21.8], look: [0.28, 0.6, -17.3], fov: 36 }, { pos: [-0.2, 4.6, -21.2], look: [0.28, 0.7, -17.3], fov: 32 }, lin),
    actors: (c) => [A(c.f, "ANDRIY", { at: [0.28, 0, -17.42], expr: "stern", look: 0, tint: T_HEAD, res: 3 })],
    dof: () => ({ cInf: 6, focus: [0.28, 1.2, -17.4] }),
    pose: (w) => openGate(w, 1),
  },
  // 3 title flash (overlay) over the same view
  {
    id: "3", a: 120, b: 138, set: "yard", grade: "night",
    cam: () => ({ pos: [-0.2, 4.6, -21.2], look: [0.28, 0.7, -17.3], fov: 32 }),
    actors: (c) => [A(c.f, "ANDRIY", { at: [0.28, 0, -17.42], expr: "stern", tint: T_HEAD, res: 3 })],
    pose: (w) => openGate(w, 1),
  },
  // 4 the Criminal Code page: glide down from the heading to the martial-law clause; zoom-hit on "десяти"
  {
    id: "4", a: 138, b: 300, set: "insert", grade: "night",
    cam: (c) => {
      const k = sm(seg(c.f, 150, 250)), hit = sm(seg(c.f, 280, 288));
      return { pos: LV([0.0, 0.06, -0.1], [0.012, -0.075, -0.13], k).map((v, i) => (i === 2 ? v - 0.035 * hit : v)) as [number, number, number], look: LV([-0.01, 0.055, -0.3], [-0.0, -0.082, -0.3], k), fov: 40, roll: L(-3, 2, c.u) };
    },
    dof: () => ({ cInf: 14, focus: [0, -0.06, -0.3] }),
    pose: (w, c) => { const hi = sm(seg(c.f, 228, 250)); sheet(w, "code" + hi.toFixed(2), (g, W, H) => drawCode(g, W, H, hi)); },
  },
  // 5 the car beyond the open gate, headlights cutting the fog; Taras waves from the driver's door
  {
    id: "5", a: 300, b: 390, set: "yard", grade: "night",
    cam: move({ pos: [0.5, 1.38, -18.3], look: [-0.75, 1.05, -25.2], fov: 40 }, { pos: [0.2, 1.32, -19.3], look: [-0.85, 1.1, -25.2], fov: 35 }),
    actors: (c) => [A(c.f, "TARAS", { at: [-1.45, 0, -24.4], expr: c.t % 46 < 28 ? "grin" : "smile", facing: 1, look: 0.6, tint: [0.8, 0.78, 0.86], res: 2 })],
    dof: () => ({ cInf: 5, focus: [-1.4, 1.3, -24.4] }),
    pose: (w) => { openGate(w, 1); carAt(w, [0.2, 0, -25.8], 0, false); },
  },
  // 6 Andriy steps BACK behind the line (seen from the car, slow arc)
  {
    id: "6", a: 390, b: 450, set: "yard", grade: "night",
    cam: (c) => { const a = L(0.35, -0.25, sm(c.u)); return { pos: [0.28 + 4.6 * Math.sin(a), 1.4, -17.4 - 4.6 * Math.cos(a)], look: [0.28, 1.25, -17.4], fov: 36 }; },
    actors: (c) => {
      const s = sm(seg(c.f, 402, 428));
      return [A(c.f, "ANDRIY", { at: [0.28, 0, L(-17.72, -17.05, s)], mode: s > 0 && s < 1 ? "stroll" : "stand", phase: (s * 0.5) % 1, expr: c.f > 420 ? "pained" : "stern", tint: T_HEAD, res: 3 })];
    },
    dof: () => ({ cInf: 8, focus: [0.28, 1.3, -17.3] }),
    pose: (w) => { openGate(w, 1); carAt(w, [0.2, 0, -25.8], 0, false); },
  },
  // 7 door slam; tail lights melt into the fog; focus lets go
  {
    id: "7", a: 450, b: 510, set: "yard", grade: "night",
    cam: move({ pos: [0.2, 1.42, -18.6], look: [0.4, 0.9, -30], fov: 40 }, { pos: [0.25, 1.4, -19.2], look: [0.45, 0.85, -32], fov: 33 }, lin),
    dof: (c) => ({ cInf: L(3, 10, sm(seg(c.f, 480, 508))), focus: [0.3, 1, -19.8] }),
    pose: (w, c) => { openGate(w, 1); carAt(w, [0.2, 0, L(-26, -44, sm(seg(c.f, 462, 509)) ** 1.4)], Math.PI, true); },
  },
  // 8 morning roll call: crane along the formation, stop on the gap
  {
    id: "8", a: 510, b: 600, set: "yard", grade: "day", fog: MORNING,
    cam: move({ pos: [-5.6, 3.3, -1.6], look: [-4.2, 1.2, ROW_Z], fov: 46 }, { pos: [1.5, 1.72, -2.7], look: [ROW_X(GAP), 1.25, ROW_Z], fov: 40 }),
    actors: (c) => formation(c.f),
    dof: (c) => ({ cInf: L(0, 6, c.u), focus: [ROW_X(GAP), 1.3, ROW_Z] }),
    pose: (w) => morning(w),
  },
  // 9a Maj. Lysenko from below: silhouette against the white sky, face in shadow
  {
    id: "9a", a: 600, b: 652, set: "yard", grade: "day", fog: MORNING,
    cam: move({ pos: [1.55, 0.32, -2.0], look: [1.05, 1.72, -3.7], fov: 46 }, { pos: [1.5, 0.36, -2.2], look: [1.05, 1.76, -3.7], fov: 42 }),
    actors: (c) => [A(c.f, "LYSENKO", { at: [1.05, 0, -3.7], expr: "stern", right: "paper", tint: T_SIL, res: 3 }), ...formation(c.f).slice(4, 9)],
    dof: () => ({ cInf: 8, focus: [1.05, 1.6, -3.7] }),
    pose: (w) => morning(w),
  },
  // 9b close: Lysenko's pencil writes "Рудий — СЗЧ" in the remarks column (his watch ticks in the sound)
  {
    id: "9b", a: 652, b: 720, set: "insert", grade: "day",
    cam: move({ pos: [0.035, 0.0, -0.1], look: [0.055, -0.024, -0.3], fov: 44 }, { pos: [0.05, -0.012, -0.13], look: [0.065, -0.03, -0.3], fov: 42 }),
    dof: () => ({ cInf: 13, focus: [0.06, -0.033, -0.3] }),
    pose: (w, c) => {
      const prog = sm(seg(c.f, 660, 708));
      sheet(w, "ros" + prog.toFixed(3), (g, W, H) => drawRoster(g, W, H, prog));
      const [fx, fy] = rosterTip(prog), tip = onSheet(fx, fy, -0.296);
      const hand = w.p.wrist; hand.visible = true;
      hand.position.copy(tip).add(new THREE.Vector3(0, 0.002 * Math.sin(c.f * 1.3), 0.002 * Math.max(0, Math.sin(c.f * 0.7))));
      hand.rotation.set(0, 0, 0);
    },
  },
  // 10 Andriy in formation: sweat, two fingers to the temple, the frame turns (tunnel in overlay)
  {
    id: "10", a: 720, b: 810, set: "yard", grade: "day", fog: MORNING,
    cam: (c) => ({ pos: LV([1.5, 1.62, -3.6], [1.25, 1.58, -4.0], sm(c.u)), look: [ROW_X(ANDRIY_I), 1.38, ROW_Z], fov: L(34, 30, c.u), roll: 7 * sm(c.u) }),
    actors: (c) => [
      A(c.f, "ANDRIY", { at: [ROW_X(ANDRIY_I), 0, ROW_Z], expr: c.f > 742 ? "pained" : "neutral", left: c.f > 752 ? "temple" : "hang", tremble: c.f > 770 ? c.f % 3 : 0, tint: T_DAY, res: 3 }),
      A(c.f + 9, "SOLDIER2", { at: [ROW_X(5), 0, ROW_Z + 0.05], expr: "neutral", tint: T_DAY, res: 2 }),
      A(c.f + 4, "SOLDIER4", { at: [ROW_X(4), 0, ROW_Z], expr: "stern", tint: T_DAY, res: 2 }),
    ],
    dof: () => ({ cInf: 12, focus: [ROW_X(ANDRIY_I), 1.46, ROW_Z] }),
    pose: (w) => morning(w),
  },
  // 11a he goes down in the ranks: the camera falls with him
  {
    id: "11a", a: 810, b: 852, set: "yard", grade: "day", fog: MORNING,
    cam: (c) => { const k = sm(seg(c.f, 820, 844)); return { pos: [1.05, L(1.55, 0.9, k), -4.3], look: [ROW_X(ANDRIY_I), L(1.42, 0.7, k), ROW_Z], fov: 36, roll: -12 * sm(seg(c.f, 826, 840)) }; },
    actors: (c) => {
      const s = sm(seg(c.f, 818, 840)), r = 0.55 * s;
      return [
        A(c.f, "ANDRIY", { at: [ROW_X(ANDRIY_I) + 0.8 * Math.sin(r) * 1.45, -0.6 * s, ROW_Z], roll: r, expr: s > 0.2 ? "dazed" : "pained", left: s > 0.1 ? "hang" : "temple", tint: T_DAY, res: 2 }),
        A(c.f + 9, "SOLDIER2", { at: [ROW_X(5), 0, ROW_Z + 0.05], expr: c.f > 836 ? "shock" : "neutral", tint: T_DAY, res: 2 }),
        A(c.f + 4, "SOLDIER3", { at: [ROW_X(8), 0, ROW_Z + 0.05], expr: c.f > 838 ? "shock" : "neutral", tint: T_DAY, res: 2 }),
      ];
    },
    dof: () => ({ cInf: 9, focus: [ROW_X(ANDRIY_I), 0.8, ROW_Z] }),
    pose: (w) => morning(w),
  },
  // 11b top shot: he lies on the asphalt, the ring of soldiers steps back
  {
    id: "11b", a: 852, b: 930, set: "yard", grade: "day", fog: MORNING,
    cam: move({ pos: [2.1, 2.7, -3.0], look: [0.5, 0.25, -6.1], fov: 44 }, { pos: [1.95, 3.0, -3.2], look: [0.5, 0.2, -6.1], fov: 42 }, lin),
    actors: (c) => {
      const r = L(1.0, 1.55, sm(seg(c.f, 852, 885)));
      const ring: ActorSpec[] = [0, 1, 2, 3, 4, 5, 6].map((i) => {
        const a = 1.95 + i * 0.6;
        return A(c.f + i * 5, SOLDIERS[i % 4], { at: [0.45 + r * Math.cos(a), 0, -6.3 + r * Math.sin(a) * 0.9], expr: i % 2 ? "shock" : "nervous", tint: T_DAY, res: 2 });
      });
      return [A(c.f, "ANDRIY", { at: [0.95, 0.02, -5.55], flat: true, roll: 1.05, expr: "dazed", tint: T_DAY, res: 3, shadow: false }), ...ring];
    },
    dof: () => ({ cInf: 3, focus: [0.45, 0.2, -6.3] }),
    pose: (w) => morning(w),
  },
  // 12a med room: Andriy on the cot, the medic writes
  {
    id: "12a", a: 930, b: 985, set: "med", grade: "med",
    cam: move({ pos: [-0.45, 1.62, 1.65], look: [1.25, 0.95, -1.0], fov: 44 }, { pos: [-0.2, 1.56, 1.35], look: [1.25, 0.95, -1.0], fov: 40 }),
    actors: (c) => [
      A(c.f, "ANDRIY", { at: [1.8, 0.64, -0.34], flat: true, roll: 0, expr: "neutral", look: 0.4, tint: T_MED, res: 2, shadow: false, scale: 0.92 }),
      A(c.f, "MEDIC", { at: [0.75, 0, -0.75], expr: "stern", facing: 1, right: "paper", look: 1, tint: T_MED, res: 3 }),
    ],
    dof: () => ({ cInf: 8, focus: [0.75, 1.4, -0.75] }),
  },
  // 12b the log line: date, time, symptoms (warm hope chord)
  {
    id: "12b", a: 985, b: 1050, set: "insert", grade: "med",
    cam: (c) => { const [fx, fy] = medTip(sm(seg(c.f, 990, 1044))); const p = onSheet(fx * 0.5 + 0.22, fy, -0.3); return { pos: [p.x + 0.03, p.y + 0.02, -0.06 - 0.02 * c.u], look: [p.x + 0.01, p.y, -0.3], fov: 44 }; },
    dof: () => ({ cInf: 12, focus: [0, 0, -0.3] }),
    pose: (w, c) => {
      const prog = sm(seg(c.f, 990, 1044));
      sheet(w, "med" + prog.toFixed(3), (g, W, H) => drawMedLog(g, W, H, prog));
      const [fx, fy] = medTip(prog), tip = onSheet(fx, fy - 0.008, -0.298);
      const dir = new THREE.Vector3(0.42, 0.62, 0.38).normalize();
      show(w, ["inkPen"], true);
      w.p.inkPen.position.copy(tip).addScaledVector(dir, 0.07);
      w.p.inkPen.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    },
  },
  // 13 the chat: "Хто ти?" — "Канцелярія. 21:00. Сам."
  {
    id: "13", a: 1050, b: 1140, set: "insert", grade: "night",
    cam: move({ pos: [0, 0.0, 0.26], look: [0, -0.005, 0], fov: 40 }, { pos: [0.004, -0.01, 0.205], look: [0, -0.012, 0], fov: 40 }),
    dof: () => ({ cInf: 16, focus: [0, 0, 0] }),
    pose: (w, c) => {
      show(w, ["phone"], true);
      const t = c.f - 1050, buzz = c.f >= 1122 && c.f < 1136 ? (Math.floor(c.f) % 2 ? 1 : -1) * 0.003 : 0;
      w.p.phone.position.set(buzz, 0, 0); w.p.phone.rotation.set(0, -0.03, 0.02 + buzz * 4);
      phone(w, { kind: "chat", t: Math.floor(t) }, "chat" + Math.min(Math.floor(t), 80) + (t % 10 < 5 ? "a" : "b"));
    },
  },
  // 14 Olya forwards the lawyer's contact
  {
    id: "14", a: 1140, b: 1205, set: "insert", grade: "night",
    cam: move({ pos: [0.01, -0.005, 0.25], look: [0, -0.01, 0], fov: 40 }, { pos: [-0.008, -0.022, 0.17], look: [-0.006, -0.026, 0], fov: 40 }),
    dof: () => ({ cInf: 16, focus: [0, -0.02, 0] }),
    pose: (w, c) => {
      show(w, ["phone"], true); w.p.phone.position.set(0, 0, 0); w.p.phone.rotation.set(0, 0.04, -0.02);
      const t = Math.floor(c.f - 1140); phone(w, { kind: "contact", t }, "con" + Math.min(t, 20));
    },
  },
  // 15a corridor: Andriy calls (phone at the ear)
  {
    id: "15a", a: 1205, b: 1265, set: "corridor", grade: "night",
    cam: move({ pos: [0.55, 1.65, -3.0], look: [0, 1.58, -6.2], fov: 36 }, { pos: [0.4, 1.63, -3.4], look: [0, 1.58, -6.2], fov: 34 }),
    actors: (c) => [A(c.f, "ANDRIY", { at: [0, 0, -6.2], right: "ear", expr: "neutral", look: 0.3, tint: T_COR, res: 3 })],
    dof: () => ({ cInf: 6, focus: [0, 1.42, -6.2] }),
  },
  // 15b Maryna at her desk (warm lamp, dark office, bokeh); the checklist builds in the overlay
  {
    id: "15b", a: 1265, b: 1370, set: "insert", grade: "office",
    cam: move({ pos: [0.4, 0.14, 1.25], look: [0, 0.0, -1.3], fov: 36 }, { pos: [0.28, 0.12, 0.98], look: [0, 0.0, -1.3], fov: 35 }),
    actors: (c) => [A(c.f, "MARYNA", { at: [0, -1.58, -1.3], expr: "neutral", right: "ear", look: -0.2, tint: T_LAMP, res: 3 })],
    dof: () => ({ cInf: 8, focus: [0, -0.1, -1.3] }),
    pose: (w) => marynaSet(w),
  },
  // 15c Andriy listening (small nods)
  {
    id: "15c", a: 1370, b: 1420, set: "corridor", grade: "night",
    cam: move({ pos: [0.32, 1.62, -3.9], look: [0, 1.56, -6.2], fov: 32 }, { pos: [0.26, 1.62, -4.1], look: [0, 1.56, -6.2], fov: 31 }),
    actors: (c) => [A(c.f, "ANDRIY", { at: [0, 0, -6.2], right: "ear", expr: "neutral", headTilt: Math.round(3 * Math.sin(c.t / 6)), tint: T_COR, res: 3 })],
    dof: () => ({ cInf: 9, focus: [0, 1.44, -6.2] }),
  },
  // 15d Maryna, closer
  {
    id: "15d", a: 1420, b: 1500, set: "insert", grade: "office",
    cam: move({ pos: [-0.22, 0.1, 0.78], look: [0, -0.02, -1.3], fov: 32 }, { pos: [-0.16, 0.09, 0.62], look: [0, -0.02, -1.3], fov: 31 }),
    actors: (c) => [A(c.f, "MARYNA", { at: [0, -1.58, -1.3], expr: c.f > 1470 ? "stern" : "neutral", right: "ear", look: 0.2, tint: T_LAMP, res: 3 })],
    dof: () => ({ cInf: 9, focus: [0, -0.05, -1.3] }),
    pose: (w) => marynaSet(w),
  },
  // 16a "А старий рапорт?"
  {
    id: "16a", a: 1500, b: 1545, set: "corridor", grade: "night",
    cam: move({ pos: [-0.3, 1.6, -4.0], look: [0, 1.52, -6.2], fov: 31 }, { pos: [-0.25, 1.6, -4.3], look: [0, 1.52, -6.2], fov: 30, roll: -2 }),
    actors: (c) => [A(c.f, "ANDRIY", { at: [0, 0, -6.2], right: "ear", expr: "stern", look: -0.3, tint: T_COR, res: 3 })],
    dof: () => ({ cInf: 10, focus: [0, 1.45, -6.2] }),
  },
  // 16b Maryna: "Тільки фото." (camera flash in overlay)
  {
    id: "16b", a: 1545, b: 1620, set: "insert", grade: "office",
    cam: move({ pos: [0.16, 0.07, 0.7], look: [0, -0.06, -1.3], fov: 30 }, { pos: [0.11, 0.06, 0.52], look: [0, -0.06, -1.3], fov: 29 }),
    actors: (c) => [A(c.f, "MARYNA", { at: [0, -1.58, -1.3], expr: "stern", right: "ear", look: 0, tint: T_LAMP, res: 3 })],
    dof: () => ({ cInf: 10, focus: [0, -0.04, -1.3] }),
    pose: (w) => marynaSet(w),
  },
  // 17 21:00, the office dark but for the desk lamp: slow dolly from the door; Svitlana holds out the folder
  {
    id: "17", a: 1620, b: 1712, set: "office", grade: "dark",
    cam: move({ pos: [-2.9, 1.62, 1.55], look: [0, 1.15, -0.75], fov: 42 }, { pos: [-1.0, 1.45, 0.85], look: [0, 1.25, -0.8], fov: 38 }),
    actors: (c) => [A(c.f, "SVITLANA", { at: [0, 0, -0.95], expr: "nervous", facing: -1, look: -1, right: c.f > 1650 ? "paper" : "hang", tint: T_DARKLAMP, res: 3 })],
    dof: () => ({ cInf: 7, focus: [0, 1.3, -0.95] }),
    pose: (w) => nightOffice(w),
  },
  // 18 the report: resolution "Відмовити", signature "Гнатюк" — two zoom hits
  {
    id: "18", a: 1712, b: 1830, set: "insert", grade: "night",
    cam: (c) => {
      const A0: Cam = { pos: [-0.04, 0.085, -0.08], look: [-0.045, 0.085, -0.3], fov: 40 };
      const A1: Cam = { pos: [-0.052, 0.1, -0.2], look: [-0.052, 0.1, -0.3], fov: 40 };
      const A2: Cam = { pos: [-0.048, 0.082, -0.175], look: [-0.048, 0.082, -0.3], fov: 40 };
      if (c.f < 1742) return creep(A0, 0.03, seg(c.f, 1712, 1742));
      if (c.f < 1790) return LC(creep(A0, 0.03, 1), creep(A1, 0.012, seg(c.f, 1742, 1790)), sm(seg(c.f, 1742, 1747)));
      return LC(creep(A1, 0.012, 1), creep(A2, 0.012, seg(c.f, 1790, 1830)), sm(seg(c.f, 1790, 1795)));
    },
    dof: () => ({ cInf: 13, focus: [-0.03, 0.085, -0.3] }),
    pose: (w, c) => {
      const hr = c.f >= 1742 && c.f < 1788 ? 0.6 + 0.4 * Math.sin((c.f - 1742) / 4) : 0;
      const hs = c.f >= 1790 ? 0.6 + 0.4 * Math.sin((c.f - 1790) / 4) : 0;
      sheet(w, `res${hr.toFixed(2)}-${hs.toFixed(2)}`, (g, W, H) => drawReport(g, W, H, { progress: 1, resolution: 1, hiRes: hr, hiSig: hs }));
    },
  },
  // 19 Svitlana whispers; lamp light on her glasses; the score drops out on "відпустці"
  {
    id: "19", a: 1830, b: 1915, set: "office", grade: "dark",
    cam: move({ pos: [0.72, 1.56, 1.35], look: [0, 1.42, -0.95], fov: 32 }, { pos: [0.56, 1.54, 1.02], look: [0, 1.42, -0.95], fov: 30 }),
    actors: (c) => [A(c.f, "SVITLANA", { at: [0, 0, -0.95], expr: "nervous", facing: 1, look: 0.4, tint: T_DARKLAMP, res: 3 })],
    dof: () => ({ cInf: 12, focus: [0, 1.42, -0.95] }),
    pose: (w) => nightOffice(w),
  },
  // 20 the door handle turns; light under the door; the lamp goes out -> black
  {
    id: "20", a: 1915, b: 1955, set: "office", grade: "dark",
    cam: move({ pos: [-2.98, 1.14, 1.02], look: [-3.45, 1.07, 1.3], fov: 40 }, { pos: [-3.08, 1.12, 1.1], look: [-3.45, 1.07, 1.3], fov: 36 }, lin),
    dof: () => ({ cInf: 12, focus: [-3.45, 1.07, 1.3] }),
    pose: (w, c) => {
      nightOffice(w);
      w.p.doorHandle.rotation.x = 0.62 * sm(seg(c.f, 1919, 1934));
      w.p.officeDoorStrip.visible = true; (w.p.officeDoorLight as THREE.PointLight).intensity = 2.5;
      if (c.f >= 1940) { (w.p.lampLight as THREE.PointLight).intensity = 0; w.p.lampBulb.visible = false; }
    },
  },
  // 21 end card (overlay over black)
  { id: "21", a: 1955, b: TOTAL2, set: "insert", grade: "night", cam: () => ({ pos: [0, 0, 5], look: [0, 0, 0], fov: 40 }) },
];

/** push along -z by d*u (paper close-ups) */
const creep = (C: Cam, d: number, u: number): Cam => ({ ...C, pos: [C.pos[0], C.pos[1], C.pos[2] - d * u] });
const LC = (a: Cam, b: Cam, u: number): Cam => ({ pos: LV(a.pos, b.pos, u), look: LV(a.look, b.look, u), fov: L(a.fov, b.fov, u), roll: L(a.roll ?? 0, b.roll ?? 0, u) });

// ---------------- set states ----------------
export function openGate(w: World, k: number) { w.p.gateL.position.x = -2.1 - 3.9 * k; w.p.gateR.position.x = 2.1 + 3.9 * k; }
export function carAt(w: World, at: [number, number, number], ry: number, tail: boolean) { w.p.car.position.set(...at); w.p.car.rotation.y = ry; w.p.carTail.visible = tail; }
export function morning(w: World) {
  const x = w.lx;
  x.yardAmb.color.set("#aab6c6"); x.yardAmb.groundColor.set("#3a3f47"); x.yardAmb.intensity = 2.7;
  x.yardMoon.color.set("#d4dbe6"); x.yardMoon.intensity = 1.3;
  x.sodium.forEach((l) => (l.intensity = 0)); x.sodiumGlow.forEach((m) => (m.visible = false));
  x.search.intensity = 0; w.p.car.visible = false;
}
export function nightOffice(w: World) {
  const x = w.lx;
  x.tube.intensity = 0; x.tubeGlow.forEach((m) => (m.visible = false)); x.officeAmb.intensity = 0.1;
  (w.p.lampLight as THREE.PointLight).intensity = 3.2;
  w.dyn.monitor.draw("off", (g, W, H) => { g.fillStyle = "#06080b"; g.fillRect(0, 0, W, H); });
}
export function marynaSet(w: World) { w.p.marynaDesk.visible = true; w.p.marynaDesk.position.set(0, -0.66, -0.95); }

export const resetProps2 = (w: World) => {
  show(w, ["sheet", "inkPen", "phone", "wrist", "marynaDesk", "finger", "penlight", "officeDoorStrip"], false);
  if (w.p.stackTop) w.p.stackTop.visible = true;
  // night defaults (ep.1 look)
  const x = w.lx;
  x.yardAmb.color.set("#4a64a0"); x.yardAmb.groundColor.set("#151a24"); x.yardAmb.intensity = 1.8;
  x.yardMoon.color.set("#8fa8d8"); x.yardMoon.intensity = 2.4;
  x.sodium.forEach((l) => (l.intensity = 55)); x.sodiumGlow.forEach((m) => (m.visible = true)); x.search.intensity = 60;
  x.tube.intensity = 6; x.tubeGlow.forEach((m) => (m.visible = true)); x.officeAmb.intensity = 0.55;
  (w.p.lampLight as THREE.PointLight).intensity = 2.2; w.p.lampBulb.visible = true;
  (w.p.officeDoorLight as THREE.PointLight).intensity = 0; w.p.doorHandle.rotation.x = 0;
  w.p.gateL.position.x = -2.1; w.p.gateR.position.x = 2.1;
  w.p.car.visible = true; w.p.car.position.set(-7, 0, -30); w.p.car.rotation.y = 0.5; w.p.carTail.visible = false;
  (w.p.hqWindowLight as THREE.PointLight).intensity = 0;
  w.dyn.monitor.draw("m", (g, W, H) => drawMonitor(g, W, H));
  w.dyn.calendar.draw("cal22", (g, W, H) => drawCalendar(g, W, H, 22));
  waveFlag2(w);
};
let flag2 = 0;
export const setFrame2 = (f: number) => { flag2 = f; setFlagFrame(f); };
const waveFlag2 = (w: World) => {
  const m = w.p.flag as THREE.Mesh; if (!m) return;
  const pos = (m.geometry as THREE.BufferGeometry).attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) { const x = (i % 13) / 12; pos.setZ(i, 0.18 * x * Math.sin(flag2 / 5 - x * 5)); }
  pos.needsUpdate = true; (m.geometry as THREE.BufferGeometry).computeVertexNormals();
};

export const KICKS2 = [120, 282, 838, 1122, 1742, 1790];
export const BLACK2: [number, number][] = [[1945, 1955]];

// ---------------- voice lines: the author's Roger take, placed by audio/raport/ep2_voice.py (output frames) ----------------
export const LINES2: Line[] = [
  { a: 2, b: 89, who: "ДИКТОР", text: "Один крок за ворота — і ти вже не жертва.", accent: "жертва", w: [2, 13, 21, 26, 38, 54, 60, 66, 71] },
  { a: 91, b: 140, who: "ДИКТОР", text: "Ти — обвинувачений.", accent: "обвинувачений", w: [91, 98] },
  { a: 160, b: 369, who: "ДИКТОР", text: "Самовільне залишення частини в умовах воєнного стану — стаття чотириста сім. Від п'яти до десяти років.", accent: "десяти", w: [160, 179, 192, 207, 211, 220, 236, 259, 271, 290, 309, 314, 326, 343, 355] },
  { a: 371, b: 445, who: "ТАРАС", text: "Андрюхо, ну! Зараз або ніколи.", accent: "ніколи", w: [371, 390, 410, 422, 428] },
  { a: 446, b: 485, who: "АНДРІЙ", text: "…Їдь без мене.", accent: "", w: [453, 467, 472] },
  { a: 486, b: 513, who: "ТАРАС", text: "Ну то й сиди.", accent: "сиди", w: [486, 492, 495, 497] },
  { a: 514, b: 585, who: "ДИКТОР", text: "Уранці на шикуванні Рудого не було.", accent: "Рудого", w: [514, 528, 534, 553, 566, 573] },
  { a: 600, b: 675, who: "ЛИСЕНКО", text: "Ковалю. Ти з ним дружив. Ти знав?", accent: "знав", w: [600, 625, 628, 631, 633, 659, 662] },
  { a: 720, b: 812, who: "ДИКТОР", text: "Андрій мовчав. А дзвін у вухах ставав гучнішим.", accent: "гучнішим", w: [720, 731, 756, 760, 772, 776, 783, 795] },
  { a: 814, b: 885, who: "ГОЛОСИ", text: "Медика! Медика сюди!", accent: "Медика", w: [817, 851, 869] },
  { a: 886, b: 970, who: "ДИКТОР", text: "Він упав просто в строю. На очах у всіх.", accent: "всіх", w: [886, 892, 900, 913, 916, 938, 943, 954, 957] },
  { a: 971, b: 1108, who: "ДИКТОР", text: "І цього разу медик усе записав. Дата. Час. Симптоми.", accent: "записав", w: [971, 974, 982, 995, 1008, 1016, 1046, 1069, 1089] },
  { a: 1176, b: 1228, who: "ДИКТОР", text: "Номер юриста скинула дружина.", accent: "юриста", w: [1177, 1185, 1198, 1212] },
  { a: 1230, b: 1373, who: "МАРИНА", text: "Пишіть новий рапорт. Вимагайте реєстрації — дату й номер. Копію — собі.", accent: "номер", w: [1230, 1239, 1248, 1269, 1282, 1312, 1318, 1322, 1342, 1356] },
  { a: 1374, b: 1518, who: "МАРИНА", text: "Відповідь має бути письмовою. Відмовлять — можна оскаржити у вищого командира.", accent: "письмовою", w: [1375, 1392, 1396, 1403, 1432, 1460, 1468, 1483, 1486, 1499] },
  { a: 1520, b: 1547, who: "АНДРІЙ", text: "А старий рапорт?", accent: "старий", w: [1520, 1522, 1534] },
  { a: 1548, b: 1634, who: "МАРИНА", text: "Знайдете — нічого не чіпайте. Тільки фото.", accent: "фото", w: [1548, 1576, 1589, 1594, 1617, 1625] },
  { a: 1636, b: 1691, who: "СВІТЛАНА", text: "Це лежало в папці майора.", accent: "майора", w: [1637, 1651, 1663, 1666, 1676] },
  { a: 1710, b: 1860, who: "ДИКТОР", text: "Його рапорт. З резолюцією «Відмовити». Підпис — капітан Гнатюк.", accent: "Відмовити", w: [1711, 1720, 1737, 1749, 1773, 1809, 1818, 1843] },
  { a: 1862, b: 1941, who: "СВІТЛАНА", text: "Тільки капітан того дня був у відпустці.", accent: "відпустці", w: [1862, 1869, 1884, 1889, 1898, 1918, 1920] },
];

// ---------------- HUD clock (story date/time per shot) ----------------
const hm = (h: number, m: number, s = 0) => h * 3600 + m * 60 + s;
export const HUD_TIME2: Record<string, [string, number]> = {
  "1": ["21.11", hm(23, 59, 10)], "2": ["21.11", hm(23, 59, 12)], "3": ["21.11", hm(23, 59, 14)], "4": ["21.11", hm(23, 59, 14)],
  "5": ["21.11", hm(23, 59, 20)], "6": ["21.11", hm(23, 59, 31)], "7": ["21.11", hm(23, 59, 40)],
  "8": ["22.11", hm(7, 0)], "9a": ["22.11", hm(7, 0, 40)], "9b": ["22.11", hm(7, 0, 52)], "10": ["22.11", hm(7, 2)], "11a": ["22.11", hm(7, 2, 9)], "11b": ["22.11", hm(7, 2, 12)],
  "12a": ["22.11", hm(7, 41)], "12b": ["22.11", hm(7, 42)], "13": ["22.11", hm(12, 14)], "14": ["22.11", hm(12, 20)],
  "15a": ["22.11", hm(18, 30)], "15b": ["22.11", hm(18, 30, 2)], "15c": ["22.11", hm(18, 30, 40)], "15d": ["22.11", hm(18, 30, 47)],
  "16a": ["22.11", hm(18, 31, 30)], "16b": ["22.11", hm(18, 31, 32)],
  "17": ["22.11", hm(21, 0)], "18": ["22.11", hm(21, 1)], "19": ["22.11", hm(21, 1, 20)], "20": ["22.11", hm(21, 1, 35)], "21": ["22.11", hm(21, 1, 37)],
};
