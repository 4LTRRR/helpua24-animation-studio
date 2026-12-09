// СЕРІЯ 1 «РАПОРТУ НЕМАЄ» — timeline (30 fps, 1965 frames), per storyboard series-raport/01_EP1.md.
// Voice is recorded later by the author: LINES hold the planned windows; once voice.wav exists, words.json replaces
// the even word spread in captions (see Captions in Overlay.tsx) and the shot bounds are nudged to it.
import * as THREE from "three";
import type { ActorSpec } from "./cards";
import { blinkAt } from "./cards";
import type { SetId, V3, World } from "./sets";
import { SEED } from "./palette";
import { drawReport, drawLogbook, drawPhone, drawCalendar, drawMonitor, PhoneMode } from "./props2d";

export const FPS = 30;
export const TOTAL = 1965;

export type Grade = "night" | "office" | "med" | "day" | "dark";
export type Cam = { pos: V3; look: V3; fov: number; roll?: number };
export type Ctx = { f: number; t: number; u: number };
export type Shot = {
  id: string; a: number; b: number; set: SetId; grade: Grade;
  cam: (c: Ctx) => Cam;
  actors?: (c: Ctx) => ActorSpec[];
  dof?: (c: Ctx) => { cInf: number; focus?: V3 };
  pose?: (w: World, c: Ctx) => void;
  /** per-shot fog / background override (e.g. the yard in the morning) */
  fog?: { color: string; density: number; bg: string };
};

// ---------------- easing / camera helpers ----------------
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const sm = (x: number) => { const u = clamp01(x); return u * u * u * (u * (u * 6 - 15) + 10); };
export const L = (a: number, b: number, u: number) => a + (b - a) * u;
export const LV = (a: V3, b: V3, u: number): V3 => [L(a[0], b[0], u), L(a[1], b[1], u), L(a[2], b[2], u)];
export const seg = (f: number, f0: number, f1: number) => clamp01((f - f0) / (f1 - f0));
/** move from A to B over the whole shot: eased, never static (bible: every hold creeps) */
export const move = (A: Cam, B: Cam, ease: (u: number) => number = (u) => 0.15 * u + 0.85 * sm(u)) => (c: Ctx): Cam => {
  const u = ease(c.u);
  return { pos: LV(A.pos, B.pos, u), look: LV(A.look, B.look, u), fov: L(A.fov, B.fov, u), roll: L(A.roll ?? 0, B.roll ?? 0, u) };
};
export const lin = (u: number) => u;

// ---------------- props helpers ----------------
export const show = (w: World, names: string[], on: boolean) => names.forEach((n) => { if (w.p[n]) w.p[n].visible = on; });
const ALWAYS_HIDDEN = ["finger", "penlight"];
const phone = (w: World, m: PhoneMode, key: string) => w.dyn.phone.draw(key, (g, W, H) => drawPhone(g, W, H, { ...m, reportCanvas: w.dyn.report.canvas }));
const report = (w: World, o: Parameters<typeof drawReport>[3], key: string) => w.dyn.report.draw(key, (g, W, H) => drawReport(g, W, H, o));

// tints: the scene light on the flat cards
const T_BOOTH: [number, number, number] = [0.92, 0.78, 0.7], T_OFFICE: [number, number, number] = [0.96, 0.98, 0.9];
const T_MED: [number, number, number] = [1.02, 1.04, 1.08], T_DARK: [number, number, number] = [0.1, 0.11, 0.15], T_MOON: [number, number, number] = [0.55, 0.64, 0.9];
const T_SHELTER: [number, number, number] = [0.9, 0.74, 0.66];

const A = (f: number, who: "ANDRIY" | "SVITLANA" | "TARAS" | "MEDIC", s: Omit<ActorSpec, "who">): ActorSpec => ({ who, blink: blinkAt(f, SEED[who]), ...s });

