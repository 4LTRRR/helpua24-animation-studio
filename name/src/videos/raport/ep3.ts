// СЕРІЯ 3 «ПІДПИС» — timeline (30 fps, 2070 frames), per storyboard series-raport/03_EP3.md.
// Same world and cast (sets.ts / palette.ts). LINES3 hold the planned windows until the author's take is placed;
// then WARP3 bends the picture to the voice (as in ep.2).
import * as THREE from "three";
import type { ActorSpec } from "./cards";
import { blinkAt } from "./cards";
import type { World } from "./sets";
import { SEED, CastKey } from "./palette";
import { Shot, Line, sm, L, LV, seg, move, lin, show } from "./ep1";
import { drawReport, drawPhone, drawCalendar, PhoneMode } from "./props2d";
import { resetProps2, setFrame2, openGate, carAt, morning, nightOffice, marynaSet } from "./ep2";

export const TOTAL3 = 2070;
/** time warp to the author's take: [timeline frame, output frame] (same table: audio/raport/ep3_warp.json) */
export const WARP3: [number, number][] = [[0, 0], [80, 129], [98, 150], [116, 168], [205, 243], [240, 261], [282, 317], [294, 324], [318, 339], [380, 376], [468, 489], [489, 502], [624, 663], [633, 669], [744, 812], [753, 817], [828, 929], [852, 943], [900, 969], [912, 992], [960, 1026], [1004, 1074], [1014, 1092], [1026, 1104], [1134, 1225], [1143, 1230], [1248, 1354], [1271, 1374], [1290, 1391], [1336, 1464], [1368, 1479], [1380, 1497], [1452, 1583], [1458, 1594], [1500, 1637], [1518, 1648], [1584, 1687], [1596, 1694], [1710, 1851], [1722, 1858], [1746, 1873], [1755, 1878], [1812, 1939], [1827, 1948], [1950, 2078], [1990, 2118], [2070, 2198]];
export const OUT_TOTAL3 = WARP3[WARP3.length - 1][1];

const sheet = (w: World, key: string, fn: (g: CanvasRenderingContext2D, W: number, H: number) => void) => { w.dyn.report.draw(key, fn); show(w, ["sheet"], true); };
/** paper fraction (0..1, 0..1) -> world point on the insert sheet (0.21 x 0.297 at z = -0.3) */
const onSheet = (fx: number, fy: number, z = -0.298) => new THREE.Vector3(-0.105 + 0.21 * fx, 0.1485 - 0.297 * fy, z);
/** phone screen; photo modes show the report canvas (drawn with the resolution first) */
const phone = (w: World, m: PhoneMode, key: string) => {
  if (m.kind === "gallery" || m.kind === "photo") w.dyn.report.draw("photoRes", (g, W, H) => drawReport(g, W, H, { progress: 1, resolution: 1 }));
  w.dyn.phone.draw(key, (g, W, H) => drawPhone(g, W, H, { ...m, reportCanvas: w.dyn.report.canvas }));
};
const phoneAt = (w: World, buzz = 0, ry = -0.03, rz = 0.02) => { show(w, ["phone"], true); w.p.phone.position.set(buzz, 0, 0); w.p.phone.rotation.set(0, ry, rz + buzz * 4); };

type RGB = [number, number, number];
const T_SIL: RGB = [0.045, 0.048, 0.06], T_DARK: RGB = [0.15, 0.16, 0.21], T_PHONEFACE: RGB = [0.42, 0.5, 0.72];
const T_DARKLAMP: RGB = [0.78, 0.62, 0.48], T_LAMP: RGB = [1.0, 0.88, 0.74], T_OFFICE: RGB = [0.96, 0.98, 0.9];
const T_DAY: RGB = [0.86, 0.88, 0.92], T_DAWN: RGB = [0.66, 0.74, 0.92], T_COR: RGB = [0.82, 0.84, 0.86];
const T_MED: RGB = [1.02, 1.04, 1.08], T_SHELTER: RGB = [0.9, 0.74, 0.66], T_SHADE: RGB = [0.2, 0.19, 0.2];

const A = (f: number, who: CastKey, s: Omit<ActorSpec, "who">): ActorSpec => ({ who, blink: blinkAt(f, SEED[who]), ...s });
const MORNING = { color: "#8d97a3", density: 0.034, bg: "#8d97a3" };
const DOOR_X = -3.15;