// ---------------- shots ----------------
export const SHOTS: Shot[] = [
  // 1 hook: finger slides down the empty rows of the registry
  {
    id: "1", a: 0, b: 48, set: "office", grade: "office",
    cam: move({ pos: [0.0, 1.22, 0.72], look: [-0.12, 0.79, 0.2], fov: 34 }, { pos: [-0.06, 1.06, 0.55], look: [-0.15, 0.79, 0.24], fov: 30 }),
    dof: () => ({ cInf: 16, focus: [-0.15, 0.8, 0.24] }),
    pose: (w, c) => {
      w.dyn.logbook.draw("lb0", (g, W, H) => drawLogbook(g, W, H));
      const fg = w.p.finger; fg.visible = true;
      fg.position.set(-0.153, 0.796, L(0.16, 0.29, sm(c.u)));
    },
  },
  // 2 Andriy: "Як — немає?"
  {
    id: "2", a: 48, b: 78, set: "office", grade: "office",
    cam: (c) => { const k = sm(seg(c.t, 0, 8)); return { pos: LV([0.25, 1.22, -1.05], [0.12, 1.3, -0.85], k), look: [0, 1.4, 0.95], fov: L(40, 35, k) - 0.05 * c.t, roll: 4 * k }; },
    actors: (c) => [A(c.f, "ANDRIY", { at: [0, 0, 0.95], expr: "shock", tint: T_OFFICE, res: 3 })],
    dof: () => ({ cInf: 13, focus: [0, 1.44, 0.95] }),
  },
  // 3 title flash (overlay), keep Andriy under it
  {
    id: "3", a: 78, b: 96, set: "office", grade: "office",
    cam: () => ({ pos: [0.12, 1.3, -0.85], look: [0, 1.4, 0.95], fov: 33, roll: 4 }),
    actors: (c) => [A(c.f, "ANDRIY", { at: [0, 0, 0.95], expr: "shock", tint: T_OFFICE, res: 3 })],
  },
  // 4 establishing: night base, crane down through fog
  {
    id: "4", a: 96, b: 180, set: "yard", grade: "night",
    cam: move({ pos: [-4, 14, 6], look: [0, 3, -16], fov: 50 }, { pos: [-0.8, 2.4, -5.5], look: [4.6, 1.5, -15.5], fov: 44 }),
    dof: () => ({ cInf: 0 }),
    pose: (w) => report(w, { progress: 1 }, "rep-full"),
  },
  // 5 Andriy on night guard by the booth
  {
    id: "5", a: 180, b: 315, set: "yard", grade: "night",
    cam: move({ pos: [2.2, 1.6, -9.8], look: [4.7, 1.3, -14.6], fov: 38 }, { pos: [3.7, 1.5, -12.6], look: [4.7, 1.42, -14.6], fov: 30 }),
    actors: (c) => [A(c.f, "ANDRIY", { at: [4.7, 0, -14.6], expr: "neutral", tint: T_BOOTH, res: 3, look: -0.4 })],
    dof: (c) => ({ cInf: L(9, 13, c.u), focus: [4.7, 1.42, -14.6] }),
    pose: (w) => { w.p.mug.position.set(5.3, 1.05 + 0.05, -15.2); w.p.mug.rotation.set(0, 0, 0); },
  },
  // 6 CU: two fingers to the temple, tunnel closes (overlay)
  {
    id: "6", a: 315, b: 435, set: "yard", grade: "night",
    cam: move({ pos: [3.75, 1.47, -12.75], look: [4.7, 1.38, -14.6], fov: 40, roll: 0 }, { pos: [3.95, 1.46, -13.1], look: [4.7, 1.38, -14.6], fov: 35, roll: 3 }, lin),
    actors: (c) => [A(c.f, "ANDRIY", { at: [4.7, 0, -14.6], expr: c.t > 40 ? "pained" : "neutral", left: c.t > 12 ? "temple" : "hang", tint: T_BOOTH, res: 3 })],
    dof: () => ({ cInf: 14, focus: [4.7, 1.44, -14.6] }),
  },
  // 7 the mug falls, Andriy slides down the booth wall; cut to black at 505
  {
    id: "7", a: 435, b: 525, set: "yard", grade: "night",
    cam: (c) => ({ pos: [3.7, 0.4, -13.2], look: [4.8, L(0.75, 0.45, sm(seg(c.f, 470, 500))), -14.7], fov: 40, roll: 12 * sm(seg(c.f, 478, 488)) }),
    actors: (c) => {
      const s = sm(seg(c.f, 474, 502));
      return [A(c.f, "ANDRIY", { at: [4.75, -0.55 * s, -14.75], roll: 0.28 * s, expr: s > 0.2 ? "dazed" : "pained", left: s > 0.1 ? "hang" : "temple", tint: T_BOOTH, res: 2 })];
    },
    dof: () => ({ cInf: 10, focus: [4.8, 0.5, -14.7] }),
    pose: (w, c) => {
      const m = w.p.mug, q = seg(c.f, 455, 480);
      if (c.f < 480) { m.position.set(L(5.3, 4.95, q), 1.1 - 1.05 * q * q, L(-15.2, -14.4, q)); m.rotation.set(q * 3, 0, q * 5); }
      else { const b = Math.max(0, Math.sin(seg(c.f, 480, 492) * Math.PI)) * 0.12; m.position.set(4.9, 0.05 + b, -14.35); m.rotation.set(Math.PI / 2, 0, 0.6); }
    },
  },
  // 8 med room: penlight in the eye
  {
    id: "8", a: 525, b: 645, set: "med", grade: "med",
    cam: move({ pos: [1.0, 1.5, 1.75], look: [0.3, 1.36, -0.45], fov: 42 }, { pos: [0.85, 1.48, 1.45], look: [0.28, 1.38, -0.45], fov: 38 }),
    actors: (c) => [
      A(c.f, "ANDRIY", { at: [0.02, 0, -0.2], expr: "neutral", facing: 1, tint: T_MED, res: 3, look: 0.6 }),
      A(c.f, "MEDIC", { at: [0.62, 0, -0.75], expr: c.t > 40 ? "stern" : "neutral", facing: -1, right: "phone", tint: T_MED, res: 2, look: -0.8 }),
    ],
    dof: () => ({ cInf: 9, focus: [-0.15, 1.44, -0.2] }),
    pose: (w, c) => { const pl = w.p.penlight; pl.visible = c.t < 70; pl.position.set(0.12 + 0.02 * Math.sin(c.t / 5), 1.47, -0.1); },
  },
  // 9a handwriting close-up
  {
    id: "9a", a: 645, b: 700, set: "insert", grade: "night",
    cam: move({ pos: [0.02, 0.0, 0.08], look: [0.0, 0.0, -0.3], fov: 44 }, { pos: [0.02, 0.04, 0.0], look: [0.01, 0.03, -0.3], fov: 36 }),
    dof: () => ({ cInf: 12, focus: [0, 0.03, -0.3] }),
    pose: (w, c) => {
      const prog = L(0.05, 0.75, c.u);
      report(w, { progress: prog }, "rep-" + prog.toFixed(3));
      show(w, ["sheet", "inkPen"], true); w.p.phone.visible = false;
      // pen tip follows the line being written
      const total = 228, n = prog * total, line = Math.min(4, Math.floor(n / 46)), xin = (n - line * 46) / 46;
      const tip = new THREE.Vector3(-0.105 + 0.21 * ((line ? 90 : 150) + 820 * xin) / 1024, 0.1485 - 0.297 * (500 + line * 70) / 1448, -0.298);
      const dir = new THREE.Vector3(0.35, 0.5, 0.79).normalize();
      w.p.inkPen.position.copy(tip).addScaledVector(dir, 0.07);
      w.p.inkPen.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    },
  },
  // 9b corridor: he carries the report
  {
    id: "9b", a: 700, b: 750, set: "corridor", grade: "night",
    cam: move({ pos: [0.15, 1.55, -7.2], look: [0, 1.25, -12.5], fov: 38 }, { pos: [0.1, 1.5, -7.6], look: [0, 1.3, -11.2], fov: 36 }, lin),
    actors: (c) => [A(c.f, "ANDRIY", { at: [0, 0, L(-12.6, -10.8, c.u)], mode: "stroll", phase: (c.f / 30) % 1, right: "paper", expr: "neutral", tint: [0.82, 0.84, 0.86] })],
    dof: () => ({ cInf: 4 }),
    pose: (w) => report(w, { progress: 1 }, "rep-full"),
  },
  // 10 office: report goes onto the stack, the stamp stays unused (foreground)
  {
    id: "10", a: 750, b: 870, set: "office", grade: "office",
    cam: move({ pos: [-0.85, 0.95, 0.85], look: [0.0, 1.32, -0.9], fov: 44 }, { pos: [-0.72, 0.96, 0.65], look: [0.0, 1.35, -0.9], fov: 40 }),
    actors: (c) => [A(c.f, "SVITLANA", { at: [0, 0, -0.95], expr: "neutral", facing: -1, look: -1, right: c.f < 812 ? "paper" : "hang", tint: T_OFFICE, res: 3 })],
    dof: () => ({ cInf: 12, focus: [0, 1.38, -0.95] }),
    pose: (w, c) => { w.p.stackTop.visible = c.f >= 812; },
  },
  // 11 the empty "Вх. №" field
  {
    id: "11", a: 870, b: 945, set: "insert", grade: "night",
    cam: move({ pos: [-0.04, 0.1, -0.12], look: [-0.054, 0.123, -0.3], fov: 42 }, { pos: [-0.05, 0.118, -0.19], look: [-0.054, 0.123, -0.3], fov: 36 }),
    dof: () => ({ cInf: 13, focus: [-0.054, 0.123, -0.3] }),
    pose: (w, c) => {
      const hi = c.f >= 893 ? 0.5 + 0.5 * Math.sin((c.f - 893) / 4) : 0;
      report(w, { progress: 1, hiNo: hi }, "rep-hi" + hi.toFixed(2));
      show(w, ["sheet"], true); show(w, ["inkPen", "phone"], false);
    },
  },
  // 12a calendar flips
  {
    id: "12a", a: 945, b: 980, set: "office", grade: "office",
    cam: move({ pos: [2.05, 1.66, -2.35], look: [2.2, 1.7, -2.98], fov: 40 }, { pos: [2.12, 1.68, -2.5], look: [2.2, 1.7, -2.98], fov: 38 }),
    dof: () => ({ cInf: 5, focus: [2.2, 1.7, -2.98] }),
    pose: (w, c) => { const d = c.f < 960 ? 14 : 15; w.dyn.calendar.draw("cal" + d, (g, W, H) => drawCalendar(g, W, H, d)); },
  },
  // 12b awake on the bunk (moonlight)
  {
    id: "12b", a: 980, b: 1015, set: "barracks", grade: "night",
    cam: move({ pos: [0.95, 1.3, -1.0], look: [0, 0.62, -1.45], fov: 48 }, { pos: [0.8, 1.25, -1.15], look: [0, 0.62, -1.5], fov: 44 }),
    actors: (c) => [A(c.f, "ANDRIY", { at: [0, 0.63, -0.45], flat: true, expr: "neutral", look: 0, tint: T_MOON, res: 2, shadow: false })],
    dof: () => ({ cInf: 12, focus: [0, 0.65, -1.6] }),
  },
  // 12c phone: no new messages
  {
    id: "12c", a: 1015, b: 1050, set: "insert", grade: "night",
    cam: move({ pos: [0.0, -0.01, 0.24], look: [0, -0.01, 0], fov: 38 }, { pos: [0.01, -0.01, 0.2], look: [0, -0.01, 0], fov: 38 }),
    dof: () => ({ cInf: 16, focus: [0, 0, 0] }),
    pose: (w) => { show(w, ["phone"], true); show(w, ["sheet", "inkPen"], false); w.p.phone.position.set(0, 0, 0); w.p.phone.rotation.set(0, 0, 0.04); phone(w, { kind: "idle" }, "idle"); },
  },
  // 13a video call with Olya
  {
    id: "13a", a: 1050, b: 1150, set: "insert", grade: "night",
    cam: move({ pos: [0.03, 0.01, 0.26], look: [0, 0, 0], fov: 40 }, { pos: [0.0, 0.0, 0.21], look: [0, 0, 0], fov: 40 }),
    dof: () => ({ cInf: 16, focus: [0, 0, 0] }),
    pose: (w, c) => { show(w, ["phone"], true); show(w, ["sheet", "inkPen"], false); w.p.phone.position.set(0, 0, 0); w.p.phone.rotation.set(0, -0.08, 0.03); phone(w, { kind: "call", t: c.t }, "call" + ((c.t % 40) < 22 ? 1 : 0)); },
  },
  // 13b "Він збрехав": the smile drops, the phone hand trembles
  {
    id: "13b", a: 1150, b: 1185, set: "barracks", grade: "night",
    cam: move({ pos: [0.15, 1.05, 1.75], look: [0, 0.92, -0.35], fov: 40 }, { pos: [0.1, 1.03, 1.5], look: [0, 0.94, -0.35], fov: 37 }),
    actors: (c) => [A(c.f, "ANDRIY", { at: [0, 0.32, -0.35], mode: "sit", right: "phone", expr: c.f < 1158 ? "smile" : "neutral", tremble: c.f >= 1158 ? c.f % 3 : 0, tint: T_MOON, res: 3, shadow: false })],
    dof: () => ({ cInf: 12, focus: [0, 1.15, -0.35] }),
  },
  // 14a office: "Я вам його особисто віддавав!" (low angle)
  {
    id: "14a", a: 1185, b: 1248, set: "office", grade: "office",
    cam: move({ pos: [-0.45, 0.98, -1.25], look: [0, 1.42, 0.85], fov: 40 }, { pos: [-0.38, 1.0, -1.05], look: [0, 1.44, 0.85], fov: 36 }),
    actors: (c) => [A(c.f, "ANDRIY", { at: [0, 0, 0.85], expr: "pained", tilt: -4, tint: T_OFFICE, res: 3 })],
    dof: () => ({ cInf: 12, focus: [0, 1.45, 0.85] }),
  },
  // 14b Svitlana from above, eyes on the monitor
  {
    id: "14b", a: 1248, b: 1305, set: "office", grade: "office",
    cam: move({ pos: [0.65, 2.35, 1.45], look: [0, 1.15, -0.95], fov: 42 }, { pos: [0.55, 2.25, 1.2], look: [0, 1.17, -0.95], fov: 39 }),
    actors: (c) => [A(c.f, "SVITLANA", { at: [0, 0, -0.95], expr: "nervous", facing: 1, look: 1, tint: T_OFFICE, res: 3 })],
    dof: () => ({ cInf: 11, focus: [0, 1.38, -0.95] }),
  },
  // 15 gallery: dive into the phone
  {
    id: "15", a: 1305, b: 1380, set: "insert", grade: "night",
    cam: move({ pos: [0.06, 0.02, 0.42], look: [0, 0, 0], fov: 40 }, { pos: [0, 0, 0.17], look: [0, 0, 0], fov: 40 }),
    dof: () => ({ cInf: 16, focus: [0, 0, 0] }),
    pose: (w) => { show(w, ["phone"], true); show(w, ["sheet", "inkPen"], false); report(w, { progress: 1 }, "rep-full"); w.p.phone.position.set(0, 0, 0); w.p.phone.rotation.set(0, 0, 0); phone(w, { kind: "gallery" }, "gal"); },
  },
  // 16 zoomed photo: no number, no acceptance mark (red circles)
  {
    id: "16", a: 1380, b: 1470, set: "insert", grade: "night",
    cam: move({ pos: [0, 0, 0.17], look: [0, 0, 0], fov: 40 }, { pos: [0, 0, 0.15], look: [0, 0, 0], fov: 40 }),
    dof: () => ({ cInf: 14, focus: [0, 0, 0] }),
    pose: (w, c) => {
      show(w, ["phone"], true); show(w, ["sheet", "inkPen"], false);
      const z = L(1, 1.3, sm(seg(c.f, 1380, 1400))), c0 = seg(c.f, 1386, 1400), c1 = seg(c.f, 1424, 1440);
      // the red circles are drawn on the report canvas itself, then the phone shows the zoomed photo
      report(w, { progress: 1, circles: [c0, c1] }, `rep-c${c0.toFixed(2)}-${c1.toFixed(2)}`);
      phone(w, { kind: "photo", zoom: z }, `ph${z.toFixed(3)}-${c0.toFixed(2)}-${c1.toFixed(2)}`);
    },
  },
  // 17 the commander's door, light under it
  {
    id: "17", a: 1470, b: 1560, set: "corridor", grade: "night",
    cam: move({ pos: [-0.75, 1.45, -8.6], look: [1.29, 1.2, -13], fov: 34 }, { pos: [-0.55, 1.42, -9.6], look: [1.29, 1.18, -13], fov: 32 }, lin),
    dof: () => ({ cInf: 3, focus: [1.29, 1.2, -13] }),
  },
  // 18 smoking shelter: Taras offers the car
  {
    id: "18", a: 1560, b: 1680, set: "yard", grade: "night",
    cam: (c) => { const a = L(0.38, -0.12, sm(c.u)); return { pos: [13.45 + 3.3 * Math.sin(a), 1.6, 14.3 + 3.3 * Math.cos(a)], look: [13.45, 1.25, 14.3], fov: 50 }; },
    actors: (c) => [
      A(c.f, "TARAS", { at: [12.95, 0, 14.4], expr: c.t % 50 < 30 ? "smile" : "grin", facing: 1, tint: T_SHELTER, res: 2 }),
      A(c.f, "ANDRIY", { at: [13.95, 0, 14.25], expr: c.t > 80 ? "stern" : "neutral", facing: -1, look: -1, tint: T_SHELTER, res: 2 }),
    ],
    dof: () => ({ cInf: 9, focus: [13.45, 1.4, 14.3] }),
  },
  // 19 walking to the gate (silhouette), music swells
  {
    id: "19", a: 1680, b: 1770, set: "yard", grade: "night",
    cam: move({ pos: [2.8, 1.75, -6.6], look: [0.5, 1.3, -19], fov: 40 }, { pos: [1.7, 1.6, -10.3], look: [0.5, 1.3, -19], fov: 38 }, lin),
    actors: (c) => [A(c.f, "ANDRIY", { at: [L(1.6, 0.75, c.u), 0, L(-11.6, -15.2, c.u)], mode: "stroll", phase: (c.f / 30) % 1, tint: T_DARK, res: 2 })],
    dof: () => ({ cInf: 3, focus: [1, 1.2, -14] }),
  },
  // 20 SMS from an unknown number
  {
    id: "20", a: 1770, b: 1830, set: "insert", grade: "night",
    cam: move({ pos: [0, 0, 0.26], look: [0, 0, 0], fov: 40 }, { pos: [0, 0, 0.22], look: [0, 0, 0], fov: 40 }),
    dof: () => ({ cInf: 16, focus: [0, 0, 0] }),
    pose: (w, c) => {
      show(w, ["phone"], true); show(w, ["sheet", "inkPen"], false);
      const buzz = c.f >= 1782 && c.f < 1800 ? (c.f % 2 ? 1 : -1) * 0.0035 : 0;
      w.p.phone.position.set(buzz, 0, 0); w.p.phone.rotation.set(0, 0, 0.02 + buzz * 4);
      const t = Math.max(0, c.f - 1782);
      phone(w, { kind: "sms", t }, "sms" + Math.min(6, t));
    },
  },
  // 21 he turns: one lit window in HQ; snap to black at 1880
  {
    id: "21", a: 1830, b: 1890, set: "yard", grade: "night",
    cam: (c) => { const k = sm(seg(c.f, 1838, 1878)); return { pos: [1.35, 1.55, -17.3], look: LV([0.5, 1.5, 21], [0.9, 5.3, 21], k), fov: L(40, 14, k) }; },
    actors: (c) => [A(c.f, "ANDRIY", { at: [0.75, 0, -15.6], expr: "stern", tint: T_DARK, res: 2, facing: 1 })],
    dof: (c) => ({ cInf: c.f < 1850 ? 5 : 0, focus: [0.9, 5, 21] }),
    pose: (w, c) => { (w.p.hqWindowLight as THREE.PointLight).intensity = c.f > 1836 ? 4 : 0; },
  },
  // 22 end card (overlay over black)
  { id: "22", a: 1890, b: TOTAL, set: "insert", grade: "night", cam: () => ({ pos: [0, 0, 5], look: [0, 0, 0], fov: 40 }) },
];

/** impacts: 7-frame flip shakes */
export const KICKS = [80, 489, 900, 1386, 1424, 1782, 1880];
/** cuts to black (overlay) */
export const BLACK: [number, number][] = [[505, 525], [1880, 1890]];

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const ctxOf = (s: Shot, f: number): Ctx => ({ f, t: f - s.a, u: (f - s.a) / Math.max(1, s.b - s.a - 1) });

export const resetProps = (w: World) => {
  ALWAYS_HIDDEN.forEach((n) => { if (w.p[n]) w.p[n].visible = false; });
  show(w, ["sheet", "inkPen"], false); show(w, ["phone"], false);
  if (w.p.stackTop) w.p.stackTop.visible = true;
  w.dyn.monitor.draw("m", (g, W, H) => drawMonitor(g, W, H));
  w.dyn.calendar.draw("cal14", (g, W, H) => drawCalendar(g, W, H, 14));
  (w.p.hqWindowLight as THREE.PointLight).intensity = 0;
  waveFlag(w);
};
let flagFrame = 0;
export const setFlagFrame = (f: number) => { flagFrame = f; };
const waveFlag = (w: World) => {
  const m = w.p.flag as THREE.Mesh; if (!m) return;
  const pos = (m.geometry as THREE.BufferGeometry).attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) { const x = (i % 13) / 12; pos.setZ(i, 0.18 * x * Math.sin(flagFrame / 5 - x * 5)); }
  pos.needsUpdate = true; (m.geometry as THREE.BufferGeometry).computeVertexNormals();
};