// ---------------- shots ----------------
export const SHOTS3: Shot[] = [
  // 1 hook: extreme close-up of the signature "кап. Гнатюк"; a crack runs through the ink (overlay)
  {
    id: "1", a: 0, b: 98, set: "insert", grade: "night",
    cam: (c) => ({ pos: [L(-0.02, -0.05, sm(c.u)), L(0.07, 0.075, c.u), L(-0.16, -0.225, sm(c.u))], look: [L(-0.03, -0.05, sm(c.u)), 0.077, -0.3], fov: 40, roll: L(-4, 1, c.u) }),
    dof: () => ({ cInf: 14, focus: [-0.04, 0.078, -0.3] }),
    pose: (w, c) => { const hs = c.f >= 52 ? Math.min(1, (c.f - 52) / 8) : 0; sheet(w, "sig" + hs.toFixed(2), (g, W, H) => drawReport(g, W, H, { progress: 1, resolution: 1, hiSig: 0.6 * hs })); },
  },
  // 2 title flash (overlay)
  { id: "2", a: 98, b: 116, set: "insert", grade: "night", cam: () => ({ pos: [-0.05, 0.075, -0.225], look: [-0.05, 0.077, -0.3], fov: 40 }), pose: (w) => sheet(w, "sig0.00", (g, W, H) => drawReport(g, W, H, { progress: 1, resolution: 1 })) },
  // 3 the office door opens: Lysenko's silhouette against the corridor light, a wedge of light on the floor (low angle)
  {
    id: "3", a: 116, b: 210, set: "office", grade: "dark",
    cam: move({ pos: [-1.25, 0.42, 0.75], look: [-3.3, 1.15, 1.55], fov: 46 }, { pos: [-1.5, 0.45, 0.85], look: [-3.3, 1.2, 1.55], fov: 40 }),
    actors: (c) => [A(c.f, "LYSENKO", { at: [L(-3.4, DOOR_X, sm(seg(c.f, 120, 140))), 0, 1.6], expr: "stern", tint: T_SIL, res: 3, shadow: false })],
    dof: () => ({ cInf: 6, focus: [DOOR_X, 1.4, 1.6] }),
    pose: (w, c) => { nightOffice(w); doorOpen(w, sm(seg(c.f, 116, 128))); },
  },
  // 4 Andriy pressed against the cabinets: he kills the phone screen, his face drops into the dark
  {
    id: "4", a: 210, b: 240, set: "office", grade: "dark",
    cam: (c) => ({ pos: [-2.25, 1.45, -0.75], look: [-3.2, 1.12, -2.05], fov: 38, roll: c.f % 2 ? 0.4 : -0.4 }),
    actors: (c) => [A(c.f, "ANDRIY", { at: [-3.2, 0, -2.05], expr: "nervous", right: "phone", look: -0.5, tint: c.f < 222 ? T_PHONEFACE : T_DARK, res: 3, shadow: false })],
    dof: () => ({ cInf: 12, focus: [-3.2, 1.45, -2.05] }),
    pose: (w) => { nightOffice(w); doorOpen(w, 1); },
  },
  // 5a Svitlana at the lamp: "Звіт… доробляю."
  {
    id: "5a", a: 240, b: 290, set: "office", grade: "dark",
    cam: move({ pos: [0.72, 1.5, 1.05], look: [0, 1.15, -0.95], fov: 34 }, { pos: [0.6, 1.48, 0.9], look: [0, 1.17, -0.95], fov: 33 }),
    actors: (c) => [A(c.f, "SVITLANA", { at: [0, 0, -0.95], expr: "nervous", look: -0.8, tremble: c.f % 4 < 2 ? 0.5 : 0, tint: T_DARKLAMP, res: 3 })],
    dof: () => ({ cInf: 12, focus: [0, 1.42, -0.95] }),
    pose: (w) => { nightOffice(w); doorOpen(w, 1); folderOn(w, true); },
  },
  // 5b Lysenko at the desk, face in shadow: "Папку." — takes the folder, walks out (his watch glints in the lamp)
  {
    id: "5b", a: 290, b: 378, set: "office", grade: "dark",
    cam: move({ pos: [-0.1, 1.78, -1.6], look: [0.45, 1.2, 0.8], fov: 44 }, { pos: [-0.05, 1.8, -1.65], look: [-1.1, 1.15, 1.15], fov: 46 }),
    actors: (c) => {
      const go = sm(seg(c.f, 340, 378));
      return [
        A(c.f, "LYSENKO", { at: [L(0.05, -2.4, go), 0, L(0.78, 1.45, go)], expr: "stern", right: c.f >= 318 ? "paper" : "hang", mode: go > 0 && go < 1 ? "stroll" : "stand", phase: (go * 2) % 1, tint: T_SHADE, res: 3 }),
      ];
    },
    dof: () => ({ cInf: 7, focus: [0.05, 1.45, 0.78] }),
    pose: (w, c) => { nightOffice(w); doorOpen(w, 1); folderOn(w, c.f < 318); },
  },
  // 6a Andriy steps out of the shadow toward the lamp
  {
    id: "6a", a: 378, b: 412, set: "office", grade: "dark",
    cam: move({ pos: [-0.9, 1.5, 0.5], look: [-2.6, 1.15, -1.7], fov: 40 }, { pos: [-1.05, 1.5, 0.3], look: [-2.3, 1.15, -1.45], fov: 38 }),
    actors: (c) => {
      const k = sm(seg(c.f, 380, 408));
      return [A(c.f, "ANDRIY", { at: [L(-3.0, -2.25, k), 0, L(-2.0, -1.4, k)], expr: "stern", right: "phone", mode: k > 0 && k < 1 ? "stroll" : "stand", phase: (k * 1.5) % 1, tint: [L(T_DARK[0], T_DARKLAMP[0], k), L(T_DARK[1], T_DARKLAMP[1], k), L(T_DARK[2], T_DARKLAMP[2], k)], res: 3 })];
    },
    dof: () => ({ cInf: 8, focus: [-2.4, 1.4, -1.5] }),
    pose: (w) => { nightOffice(w); },
  },
  // 6b the gallery: the photo of the resolution (warm note)
  {
    id: "6b", a: 412, b: 470, set: "insert", grade: "night",
    cam: move({ pos: [0.01, -0.005, 0.27], look: [0, -0.01, 0], fov: 40 }, { pos: [-0.004, 0.0, 0.19], look: [-0.006, 0.0, 0], fov: 40 }),
    dof: () => ({ cInf: 16, focus: [0, 0, 0] }),
    pose: (w, c) => { phoneAt(w, 0, 0.04, -0.02); const z = 1 + 0.6 * sm(seg(c.f, 420, 466)); phone(w, { kind: "photo", zoom: z, fx: 0.3, fy: 0.24, clock: "21:03" }, "gal" + z.toFixed(3)); },
  },
  // 7a dawn, barracks window: Andriy calls
  {
    id: "7a", a: 470, b: 520, set: "barracks", grade: "day",
    cam: move({ pos: [1.4, 1.6, 2.2], look: [3.0, 1.2, 0.45], fov: 40 }, { pos: [1.6, 1.58, 1.95], look: [3.0, 1.2, 0.45], fov: 38 }),
    actors: (c) => [A(c.f, "ANDRIY", { at: [3.0, 0, 0.45], right: "ear", expr: "neutral", look: -0.4, tint: T_DAWN, res: 3 })],
    dof: () => ({ cInf: 7, focus: [3.0, 1.45, 0.45] }),
  },
  // 7b Maryna: "службове підроблення" (article card in the overlay)
  {
    id: "7b", a: 520, b: 630, set: "insert", grade: "office",
    cam: move({ pos: [0.38, 0.1, 1.3], look: [0, -0.32, -1.3], fov: 38 }, { pos: [0.26, 0.08, 1.05], look: [0, -0.3, -1.3], fov: 37 }),
    actors: (c) => [A(c.f, "MARYNA", { at: [0, -1.58, -1.3], expr: c.f > 590 ? "stern" : "neutral", right: "ear", look: -0.2, tint: T_LAMP, res: 3 })],
    dof: () => ({ cInf: 8, focus: [0, -0.1, -1.3] }),
    pose: (w) => marynaSet(w),
  },
  // 7c Andriy listening at the window
  {
    id: "7c", a: 630, b: 676, set: "barracks", grade: "day",
    cam: move({ pos: [2.05, 1.58, 1.7], look: [3.0, 1.22, 0.45], fov: 36 }, { pos: [2.15, 1.58, 1.55], look: [3.0, 1.22, 0.45], fov: 35 }),
    actors: (c) => [A(c.f, "ANDRIY", { at: [3.0, 0, 0.45], right: "ear", expr: "stern", headTilt: Math.round(3 * Math.sin(c.t / 6)), tint: T_DAWN, res: 3 })],
    dof: () => ({ cInf: 9, focus: [3.0, 1.45, 0.45] }),
  },
  // 7d Maryna, closer: the checklist builds in the overlay
  {
    id: "7d", a: 676, b: 750, set: "insert", grade: "office",
    cam: move({ pos: [-0.2, 0.08, 0.95], look: [0, -0.28, -1.3], fov: 35 }, { pos: [-0.15, 0.07, 0.8], look: [0, -0.27, -1.3], fov: 34 }),
    actors: (c) => [A(c.f, "MARYNA", { at: [0, -1.58, -1.3], expr: "stern", right: "ear", look: 0.2, tint: T_LAMP, res: 3 })],
    dof: () => ({ cInf: 9, focus: [0, -0.05, -1.3] }),
    pose: (w) => marynaSet(w),
  },
  // 8 midday, the gate: a car rolls in, Capt. Hnatiuk steps out (crane down)
  {
    id: "8", a: 750, b: 850, set: "yard", grade: "day", fog: MORNING,
    cam: move({ pos: [-2.6, 2.4, -8.6], look: [0.3, 0.8, -17.5], fov: 44 }, { pos: [-0.9, 1.5, -9.8], look: [1.6, 1.05, -14.4], fov: 38 }),
    actors: (c) => (c.f >= 812 ? [A(c.f, "HNATIUK", { at: [L(1.25, 2.05, sm(seg(c.f, 812, 834))), 0, -14.4], expr: "stern", look: -0.3, tint: T_DAY, res: 3 })] : []),
    dof: (c) => ({ cInf: L(1, 6, c.u), focus: [1.0, 1.2, -15] }),
    pose: (w, c) => { morning(w); openGate(w, 1); w.p.car.visible = true; carAt(w, [0.2, 0, L(-32, -15.6, 1 - (1 - sm(seg(c.f, 752, 806))) ** 2)], 0, false); },
  },
  // 9a commander's office (day): Hnatiuk looks at Andriy's phone; the wall clock ticks
  {
    id: "9a", a: 850, b: 886, set: "office", grade: "office",
    cam: move({ pos: [0.8, 1.5, 1.55], look: [0, 1.12, -0.95], fov: 38 }, { pos: [0.7, 1.48, 1.35], look: [0, 1.12, -0.95], fov: 36 }),
    actors: (c) => [A(c.f, "HNATIUK", { at: [0, 0, -0.95], expr: "neutral", right: "phone", look: -0.3, tint: T_OFFICE, res: 3 })],
    dof: () => ({ cInf: 9, focus: [0, 1.45, -0.95] }),
    pose: (w) => dayOffice(w),
  },
  // 9b over his shoulder: the photo, zoomed on the signature — "Це не мій підпис."
  {
    id: "9b", a: 886, b: 960, set: "insert", grade: "office",
    cam: move({ pos: [0.006, -0.022, 0.24], look: [0, -0.028, 0], fov: 40 }, { pos: [0.0, -0.02, 0.2], look: [0, -0.026, 0], fov: 40 }),
    dof: () => ({ cInf: 16, focus: [0, 0, 0] }),
    pose: (w, c) => {
      phoneAt(w, 0, -0.05, 0.03);
      const z = 1.6 + 0.9 * sm(seg(c.f, 886, 900)) + 0.3 * sm(seg(c.f, 900, 958));
      phone(w, { kind: "photo", zoom: z, fx: 0.24, fy: 0.215, clock: "13:21" }, "sig" + z.toFixed(3));
    },
  },
  // 10 Hnatiuk, close: "Лисенко. До мене. Зараз."
  {
    id: "10", a: 960, b: 1026, set: "office", grade: "office",
    cam: move({ pos: [0.4, 1.55, 0.75], look: [0, 1.2, -0.95], fov: 33 }, { pos: [0.34, 1.55, 0.55], look: [0, 1.2, -0.95], fov: 32 }),
    actors: (c) => [A(c.f, "HNATIUK", { at: [0, 0, -0.95], expr: "stern", look: 0.1, tint: T_OFFICE, res: 3 })],
    dof: () => ({ cInf: 12, focus: [0, 1.5, -0.95] }),
    pose: (w) => dayOffice(w),
  },
  // 11 Lysenko's face for the first time: sweating, angry (snap push-in)
  {
    id: "11", a: 1026, b: 1140, set: "office", grade: "office",
    cam: (c) => { const k = sm(seg(c.f, 1026, 1034)); return { pos: LV([-0.45, 1.45, -1.25], [-0.3, 1.5, -0.6], k), look: [0, 1.25, 0.95], fov: L(46, 34, k) - 0.02 * c.t, roll: L(0, -3, k) }; },
    actors: (c) => [A(c.f, "LYSENKO", { at: [0, 0, 0.95], expr: c.f < 1090 ? "nervous" : "stern", tremble: c.f > 1095 ? (c.f % 3) * 0.5 : 0, look: 0.2, tint: T_OFFICE, res: 3 })],
    dof: () => ({ cInf: 12, focus: [0, 1.55, 0.95] }),
    pose: (w) => dayOffice(w),
  },
  // 12 Hnatiuk stands: low angle, window light behind, slow arc — "вирішують лікарі"
  {
    id: "12", a: 1140, b: 1260, set: "office", grade: "office",
    cam: (c) => { const a = L(0.35, 0.05, sm(c.u)); return { pos: [1.2 + 1.7 * Math.sin(a), 0.5, -0.6 + 1.7 * Math.cos(a)], look: [1.2, 1.45, -0.6], fov: 42 }; },
    actors: (c) => [A(c.f, "HNATIUK", { at: [1.2, 0, -0.6], expr: "stern", look: 0.4, tint: T_OFFICE, res: 3 })],
    dof: () => ({ cInf: 6, focus: [1.2, 1.5, -0.6] }),
    pose: (w) => dayOffice(w),
  },
  // 13 the stamp slams down on the new report
  {
    id: "13", a: 1260, b: 1290, set: "insert", grade: "office",
    cam: (c) => { const t = onSheet(0.3, 0.78); return { pos: [t.x + 0.03, t.y + 0.035, -0.12], look: [t.x, t.y, -0.3], fov: 44 }; },
    dof: () => ({ cInf: 10, focus: [-0.04, -0.1, -0.3] }),
    pose: (w, c) => {
      const inked = c.f >= 1271;
      sheet(w, "reg" + (inked ? 1 : 0), (g, W, H) => drawReport(g, W, H, { progress: 1, stamp: inked ? 1 : 0 }));
      const st = w.p.stamp3; st.visible = true;
      const down = 1 - sm(seg(c.f, 1260, 1271)) ** 2, up = sm(seg(c.f, 1276, 1290));
      const h = c.f < 1271 ? 0.14 * down : c.f < 1276 ? 0 : 0.12 * up;
      st.position.copy(onSheet(0.303, 0.845, -0.297 + h)); st.rotation.set(0, 0, -0.12);
    },
  },
  // 14 up the sheet to the registration field: "Вх. № 1147" is written; the HUD types the number (overlay)
  {
    id: "14", a: 1290, b: 1380, set: "insert", grade: "office",
    cam: (c) => {
      const k = sm(seg(c.f, 1290, 1312)), p0 = onSheet(0.3, 0.78), p1 = onSheet(0.24, 0.088);
      const p = new THREE.Vector3().lerpVectors(p0, p1, k);
      return { pos: [p.x + 0.01, p.y + 0.01, L(-0.12, -0.19, k) - 0.015 * seg(c.f, 1312, 1380)], look: [p.x, p.y, -0.3], fov: 44 };
    },
    dof: () => ({ cInf: 12, focus: [-0.05, 0.12, -0.3] }),
    pose: (w, c) => { const rn = seg(c.f, 1300, 1334); sheet(w, "regno" + rn.toFixed(3), (g, W, H) => drawReport(g, W, H, { progress: 1, stamp: 1, regNo: rn })); },
  },
  // 15 corridor: Svitlana, quietly; Andriy nods
  {
    id: "15", a: 1380, b: 1500, set: "corridor", grade: "night",
    cam: move({ pos: [0.1, 1.6, -3.5], look: [0, 1.45, -6.1], fov: 36 }, { pos: [0.05, 1.58, -4.1], look: [0, 1.45, -6.1], fov: 34 }),
    actors: (c) => [
      A(c.f, "SVITLANA", { at: [-0.36, 0, -6.0], expr: c.f < 1452 ? "nervous" : "smile_closed", look: 0.7, tint: T_COR, res: 3 }),
      A(c.f + 5, "ANDRIY", { at: [0.34, 0, -6.2], expr: c.f < 1456 ? "neutral" : "smile", look: -0.7, headTilt: c.f > 1440 && c.f < 1452 ? 3 : 0, tint: T_COR, res: 3 }),
    ],
    dof: () => ({ cInf: 6, focus: [0, 1.45, -6.1] }),
  },
  // 16 hospital: the MRI table slides him in; the doctor at the monitor
  {
    id: "16", a: 1500, b: 1590, set: "med", grade: "med",
    cam: move({ pos: [2.7, 1.65, 1.9], look: [0.4, 0.8, 0.6], fov: 44 }, { pos: [2.3, 1.5, 1.4], look: [0.4, 0.85, 0.4], fov: 40 }),
    actors: (c) => {
      const s = 0.7 * sm(seg(c.f, 1504, 1580));
      return [
        A(c.f, "ANDRIY_HOME", { at: [0.6, 0.69, 1.92 - s], flat: true, roll: 0, expr: "neutral", tint: T_MED, res: 2, shadow: false, scale: 0.9 }),
        A(c.f, "MEDIC", { at: [-0.45, 0, 1.75], expr: c.f > 1540 ? "smile" : "neutral", look: 0.6, tint: T_MED, res: 3 }),
      ];
    },
    dof: () => ({ cInf: 6, focus: [0.4, 0.9, 0.6] }),
    pose: (w, c) => { show(w, ["mri", "mriScreen"], true); w.p.mriTable.position.z = -0.7 * sm(seg(c.f, 1504, 1580)); },
  },
  // 17 infographic: COMPLAINT -> CHECK -> RESULT ? (overlay over the dark insert stage)
  {
    id: "17", a: 1590, b: 1720, set: "insert", grade: "night",
    cam: move({ pos: [0, 0, 1.2], look: [0, 0, -4], fov: 40 }, { pos: [0.1, 0.05, 0.9], look: [0, 0, -4], fov: 38 }, lin),
    dof: () => ({ cInf: 10, focus: [0, 0, 0] }),
  },
  // 18 video call with Olya: the same split as ep.1, now he smiles
  {
    id: "18", a: 1720, b: 1810, set: "insert", grade: "night",
    cam: move({ pos: [0.0, -0.01, 0.25], look: [0, -0.01, 0], fov: 40 }, { pos: [0.004, -0.008, 0.21], look: [0, -0.008, 0], fov: 40 }),
    dof: () => ({ cInf: 16, focus: [0, 0, 0] }),
    pose: (w, c) => { phoneAt(w, 0, 0.03, -0.015); const t = Math.floor(c.f - 1720); phone(w, { kind: "call", t }, "olya" + (t % 40 < 22 ? "a" : "b")); },
  },
  // 19a evening: an unknown number rings
  {
    id: "19a", a: 1810, b: 1840, set: "insert", grade: "night",
    cam: move({ pos: [0.0, 0.0, 0.24], look: [0, -0.01, 0], fov: 40 }, { pos: [0.0, -0.004, 0.2], look: [0, -0.01, 0], fov: 40 }),
    dof: () => ({ cInf: 16, focus: [0, 0, 0] }),
    pose: (w, c) => { const t = Math.floor(c.f - 1810), buzz = t % 12 < 6 ? (t % 2 ? 1 : -1) * 0.0025 : 0; phoneAt(w, buzz); phone(w, { kind: "incoming", t, clock: "21:32" }, "inc" + t); },
  },
  // 19b the bench by the smoking shelter: Taras's hoarse voice (slow push-in)
  {
    id: "19b", a: 1840, b: 1950, set: "yard", grade: "night",
    cam: move({ pos: [13.15, 1.2, 17.6], look: [13.4, 0.72, 14.6], fov: 38 }, { pos: [13.3, 1.2, 16.7], look: [13.4, 0.74, 14.6], fov: 35 }),
    actors: (c) => [A(c.f, "ANDRIY", { at: [13.4, 0.02, 14.6], mode: "sit", right: "ear", expr: c.f < 1880 ? "shock" : "nervous", look: 0.1, tint: T_SHELTER, res: 3 })],
    dof: () => ({ cInf: 8, focus: [13.4, 1.0, 14.6] }),
  },
  // 20 the lawyer's card, the call button pulsing -> black
  {
    id: "20", a: 1950, b: 1990, set: "insert", grade: "night",
    cam: move({ pos: [0.0, -0.01, 0.22], look: [0, -0.01, 0], fov: 40 }, { pos: [0.0, -0.022, 0.16], look: [0, -0.024, 0], fov: 40 }),
    dof: () => ({ cInf: 16, focus: [0, -0.02, 0] }),
    pose: (w, c) => { phoneAt(w, 0, 0.02, -0.01); const t = Math.floor(c.f - 1950); phone(w, { kind: "dial", t, clock: "21:33" }, "dial" + t); },
  },
  // 21 end card (overlay over black)
  { id: "21", a: 1990, b: TOTAL3, set: "insert", grade: "night", cam: () => ({ pos: [0, 0, 5], look: [0, 0, 0], fov: 40 }) },
];