// ---------------- voice lines (planned windows; the author records to these) ----------------
// a/b: spoken span (frames); w: frame of each caption word, from the author's voice take (audio/raport/ep1_voice.py)
export type Line = { a: number; b: number; who: string; text: string; accent: string; w?: number[] };
export const LINES: Line[] = [
  { a: 2, b: 64, who: "СВІТЛАНА", text: "Ковалю, твого рапорту немає.", accent: "рапорту", w: [2, 16, 34, 49] },
  { a: 66, b: 99, who: "АНДРІЙ", text: "Як — немає?", accent: "немає", w: [66, 76] },
  { a: 101, b: 182, who: "ДИКТОР", text: "Тижнем раніше. Військова частина. Ніч.", accent: "Ніч", w: [101, 110, 134, 147, 171] },
  { a: 184, b: 283, who: "ДИКТОР", text: "Сержант Андрій Коваль. Три місяці тому — контузія.", accent: "контузія", w: [184, 197, 206, 227, 230, 242, 264] },
  { a: 314, b: 450, who: "ДИКТОР", text: "Відтоді — дзвін у вухах. І біль, від якого темніє в очах.", accent: "темніє", w: [314, 332, 346, 353, 369, 375, 389, 399, 413, 430, 436] },
  { a: 451, b: 493, who: "ДИКТОР", text: "На посту він знепритомнів.", accent: "знепритомнів", w: [451, 456, 466, 473] },
  { a: 528, b: 619, who: "МЕДИК", text: "Тобі потрібне обстеження. Пиши рапорт на ВЛК.", accent: "обстеження", w: [528, 534, 546, 575, 584, 594, 599] },
  { a: 646, b: 730, who: "ДИКТОР", text: "Він написав рапорт. І сам відніс у канцелярію.", accent: "канцелярію", w: [647, 651, 666, 678, 688, 695, 708, 710] },
  { a: 761, b: 801, who: "СВІТЛАНА", text: "Залиш. Потім зареєструю.", accent: "зареєструю", w: [761, 783, 790] },
  { a: 842, b: 915, who: "ДИКТОР", text: "Вхідного номера йому так і не дали.", accent: "номера", w: [848, 870, 883, 890, 898, 901, 905] },
  { a: 917, b: 1025, who: "ДИКТОР", text: "Він чекав. День. Три. Тиждень.", accent: "Тиждень", w: [917, 924, 947, 976, 1012] },
  { a: 1051, b: 1074, who: "ОЛЯ", text: "Ти як там?", accent: "", w: [1051, 1057, 1065] },
  { a: 1088, b: 1146, who: "АНДРІЙ", text: "Нормально. Усе вирішується.", accent: "", w: [1088, 1114, 1123] },
  { a: 1148, b: 1171, who: "ДИКТОР", text: "Він збрехав.", accent: "збрехав", w: [1148, 1154] },
  { a: 1186, b: 1248, who: "АНДРІЙ", text: "Я вам його особисто віддавав!", accent: "особисто", w: [1188, 1193, 1197, 1205, 1231] },
  { a: 1250, b: 1307, who: "СВІТЛАНА", text: "У журналі порожньо, Ковалю.", accent: "", w: [1250, 1253, 1271, 1291] },
  { a: 1309, b: 1360, who: "ДИКТОР", text: "Але в нього було фото рапорту.", accent: "фото", w: [1309, 1313, 1317, 1322, 1330, 1341] },
  { a: 1381, b: 1466, who: "ДИКТОР", text: "Без номера. Без відмітки про прийняття.", accent: "відмітки", w: [1385, 1392, 1420, 1426, 1440, 1446] },
  { a: 1476, b: 1538, who: "ГНАТЮК", text: "Нема рапорту — нема питання.", accent: "питання", w: [1476, 1488, 1512, 1519] },
  { a: 1561, b: 1667, who: "ТАРАС", text: "Є машина. Уночі — і додому. Багато хто так робить.", accent: "додому", w: [1561, 1566, 1583, 1596, 1601, 1618, 1632, 1641, 1651] },
  { a: 1686, b: 1745, who: "ДИКТОР", text: "Тієї ночі він узяв рюкзак.", accent: "рюкзак", w: [1686, 1697, 1708, 1717, 1728] },
];

// ---------------- HUD clock (story date/time per shot) ----------------
export const HUD_TIME: Record<string, [string, number]> = {
  "1": ["21.11", 10 * 3600 + 42 * 60], "2": ["21.11", 10 * 3600 + 42 * 60 + 2], "3": ["21.11", 10 * 3600 + 42 * 60 + 3],
  "4": ["14.11", 2 * 3600 + 13 * 60], "5": ["14.11", 2 * 3600 + 14 * 60], "6": ["14.11", 2 * 3600 + 19 * 60], "7": ["14.11", 2 * 3600 + 21 * 60],
  "8": ["14.11", 9 * 3600 + 20 * 60], "9a": ["14.11", 10 * 3600 + 2 * 60], "9b": ["14.11", 10 * 3600 + 5 * 60], "10": ["14.11", 10 * 3600 + 6 * 60], "11": ["14.11", 10 * 3600 + 6 * 60 + 30],
  "12a": ["15.11", 8 * 3600], "12b": ["17.11", 3 * 3600 + 12 * 60], "12c": ["20.11", 21 * 3600 + 40 * 60], "13a": ["20.11", 21 * 3600 + 47 * 60], "13b": ["20.11", 21 * 3600 + 51 * 60],
  "14a": ["21.11", 10 * 3600 + 43 * 60], "14b": ["21.11", 10 * 3600 + 43 * 60 + 3], "15": ["21.11", 10 * 3600 + 44 * 60], "16": ["21.11", 10 * 3600 + 44 * 60 + 3],
  "17": ["21.11", 10 * 3600 + 51 * 60], "18": ["21.11", 23 * 3600 + 31 * 60], "19": ["21.11", 23 * 3600 + 57 * 60], "20": ["21.11", 23 * 3600 + 58 * 60], "21": ["21.11", 23 * 3600 + 58 * 60 + 2], "22": ["21.11", 23 * 3600 + 58 * 60 + 4],
};