// ---------------- set states ----------------
function doorOpen(w: World, k: number) {
  show(w, ["doorway", "doorWedge"], k > 0);
  ((w.p.doorway as THREE.Mesh).material as THREE.MeshBasicMaterial).color.set("#ffd9a8").multiplyScalar(2.2 * k);
  ((w.p.doorWedge as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = 0.55 * k;
  (w.p.doorBeam as THREE.PointLight).intensity = 9 * k;
}
function folderOn(w: World, on: boolean) { w.p.folder.visible = on; }
function dayOffice(w: World) {
  w.dyn.calendar.draw("cal23", (g, W, H) => drawCalendar(g, W, H, 23));
  if (w.p.stackTop) w.p.stackTop.visible = false;
}

export const resetProps3 = (w: World) => {
  resetProps2(w);
  show(w, ["doorway", "doorWedge", "folder", "mri", "mriScreen", "stamp3"], false);
  (w.p.doorBeam as THREE.PointLight).intensity = 0;
  w.p.mriTable.position.z = 0;
};
export const setFrame3 = setFrame2;

export const KICKS3 = [80, 900, 1004, 1271];
export const BLACK3: [number, number][] = [[1985, 1990]];

/** HUD: the registration number types in after the stamp and stays */
export const hudNo3 = (f: number) => {
  if (f < 1336) return null;
  const n = Math.min(4, Math.floor((f - 1336) / 3) + 1);
  return { text: "1147".slice(0, n), pulse: f < 1350 ? 1 : Math.max(0, 1 - (f - 1350) / 30) * (0.6 + 0.4 * Math.sin((f - 1350) / 3)) };
};

// ---------------- voice lines: the author's take, placed by audio/raport/ep3_voice.py (output frames) ----------------
export const LINES3: Line[] = [
  { a: 2, b: 148, who: "ДИКТОР", text: "Підпис був його. Але того дня його не було в частині.", accent: "частині", w: [2,  15,  32,  61,  67,  76,  88,  110,  117,  124,  129] },
  { a: 168, b: 243, who: "ЛИСЕНКО", text: "Світлано Петрівно. Чому ви ще тут?", accent: "тут", w: [168,  182,  210,  219,  225,  231] },
  { a: 261, b: 317, who: "СВІТЛАНА", text: "Звіт… доробляю.", accent: "", w: [261,  292] },
  { a: 324, b: 337, who: "ЛИСЕНКО", text: "Папку.", accent: "Папку", w: [324] },
  { a: 376, b: 489, who: "ДИКТОР", text: "Папку він забрав. Але фото вже було в телефоні.", accent: "телефоні", w: [376,  387,  392,  420,  427,  443,  457,  466,  471] },
  { a: 502, b: 663, who: "МАРИНА", text: "Якщо підпис не його — це вже може бути службове підроблення. Окрема стаття.", accent: "підроблення", w: [502,  513,  526,  533,  560,  564,  569,  579,  586,  602,  635,  648] },
  { a: 669, b: 812, who: "МАРИНА", text: "Тільки факти. Копії. Скарга — вищому командиру. Без погроз.", accent: "вищому", w: [669,  678,  703,  726,  742,  762,  789,  799] },
  { a: 817, b: 929, who: "ДИКТОР", text: "А в обід із відпустки повернувся капітан.", accent: "капітан", w: [821,  833,  836,  849,  858,  882,  911] },
  { a: 943, b: 992, who: "ГНАТЮК", text: "Це не мій підпис.", accent: "підпис", w: [943,  951,  959,  969] },
  { a: 1026, b: 1092, who: "ГНАТЮК", text: "Лисенко. До мене. Зараз.", accent: "Зараз", w: [1026,  1052,  1058,  1074] },
  { a: 1104, b: 1225, who: "ЛИСЕНКО", text: "Людей нема, капітане! Усіх на ВЛК — хто воюватиме?", accent: "воюватиме", w: [1104,  1119,  1134,  1157,  1170,  1178,  1189,  1200] },
  { a: 1230, b: 1354, who: "ГНАТЮК", text: "Придатний він чи ні — вирішують лікарі. Не ти. І не я.", accent: "лікарі", w: [1230,  1249,  1254,  1261,  1276,  1293,  1315,  1322,  1328,  1341,  1344] },
  { a: 1391, b: 1479, who: "ДИКТОР", text: "Цього разу рапорт зареєстрували. З номером.", accent: "зареєстрували", w: [1391,  1399,  1411,  1423,  1458,  1464] },
  { a: 1497, b: 1583, who: "СВІТЛАНА", text: "Мені сказали їх не реєструвати. Пробачте.", accent: "", w: [1497,  1506,  1520,  1527,  1533,  1565] },
  { a: 1594, b: 1637, who: "АНДРІЙ", text: "Дякую, що не змовчали.", accent: "змовчали", w: [1594,  1609,  1613,  1618] },
  { a: 1648, b: 1687, who: "ЛІКАР", text: "Добре, що ви не стали чекати.", accent: "чекати", w: [1648,  1661,  1664,  1669,  1672,  1679] },
  { a: 1694, b: 1851, who: "ДИКТОР", text: "За скаргою призначили перевірку. Чим вона закінчиться — поки невідомо.", accent: "невідомо", w: [1694,  1702,  1720,  1744,  1768,  1779,  1791,  1817,  1829] },
  { a: 1858, b: 1873, who: "ОЛЯ", text: "Ти як?", accent: "", w: [1858,  1864] },
  { a: 1878, b: 1939, who: "АНДРІЙ", text: "Тепер — справді нормально.", accent: "нормально", w: [1878,  1891,  1922] },
  { a: 1948, b: 2076, who: "ТАРАС", text: "Андрюхо… це я. Я хочу повернутися. Мені страшно.", accent: "повернутися", w: [1948,  1980,  1985,  2005,  2008,  2016,  2052,  2059] },
];

// ---------------- HUD clock ----------------
const hm = (h: number, m: number, s = 0) => h * 3600 + m * 60 + s;
export const HUD_TIME3: Record<string, [string, number]> = {
  "1": ["22.11", hm(21, 1, 40)], "2": ["22.11", hm(21, 1, 43)], "3": ["22.11", hm(21, 1, 44)], "4": ["22.11", hm(21, 1, 47)],
  "5a": ["22.11", hm(21, 1, 49)], "5b": ["22.11", hm(21, 1, 51)], "6a": ["22.11", hm(21, 3, 10)], "6b": ["22.11", hm(21, 3, 20)],
  "7a": ["23.11", hm(7, 15)], "7b": ["23.11", hm(7, 15, 3)], "7c": ["23.11", hm(7, 15, 40)], "7d": ["23.11", hm(7, 15, 42)],
  "8": ["23.11", hm(13, 5)], "9a": ["23.11", hm(13, 20)], "9b": ["23.11", hm(13, 20, 2)], "10": ["23.11", hm(13, 21)],
  "11": ["23.11", hm(13, 24)], "12": ["23.11", hm(13, 24, 6)], "13": ["23.11", hm(13, 52)], "14": ["23.11", hm(13, 52, 1)],
  "15": ["23.11", hm(14, 10)], "16": ["28.11", hm(10, 20)], "17": ["05.12", hm(9, 0)], "18": ["05.12", hm(20, 10)],
  "19a": ["05.12", hm(21, 32)], "19b": ["05.12", hm(21, 32, 2)], "20": ["05.12", hm(21, 33)], "21": ["05.12", hm(21, 33, 5)],
};
