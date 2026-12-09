// «РАПОРТ» — the 3D world: five procedural sets (night yard, office, med room, corridor, barracks) plus an insert stage
// for phone / paper close-ups. Each set lives at its own X offset and is shown alone (its lights go with it).
// Materials are cel-shaded (MeshToonMaterial, 3-step ramp) so practical lights (sodium lamps, desk lamps, fluorescent
// tubes) all read; the ink pass draws the outlines. Palette: series bible §3.
import * as THREE from "three";

export type V3 = [number, number, number];
export type SetId = "yard" | "office" | "med" | "corridor" | "barracks" | "insert";
export const OFFSET: Record<SetId, number> = { yard: 0, office: 1000, med: 2000, corridor: 3000, barracks: 4000, insert: 5000 };

// ---------------- helpers ----------------
const rng = (seed: number) => { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
const RAMP = (() => {
  const d = new Uint8Array([70, 70, 70, 255, 150, 150, 150, 255, 255, 255, 255, 255]);
  const t = new THREE.DataTexture(d, 3, 1, THREE.RGBAFormat);
  t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true;
  return t;
})();
export const toon = (color: THREE.ColorRepresentation, o: { map?: THREE.Texture; emissive?: THREE.ColorRepresentation; emissiveMap?: THREE.Texture; ei?: number; side?: THREE.Side } = {}) =>
  new THREE.MeshToonMaterial({ color, gradientMap: RAMP, map: o.map ?? null, emissive: o.emissive ?? 0x000000, emissiveMap: o.emissiveMap ?? null, emissiveIntensity: o.ei ?? 1, side: o.side ?? THREE.FrontSide });
/** self-lit (lamps, screens, lit windows): HDR values > 1 bloom */
export const glow = (color: THREE.ColorRepresentation, k = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), toneMapped: true });

export const ctex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, rep?: [number, number]) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); }
  return t;
};
const noise = (g: CanvasRenderingContext2D, w: number, h: number, base: string, spots: string[], n: number, r0: number, r1: number, seed: number, a = 0.25) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  const R = rng(seed);
  for (let i = 0; i < n; i++) { g.globalAlpha = a * R(); g.fillStyle = spots[i % spots.length]; g.beginPath(); g.ellipse(R() * w, R() * h, r0 + R() * (r1 - r0), r0 + R() * (r1 - r0), R() * 3, 0, 7); g.fill(); }
  g.globalAlpha = 1;
};

type Opt = { cast?: boolean; recv?: boolean; ry?: number; rx?: number; rz?: number };
export const box = (parent: THREE.Object3D, size: V3, pos: V3, m: THREE.Material, o: Opt = {}) => {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), m);
  mesh.position.set(pos[0], pos[1] + size[1] / 2, pos[2]);
  mesh.rotation.set(o.rx ?? 0, o.ry ?? 0, o.rz ?? 0);
  mesh.castShadow = o.cast ?? true; mesh.receiveShadow = o.recv ?? true;
  parent.add(mesh); return mesh;
};
export const cyl = (parent: THREE.Object3D, r0: number, r1: number, h: number, pos: V3, m: THREE.Material, seg = 20, o: Opt = {}) => {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), m);
  mesh.position.set(pos[0], pos[1] + h / 2, pos[2]); mesh.rotation.set(o.rx ?? 0, o.ry ?? 0, o.rz ?? 0);
  mesh.castShadow = o.cast ?? true; mesh.receiveShadow = o.recv ?? true;
  parent.add(mesh); return mesh;
};
export const plane = (parent: THREE.Object3D, w: number, h: number, pos: V3, m: THREE.Material, o: Opt = {}) => {
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
  mesh.position.set(...pos); mesh.rotation.set(o.rx ?? 0, o.ry ?? 0, o.rz ?? 0);
  mesh.receiveShadow = o.recv ?? true; mesh.castShadow = o.cast ?? false;
  parent.add(mesh); return mesh;
};
const point = (parent: THREE.Object3D, col: THREE.ColorRepresentation, i: number, d: number, pos: V3, shadow = false) => {
  const l = new THREE.PointLight(col, i, d, 1.6); l.position.set(...pos);
  if (shadow) { l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.bias = -0.002; l.shadow.radius = 3; }
  parent.add(l); return l;
};

// ---------------- textures ----------------
const TEX = {
  asphalt: () => ctex(512, 512, (g) => { noise(g, 512, 512, "#23272e", ["#2f343c", "#15181d", "#3a3f47"], 900, 1, 5, 3, 0.5); noise2(g); }, [26, 26]),
  concrete: () => ctex(512, 512, (g) => {
    noise(g, 512, 512, "#6f747a", ["#5e6369", "#7f848a", "#4f545a"], 500, 4, 26, 5, 0.18);
    g.strokeStyle = "#3e4248"; g.lineWidth = 6; g.strokeRect(0, 0, 512, 512);
  }),
  lino: () => ctex(512, 512, (g) => {
    noise(g, 512, 512, "#59625c", ["#4d5550", "#666f69"], 300, 6, 30, 9, 0.2);
    g.strokeStyle = "#454c47"; g.lineWidth = 3; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, 512); g.moveTo(0, i * 128); g.lineTo(512, i * 128); g.stroke(); }
  }, [8, 8]),
  officeWall: () => ctex(256, 512, (g) => {
    noise(g, 256, 512, "#c9c9bd", ["#b9b9ad", "#d4d4c8"], 120, 10, 40, 11, 0.2);
    noise(g, 256, 0, "#000", [], 0, 0, 0, 0);
    g.fillStyle = "#5e7466"; g.fillRect(0, 512 * 0.5, 256, 512 * 0.5);
    g.fillStyle = "#4b5e52"; g.fillRect(0, 512 * 0.5 - 6, 256, 6);
  }, [6, 1]),
  medWall: () => ctex(256, 512, (g) => {
    g.fillStyle = "#dfe7ec"; g.fillRect(0, 0, 256, 512);
    for (let y = 256; y < 512; y += 32) for (let x = 0; x < 256; x += 32) { g.fillStyle = (x + y) % 64 ? "#c4d3dc" : "#cfdbe2"; g.fillRect(x + 1, y + 1, 30, 30); }
  }, [6, 1]),
  cabinet: () => ctex(256, 512, (g) => {
    g.fillStyle = "#6c737a"; g.fillRect(0, 0, 256, 512);
    for (let i = 0; i < 4; i++) { g.strokeStyle = "#3c4248"; g.lineWidth = 6; g.strokeRect(12, 12 + i * 124, 232, 112); g.fillStyle = "#b7bcc2"; g.fillRect(100, 52 + i * 124, 56, 12); g.fillStyle = "#e9e6dc"; g.fillRect(104, 30 + i * 124, 48, 16); }
  }),
  bars: () => ctex(256, 256, (g) => { g.fillStyle = "#3b4048"; g.fillRect(0, 0, 256, 256); g.fillStyle = "#2a2e34"; for (let x = 8; x < 256; x += 32) g.fillRect(x, 0, 10, 256); g.fillRect(0, 120, 256, 12); }),
  blinds: () => ctex(128, 256, (g) => { g.fillStyle = "#0e1a2c"; g.fillRect(0, 0, 128, 256); g.fillStyle = "#24364f"; for (let y = 0; y < 256; y += 12) g.fillRect(0, y, 128, 7); }),
  door: () => ctex(256, 512, (g) => { g.fillStyle = "#5a4636"; g.fillRect(0, 0, 256, 512); g.strokeStyle = "#3e2f24"; g.lineWidth = 8; g.strokeRect(24, 24, 208, 200); g.strokeRect(24, 260, 208, 220); g.fillStyle = "#b7a98a"; g.fillRect(200, 250, 30, 12); }),
  plate: (txt: string) => ctex(512, 160, (g) => {
    g.fillStyle = "#c9b16a"; g.fillRect(0, 0, 512, 160); g.strokeStyle = "#6a5a2a"; g.lineWidth = 10; g.strokeRect(5, 5, 502, 150);
    g.fillStyle = "#1d1a12"; g.font = "700 64px Oswald, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, 256, 84);
  }),
  facade: (cols: number, rows: number, lit: number[], seed: number) => {
    const w = cols * 64, h = rows * 96;
    const base = ctex(w, h, (g) => {
      noise(g, w, h, "#4a5058", ["#3e434a", "#575d65"], cols * rows * 6, 6, 30, seed, 0.25);
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { g.fillStyle = "#0b111b"; g.fillRect(c * 64 + 14, r * 96 + 22, 36, 52); g.fillStyle = "#2a2f36"; g.fillRect(c * 64 + 10, r * 96 + 74, 44, 6); }
    });
    const em = ctex(w, h, (g) => {
      g.fillStyle = "#000"; g.fillRect(0, 0, w, h);
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const k = r * cols + c;
        g.fillStyle = lit.includes(k) ? "#ff9a45" : (k * 7 + seed) % 5 === 0 ? "#1b2a44" : "#000";
        g.fillRect(c * 64 + 14, r * 96 + 22, 36, 52);
        if (lit.includes(k)) { g.fillStyle = "#3a2210"; g.fillRect(c * 64 + 14, r * 96 + 22, 36, 8); }
      }
    });
    return { base, em };
  },
  blanket: () => ctex(256, 256, (g) => { noise(g, 256, 256, "#34405a", ["#2b3650", "#3f4b66"], 200, 8, 30, 21, 0.3); g.fillStyle = "#c9cdd4"; g.fillRect(0, 0, 256, 50); }),
};
function noise2(g: CanvasRenderingContext2D) { const R = rng(77); g.globalAlpha = 0.35; for (let i = 0; i < 30; i++) { g.fillStyle = "#0d0f13"; g.beginPath(); g.ellipse(R() * 512, R() * 512, 20 + R() * 60, 8 + R() * 20, R() * 3, 0, 7); g.fill(); } g.globalAlpha = 1; }

// ---------------- dynamic props (canvas updated per frame by the shot) ----------------
export class Dyn {
  canvas: HTMLCanvasElement; g: CanvasRenderingContext2D; tex: THREE.CanvasTexture; key = "";
  constructor(w: number, h: number) {
    this.canvas = document.createElement("canvas"); this.canvas.width = w; this.canvas.height = h;
    this.g = this.canvas.getContext("2d")!;
    this.tex = new THREE.CanvasTexture(this.canvas); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 8;
  }
  /** redraw only when the key changes */
  draw(key: string, fn: (g: CanvasRenderingContext2D, w: number, h: number) => void) {
    if (key === this.key) return;
    this.key = key; fn(this.g, this.canvas.width, this.canvas.height); this.tex.needsUpdate = true;
  }
}

export type World = {
  scene: THREE.Scene; sets: Record<SetId, THREE.Group>;
  /** named props the story poses per frame */
  p: Record<string, THREE.Object3D>;
  dyn: { report: Dyn; logbook: Dyn; phone: Dyn; calendar: Dyn; monitor: Dyn };
  fog: Record<SetId, { color: string; density: number; bg: string }>;
  /** switchable lights (ep.2: morning yard, office at night with only the desk lamp) */
  lx: { yardAmb: THREE.HemisphereLight; yardMoon: THREE.DirectionalLight; sodium: THREE.PointLight[]; sodiumGlow: THREE.Mesh[]; search: THREE.SpotLight;
    officeAmb: THREE.HemisphereLight; tube: THREE.PointLight; tubeGlow: THREE.Mesh[] };
};

// ---------------- the sets ----------------
export function buildWorld(): World {
  const scene = new THREE.Scene();
  const sets = {} as Record<SetId, THREE.Group>;
  const p: Record<string, THREE.Object3D> = {};
  const lx = { sodium: [], sodiumGlow: [], tubeGlow: [] } as unknown as World["lx"];
  const dyn = { report: new Dyn(1024, 1448), logbook: new Dyn(2048, 1448), phone: new Dyn(720, 1480), calendar: new Dyn(512, 640), monitor: new Dyn(512, 320) };
  for (const id of Object.keys(OFFSET) as SetId[]) { const g = new THREE.Group(); g.position.x = OFFSET[id]; g.visible = false; scene.add(g); sets[id] = g; }

  // ======== YARD (night) ========
  {
    const Y = sets.yard;
    const amb = new THREE.HemisphereLight("#4a64a0", "#151a24", 1.8); Y.add(amb); lx.yardAmb = amb;
    const moon = new THREE.DirectionalLight("#8fa8d8", 2.4); lx.yardMoon = moon; moon.position.set(-30, 40, 30); moon.target.position.set(0, 0, 0);
    moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048); Object.assign(moon.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40, near: 1, far: 120 }); moon.shadow.bias = -0.0008;
    Y.add(moon, moon.target);
    plane(Y, 220, 220, [0, 0, 0], toon("#3a3f47", { map: TEX.asphalt() }), { rx: -Math.PI / 2 });
    // painted yellow line in front of the gate + parking marks
    plane(Y, 9, 0.18, [0, 0.01, -17.6], glow("#c9a23a", 0.55), { rx: -Math.PI / 2 });
    // fence (concrete panels) with gate gap x -4..4
    const conc = toon("#8a8f96", { map: TEX.concrete() });
    for (let x = -46; x <= 46; x += 3.05) if (Math.abs(x) > 5) {
      box(Y, [3, 2.6, 0.18], [x, 0, -20], conc);
      cyl(Y, 0.02, 0.02, 3, [x, 2.75, -20], toon("#3b3f45"), 6, { rz: Math.PI / 2, cast: false });
    }
    for (const s of [-1, 1]) { box(Y, [0.5, 3.1, 0.5], [s * 4.6, 0, -20], conc); }
    const gateM = toon("#555b63", { map: TEX.bars() });
    p.gateL = box(Y, [4.2, 2.5, 0.12], [-2.1, 0.02, -20.1], gateM);
    p.gateR = box(Y, [4.2, 2.5, 0.12], [2.1, 0.02, -20.1], gateM);
    // guard booth with warm window + steel mug on the sill
    const boothM = toon("#9aa0a6", { map: TEX.concrete() });
    box(Y, [2.4, 2.6, 2.4], [6.6, 0, -15.5], boothM);
    box(Y, [2.8, 0.2, 2.8], [6.6, 2.6, -15.5], toon("#3e434a"));
    plane(Y, 1.2, 0.8, [6.6 - 1.21, 1.6, -15.5], glow("#ffb070", 1.4), { ry: -Math.PI / 2 });
    point(Y, "#ff9a50", 6, 7, [5.1, 1.7, -15.5]);
    p.mug = cyl(Y, 0.045, 0.04, 0.1, [5.3, 1.05, -15.2], toon("#9aa3ab"), 16);
    box(Y, [0.3, 0.05, 1.4], [5.2, 1.0, -15.5], toon("#6d737a"));
    // sodium lamps
    for (const [x, z] of [[-9, -14], [9.5, -11], [-9, 3], [10, 9], [0, 14]] as [number, number][]) {
      cyl(Y, 0.07, 0.1, 6.5, [x, 0, z], toon("#2e3238"), 8);
      box(Y, [0.9, 0.12, 0.3], [x - Math.sign(x || 1) * 0.4, 6.4, z], toon("#2e3238"));
      lx.sodiumGlow.push(box(Y, [0.5, 0.08, 0.26], [x - Math.sign(x || 1) * 0.75, 6.35, z], glow("#ffae55", 3.2), { cast: false }));
      lx.sodium.push(point(Y, "#ff9440", 55, 26, [x - Math.sign(x || 1) * 0.75, 6.1, z]));
    }
    // searchlight from the booth roof onto the gate
    const sl = new THREE.SpotLight("#dfe8ff", 60, 30, 0.35, 0.6, 1.4); sl.position.set(6.2, 3.2, -14.5); sl.target.position.set(0, 0, -19); Y.add(sl, sl.target); lx.search = sl;
    // flagpole with the Ukrainian flag (waves per frame: p.flag)
    cyl(Y, 0.05, 0.06, 9, [-3.2, 0, -12.5], toon("#8a9098"), 10);
    const fl = ctex(256, 170, (g) => { g.fillStyle = "#1f57b8"; g.fillRect(0, 0, 256, 85); g.fillStyle = "#f2c230"; g.fillRect(0, 85, 256, 85); });
    const flag = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.2, 12, 4), toon("#ffffff", { map: fl, side: THREE.DoubleSide }));
    flag.position.set(-3.2 + 0.95, 8.3, -12.5); Y.add(flag); p.flag = flag;
    // HQ: two storeys, one lit window (ep.1 ending) = row 0 (upper) col 6
    const hq = TEX.facade(12, 2, [6], 3);
    box(Y, [22, 7.2, 10], [0, 0, 26], [toon("#5b616a"), toon("#5b616a"), toon("#3a3f47"), toon("#3a3f47"), toon("#5b616a"), toon("#5b616a", { map: hq.base, emissive: "#ffffff", emissiveMap: hq.em, ei: 1.6 })] as unknown as THREE.Material);
    p.hqWindowLight = point(Y, "#ff9a45", 0, 5, [0.9, 5.3, 20.6]);
    box(Y, [3, 0.3, 1.6], [0, 0, 20.4], conc); // porch
    // barracks + smoking shelter
    const br = TEX.facade(10, 2, [3, 14], 9);
    box(Y, [26, 6.4, 9], [21, 0, 2], [toon("#565c64", { map: br.base, emissive: "#fff", emissiveMap: br.em, ei: 1.2 }), toon("#565c64", { map: br.base, emissive: "#fff", emissiveMap: br.em, ei: 1.2 }), toon("#33373d"), toon("#33373d"), toon("#565c64"), toon("#565c64")] as unknown as THREE.Material, { ry: Math.PI / 2 });
    box(Y, [3.2, 0.12, 2.2], [13.4, 2.4, 14], toon("#3a3f47"));
    for (const [dx, dz] of [[-1.5, -1], [1.5, -1], [-1.5, 1], [1.5, 1]]) cyl(Y, 0.04, 0.04, 2.4, [13.4 + dx, 0, 14 + dz], toon("#2e3238"), 6);
    box(Y, [2.2, 0.08, 0.4], [13.4, 0.45, 14.7], toon("#6a4a32"));
    cyl(Y, 0.22, 0.2, 0.6, [15, 0, 14.8], toon("#3f4a3a"), 12);
    point(Y, "#ffb070", 4, 6, [13.4, 2.2, 14]);
    // pines beyond the fence (silhouettes) + a car with headlights in the fog
    const pine = toon("#0f1a22");
    const R = rng(5);
    // (a clear road corridor beyond the gate: ep.2 watches the car leave down it)
    for (let i = 0; i < 40; i++) { const x = -60 + R() * 120, z = -28 - R() * 30, h = 7 + R() * 7, r = 1.6 + R(); if (Math.abs(x) < 4.5 + r) continue; const c = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), pine); c.position.set(x, h / 2, z); Y.add(c); }
    const car = new THREE.Group(); car.position.set(-7, 0, -30); car.rotation.y = 0.5; Y.add(car); p.car = car;
    box(car, [1.8, 0.8, 4.2], [0, 0.3, 0], toon("#2b2f36")); box(car, [1.6, 0.6, 2.2], [0, 1.1, -0.3], toon("#20242a"));
    for (const s of [-1, 1]) { box(car, [0.35, 0.18, 0.05], [s * 0.6, 0.65, 2.1], glow("#fff3d6", 6), { cast: false }); }
    const hl = new THREE.SpotLight("#fff1d0", 40, 40, 0.4, 0.5, 1.2); hl.position.set(0, 0.7, 2.2); hl.target.position.set(0, 0, 12); car.add(hl, hl.target);
    // tail lights (ep.2: the car leaves) + the driver's window frame Taras leans out of
    const tail = new THREE.Group(); car.add(tail); p.carTail = tail;
    for (const s of [-1, 1]) box(tail, [0.42, 0.18, 0.05], [s * 0.6, 0.68, -2.12], glow("#ff3a2a", 8), { cast: false });
    point(tail, "#ff2a1a", 3, 5, [0, 0.7, -2.6]);
    tail.visible = false;
    // moon disc
    const m = new THREE.Mesh(new THREE.CircleGeometry(4, 32), glow("#cfdcff", 1.6)); m.position.set(-40, 45, 90); m.lookAt(0, 0, 0); Y.add(m);
  }

  // ======== OFFICE (kantseliariia) ========
  {
    const O = sets.office;
    lx.officeAmb = new THREE.HemisphereLight("#c8d6c8", "#2a2e2a", 0.55); O.add(lx.officeAmb);
    const tube = point(O, "#e6f2e6", 6, 12, [0, 2.8, 0.5], true); lx.tube = tube;
    tube.shadow.camera.far = 12;
    lx.tubeGlow.push(box(O, [1.2, 0.05, 0.25], [0, 2.92, 0.5], glow("#f0fff0", 2.6), { cast: false }));
    lx.tubeGlow.push(box(O, [1.2, 0.05, 0.25], [0, 2.92, -1.8], glow("#f0fff0", 2.0), { cast: false }));
    plane(O, 8, 7, [0, 0, 0], toon("#59625c", { map: TEX.lino() }), { rx: -Math.PI / 2 });
    plane(O, 8, 7, [0, 3, 0], toon("#b8b8ac"), { rx: Math.PI / 2 });
    const wall = toon("#c9c9bd", { map: TEX.officeWall() });
    plane(O, 8, 3, [0, 1.5, -3], wall); plane(O, 7, 3, [-3.5, 1.5, 0], wall, { ry: Math.PI / 2 }); plane(O, 7, 3, [3.5, 1.5, 0], wall, { ry: -Math.PI / 2 }); plane(O, 8, 3, [0, 1.5, 3.5], wall, { ry: Math.PI });
    // window with blinds (night)
    plane(O, 1.6, 1.4, [3.49, 1.7, -0.8], toon("#0e1a2c", { map: TEX.blinds(), emissive: "#1d2d48", ei: 0.6 }), { ry: -Math.PI / 2 });
    // filing cabinets
    const cab = toon("#6c737a", { map: TEX.cabinet() });
    for (let i = 0; i < 4; i++) box(O, [0.85, 1.9, 0.6], [-2.6 + i * 0.9, 0, -2.65], [toon("#5d646b"), toon("#5d646b"), toon("#5d646b"), toon("#5d646b"), cab, toon("#5d646b")] as unknown as THREE.Material);
    p.cabinet = O.children[O.children.length - 1];
    // desk (faces +z: the clerk sits at z=-0.9, the visitor stands at z=+0.9)
    const wood = toon("#6a5440");
    box(O, [1.8, 0.05, 0.9], [0, 0.74, 0], wood);
    box(O, [0.05, 0.74, 0.85], [-0.86, 0, 0], wood); box(O, [0.05, 0.74, 0.85], [0.86, 0, 0], wood); box(O, [1.7, 0.6, 0.03], [0, 0.12, 0.4], wood);
    // monitor + keyboard
    box(O, [0.6, 0.38, 0.04], [0.45, 0.95, -0.25], toon("#1a1d22"), { ry: 0.3 });
    const scr = plane(O, 0.55, 0.33, [0.455, 1.14, -0.228], new THREE.MeshBasicMaterial({ map: dyn.monitor.tex }), { ry: 0.3 }); scr.castShadow = false;
    box(O, [0.05, 0.18, 0.05], [0.45, 0.77, -0.27], toon("#1a1d22"));
    box(O, [0.45, 0.02, 0.15], [0.35, 0.77, 0.05], toon("#2a2e34"), { ry: 0.25 });
    // desk lamp (warm)
    cyl(O, 0.09, 0.1, 0.03, [-0.65, 0.77, -0.25], toon("#2b3a2b"));
    cyl(O, 0.012, 0.012, 0.42, [-0.65, 0.8, -0.25], toon("#2b3a2b"), 6, { rz: 0.35 });
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.16, 18, 1, true), toon("#2b3a2b", { side: THREE.DoubleSide })); shade.position.set(-0.55, 1.2, -0.2); shade.rotation.z = -0.5; O.add(shade);
    p.lampBulb = cyl(O, 0.04, 0.04, 0.02, [-0.53, 1.12, -0.2], glow("#ffcf8a", 4), 10);
    p.lampLight = point(O, "#ffb060", 2.2, 4, [-0.5, 1.05, -0.15]);
    // paper stack, logbook, stamp, pen
    const paperM = toon("#e8e3d6");
    for (let i = 0; i < 9; i++) box(O, [0.3, 0.012, 0.42], [-0.25 + (i % 3) * 0.004, 0.765 + i * 0.012, -0.22], paperM, { ry: (i * 0.37) % 0.2 - 0.1 });
    p.stackTop = box(O, [0.3, 0.004, 0.42], [-0.25, 0.765 + 9 * 0.012, -0.22], new THREE.MeshToonMaterial({ map: dyn.report.tex, gradientMap: RAMP }), { ry: 0.05 });
    const lbook = new THREE.Group(); lbook.position.set(0.05, 0.768, 0.12); O.add(lbook); p.logbook = lbook;
    box(lbook, [0.62, 0.02, 0.44], [0, 0, 0], toon("#30402f"));
    const pages = plane(lbook, 0.6, 0.42, [0, 0.024, 0], new THREE.MeshToonMaterial({ map: dyn.logbook.tex, gradientMap: RAMP }), { rx: -Math.PI / 2 }); pages.castShadow = false;
    const stamp = new THREE.Group(); stamp.position.set(-0.5, 0.77, 0.32); O.add(stamp); p.stamp = stamp;
    box(stamp, [0.07, 0.03, 0.07], [0, 0, 0], toon("#7a1f1f")); cyl(stamp, 0.018, 0.022, 0.09, [0, 0.03, 0], toon("#2a1a12"), 12); cyl(stamp, 0.03, 0.03, 0.03, [0, 0.12, 0], toon("#2a1a12"), 12);
    p.pen = cyl(O, 0.005, 0.005, 0.14, [0.3, 0.775, 0.3], toon("#1f3a8a"), 8, { rz: Math.PI / 2, ry: 0.4 });
    // the clerk's finger for the hook close-up (tip at the group origin, pointing +z)
    const finger = new THREE.Group(); finger.visible = false; O.add(finger); p.finger = finger;
    const skinM = toon("#efcfb5");
    const fm = new THREE.Mesh(new THREE.CapsuleGeometry(0.009, 0.07, 4, 10), skinM); fm.rotation.x = Math.PI / 2 - 0.3; fm.position.set(0, 0.014, -0.04); finger.add(fm);
    const palm = new THREE.Mesh(new THREE.SphereGeometry(0.045, 14, 10), skinM); palm.scale.set(1, 0.45, 1.3); palm.position.set(0.012, 0.04, -0.13); finger.add(palm);
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.2, 14), toon("#3b3e44")); sleeve.rotation.x = Math.PI / 2 - 0.25; sleeve.position.set(0.015, 0.07, -0.26); finger.add(sleeve);
    // chair + door + calendar
    box(O, [0.5, 0.06, 0.5], [0, 0.45, -0.95], toon("#25292f")); box(O, [0.5, 0.6, 0.06], [0, 0.5, -1.2], toon("#25292f"));
    plane(O, 1.0, 2.1, [-3.49, 1.05, 1.6], toon("#5a4636", { map: TEX.door() }), { ry: Math.PI / 2 });
    // ep.2: a real lever handle on the door (pivot at the rose; rotation.x turns it down) + corridor light under the door
    const handle = new THREE.Group(); handle.position.set(-3.45, 1.08, 1.27); O.add(handle); p.doorHandle = handle;
    const brass = toon("#b7a98a");
    cyl(handle, 0.028, 0.028, 0.03, [0, -0.0, 0], brass, 16, { rz: Math.PI / 2, cast: false });
    box(handle, [0.025, 0.022, 0.13], [0.035, -0.011, 0.055], brass, { cast: false });
    p.officeDoorStrip = plane(O, 0.95, 0.02, [-3.48, 0.012, 1.6], glow("#ffd9a0", 4), { ry: Math.PI / 2 });
    p.officeDoorStrip.visible = false;
    p.officeDoorLight = point(O, "#ffc890", 0, 2.2, [-3.3, 0.08, 1.6]);
    // ep.3: the door stands open — a bright corridor rectangle in the frame + a wedge of light on the floor
    p.doorway = plane(O, 0.98, 2.08, [-3.47, 1.05, 1.6], glow("#ffd9a8", 2.2), { ry: Math.PI / 2 }); p.doorway.visible = false;
    const wedge = new THREE.Shape(); wedge.moveTo(0, -0.5); wedge.lineTo(0, 0.5); wedge.lineTo(3.4, 1.3); wedge.lineTo(3.4, -1.1); wedge.lineTo(0, -0.5);
    p.doorWedge = new THREE.Mesh(new THREE.ShapeGeometry(wedge), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffcf96").multiplyScalar(0.55), transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending }));
    p.doorWedge.rotation.x = -Math.PI / 2; p.doorWedge.position.set(-3.46, 0.006, 1.6); O.add(p.doorWedge); p.doorWedge.visible = false;
    p.doorBeam = point(O, "#ffc890", 0, 7, [-3.9, 1.6, 1.6]);
    const folder = new THREE.Group(); folder.position.set(0.12, 0.775, -0.05); O.add(folder); p.folder = folder; folder.visible = false;
    box(folder, [0.34, 0.03, 0.25], [0, 0, 0], toon("#b9905a"), { ry: 0.12 });
    box(folder, [0.3, 0.004, 0.22], [0, 0.031, 0], toon("#e8e3d6"), { ry: 0.14 });
    p.calendar = plane(O, 0.42, 0.52, [2.2, 1.7, -2.98], new THREE.MeshToonMaterial({ map: dyn.calendar.tex, gradientMap: RAMP }));
  }

  // ======== MED ROOM ========
  {
    const M = sets.med;
    M.add(new THREE.HemisphereLight("#e9f3ff", "#5c6670", 0.9));
    point(M, "#eaf4ff", 12, 12, [0, 2.8, 0], true);
    box(M, [1.0, 0.05, 0.22], [0, 2.92, 0], glow("#f4faff", 3), { cast: false });
    plane(M, 7, 7, [0, 0, 0], toon("#7d8a8c", { map: TEX.lino() }), { rx: -Math.PI / 2 });
    const wall = toon("#dfe7ec", { map: TEX.medWall() });
    plane(M, 7, 3, [0, 1.5, -2.5], wall); plane(M, 7, 3, [-3, 1.5, 0], wall, { ry: Math.PI / 2 }); plane(M, 7, 3, [3, 1.5, 0], wall, { ry: -Math.PI / 2 });
    plane(M, 7, 7, [0, 3, 0], toon("#e2e8ec"), { rx: Math.PI / 2 });
    // medicine cabinet (glass) + cot + red cross
    box(M, [1.2, 1.8, 0.4], [-1.8, 0, -2.25], toon("#e8eef2"));
    plane(M, 1.0, 1.4, [-1.8, 1.0, -2.04], toon("#9fc3d8", { emissive: "#36556a", ei: 0.5 }));
    for (let i = 0; i < 3; i++) box(M, [1.0, 0.02, 0.3], [-1.8, 0.55 + i * 0.4, -2.2], toon("#c8d0d6"));
    box(M, [0.8, 0.5, 1.9], [1.8, 0, -1.2], toon("#8ea2b0")); box(M, [0.8, 0.12, 1.9], [1.8, 0.5, -1.2], toon("#d7e1e8"));
    const cross = ctex(128, 128, (g) => { g.fillStyle = "#fff"; g.fillRect(0, 0, 128, 128); g.fillStyle = "#b33a3a"; g.fillRect(48, 16, 32, 96); g.fillRect(16, 48, 96, 32); });
    plane(M, 0.4, 0.4, [0.3, 2.1, -2.48], toon("#fff", { map: cross }));
    // ep.3: MRI scanner (hidden unless the hospital shot): ring housing + bore + sliding table
    const mri = new THREE.Group(); mri.position.set(0.6, 0, -0.6); M.add(mri); p.mri = mri; mri.visible = false;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.42, 20, 48), toon("#eef2f5")); ring.position.set(0, 1.05, 0); ring.scale.set(1, 1, 1.6); mri.add(ring);
    const housing = box(mri, [2.3, 2.2, 1.1], [0, 0, -0.05], toon("#e6ebef")); housing.scale.set(1, 1, 1);
    const bore = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.3, 40, 1, true), toon("#c9d3db", { side: THREE.BackSide })); bore.rotation.x = Math.PI / 2; bore.position.set(0, 1.0, 0); mri.add(bore);
    const boreGlow = new THREE.Mesh(new THREE.RingGeometry(0.4, 0.44, 40), glow("#bfe2ff", 2.2)); boreGlow.position.set(0, 1.0, 0.66); mri.add(boreGlow);
    // the housing must not cover the bore: cut it by drawing a dark disc on its face instead of CSG
    const face = new THREE.Mesh(new THREE.CircleGeometry(0.42, 40), toon("#2a3640")); face.position.set(0, 1.0, 0.505); mri.add(face);
    box(mri, [0.7, 0.62, 2.4], [0, 0, 1.6], toon("#d5dde3"));
    const table = new THREE.Group(); mri.add(table); p.mriTable = table;
    box(table, [0.56, 0.06, 2.0], [0, 0.62, 1.5], toon("#9fb0bd"));
    box(table, [0.42, 0.05, 0.3], [0, 0.68, 2.3], toon("#f4f6f8"));
    box(M, [0.5, 0.36, 0.05], [-1.6, 1.05, 0.6], toon("#1a1d22"), { ry: 0.6 });
    p.mriScreen = plane(M, 0.46, 0.3, [-1.585, 1.23, 0.622], glow("#4f86b8", 1.4), { ry: 0.6 }); p.mriScreen.visible = false;
    box(M, [0.9, 0.75, 0.6], [-1.75, 0, 0.75], toon("#c8d0d6"), { ry: 0.6 });
    p.penlight = new THREE.Mesh(new THREE.SphereGeometry(0.012, 10, 8), glow("#fffbe8", 12)); M.add(p.penlight);
  }

  // ======== CORRIDOR ========
  {
    const C = sets.corridor;
    C.add(new THREE.HemisphereLight("#9fb0c4", "#20242a", 0.35));
    plane(C, 2.6, 30, [0, 0, -10], toon("#59625c", { map: TEX.lino() }), { rx: -Math.PI / 2 });
    plane(C, 2.6, 30, [0, 3, -10], toon("#9a9a90"), { rx: Math.PI / 2 });
    const wall = toon("#c9c9bd", { map: TEX.officeWall() });
    plane(C, 30, 3, [-1.3, 1.5, -10], wall, { ry: Math.PI / 2 }); plane(C, 30, 3, [1.3, 1.5, -10], wall, { ry: -Math.PI / 2 });
    plane(C, 2.6, 3, [0, 1.5, -25], toon("#3a424c"));
    for (let z = 2; z > -24; z -= 4.5) {
      box(C, [0.9, 0.05, 0.25], [0, 2.94, z], glow("#eef6ee", z === -7 ? 0.3 : 2.4), { cast: false });
      point(C, "#dfeadf", z === -7 ? 0.5 : 5, 6, [0, 2.7, z]);
    }
    const doorM = toon("#5a4636", { map: TEX.door() });
    for (const [s, z] of [[-1, -2], [1, -5], [-1, -9], [1, -13], [-1, -17]] as [number, number][]) plane(C, 1.0, 2.1, [s * 1.29, 1.05, z], doorM, { ry: -s * Math.PI / 2 });
    // commander's door: plate + warm light strip under it (z = -13, right wall)
    p.cmdPlate = plane(C, 0.6, 0.19, [1.28, 1.75, -13], toon("#c9b16a", { map: TEX.plate("КОМАНДИР РОТИ"), emissive: "#3a3218", ei: 0.4 }), { ry: -Math.PI / 2 });
    p.cmdStrip = plane(C, 0.95, 0.025, [1.285, 0.015, -13], glow("#ffb060", 5), { ry: -Math.PI / 2 });
    point(C, "#ff9a50", 1.2, 1.6, [1.1, 0.05, -13]);
  }

  // ======== BARRACKS ROOM ========
  {
    const B = sets.barracks;
    B.add(new THREE.HemisphereLight("#2e4570", "#06080c", 0.5));
    const moon = new THREE.DirectionalLight("#9fb6ea", 1.4); moon.position.set(6, 5, 2); moon.target.position.set(0, 0, 0);
    moon.castShadow = true; moon.shadow.mapSize.set(1024, 1024); Object.assign(moon.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 0.5, far: 20 });
    B.add(moon, moon.target);
    plane(B, 10, 10, [0, 0, 0], toon("#4a514c", { map: TEX.lino() }), { rx: -Math.PI / 2 });
    const wall = toon("#8d9096", { map: TEX.officeWall() });
    plane(B, 10, 3, [0, 1.5, -2.5], wall); plane(B, 10, 3, [3.5, 1.5, 0], wall, { ry: -Math.PI / 2 });
    plane(B, 1.2, 1.3, [3.49, 1.7, 0.4], glow("#3a5a8a", 0.9), { ry: -Math.PI / 2 });
    const metal = toon("#3f464e"), blanket = toon("#34405a", { map: TEX.blanket() });
    for (const x of [-2.2, 0, 2.2]) {
      for (const y of [0.45, 1.45]) { box(B, [0.9, 0.04, 1.95], [x, y, -1.3], metal); box(B, [0.85, 0.12, 1.9], [x, y + 0.04, -1.3], blanket); }
      for (const [dx, dz] of [[-0.45, -2.25], [0.45, -2.25], [-0.45, -0.35], [0.45, -0.35]]) cyl(B, 0.02, 0.02, 1.9, [x + dx, 0, dz], metal, 6);
    }
    p.bunkPillow = box(B, [0.5, 0.1, 0.3], [0, 0.62, -2.05], toon("#c9cdd4"));
  }

  // ======== INSERT stage (phone close-ups) ========
  {
    const I = sets.insert;
    I.add(new THREE.HemisphereLight("#3b5078", "#05070a", 0.7));
    const key = new THREE.DirectionalLight("#c9d6ff", 0.5); key.position.set(-1, 2, 2); I.add(key);
    point(I, "#ffc98a", 1.6, 3, [0.3, 0.35, 0.15]);
    plane(I, 40, 40, [0, 0, -6], toon("#0b1622"));
    // bokeh lamps far behind (out of focus)
    const R = rng(13);
    for (let i = 0; i < 14; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.08 + R() * 0.1, 10, 8), glow(i % 4 ? "#ff9a45" : "#9fb6ea", 3)); s.position.set(-3 + R() * 6, -2 + R() * 5, -4.5); I.add(s); }
    const phone = new THREE.Group(); I.add(phone); p.phone = phone;
    box(phone, [0.074, 0.155, 0.009], [0, -0.0775, 0], toon("#15181d"));
    const scr = plane(phone, 0.068, 0.148, [0, 0, 0.0047], new THREE.MeshBasicMaterial({ map: dyn.phone.tex, toneMapped: false })); scr.castShadow = false;
    // crack in the top-left corner (series anchor)
    const crack = ctex(256, 256, (g) => { g.clearRect(0, 0, 256, 256); g.strokeStyle = "rgba(235,240,245,0.85)"; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 30); g.lineTo(60, 55); g.lineTo(90, 20); g.moveTo(60, 55); g.lineTo(70, 120); g.moveTo(60, 55); g.lineTo(25, 100); g.stroke(); });
    const cm = new THREE.MeshBasicMaterial({ map: crack, transparent: true, depthWrite: false });
    const cp = plane(phone, 0.03, 0.03, [-0.019, 0.059, 0.0049], cm); cp.castShadow = false;
    // a paper sheet for handwriting close-ups
    const sheet = plane(I, 0.21, 0.297, [0, 0, -0.3], new THREE.MeshToonMaterial({ map: dyn.report.tex, gradientMap: RAMP })); p.sheet = sheet;
    p.inkPen = cyl(I, 0.004, 0.004, 0.14, [0, 0, -0.29], toon("#1f3a8a"), 8);
    // ep.2: Lysenko's pencil for the roll-call close-up; tip at the group origin
    const hand = new THREE.Group(); I.add(hand); p.wrist = hand; hand.visible = false;
    const UP = new THREE.Vector3(0, 1, 0);
    const d = new THREE.Vector3(0.42, 0.62, 0.38).normalize();
    const along = (m: THREE.Mesh, axis: THREE.Vector3, at: THREE.Vector3) => { m.quaternion.setFromUnitVectors(UP, axis); m.position.copy(at); hand.add(m); return m; };
    const pg = new THREE.CylinderGeometry(0.0035, 0.0012, 0.13, 8); pg.translate(0, 0.065, 0);
    along(new THREE.Mesh(pg, toon("#c9a23a")), d, new THREE.Vector3());
    // ep.3: rubber stamp for the registration close-up (rubber face at the origin, handle along +z toward camera)
    const st3 = new THREE.Group(); I.add(st3); p.stamp3 = st3; st3.visible = false;
    const st3i = new THREE.Group(); st3i.rotation.x = Math.PI / 2; st3.add(st3i);
    cyl(st3i, 0.026, 0.026, 0.006, [0, 0, 0], toon("#24306a"), 28, { cast: false });
    cyl(st3i, 0.03, 0.03, 0.012, [0, 0.006, 0], toon("#7a1f1f"), 28, { cast: false });
    cyl(st3i, 0.008, 0.012, 0.05, [0, 0.018, 0], toon("#2a1a12"), 14, { cast: false });
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.018, 16, 12), toon("#2a1a12")); knob.position.set(0, 0.075, 0); st3i.add(knob);
    // ep.2: Maryna's desk lamp + desk edge (hidden unless her shots)
    const md = new THREE.Group(); I.add(md); p.marynaDesk = md; md.visible = false;
    box(md, [1.6, 0.05, 0.7], [0, 0, 0], toon("#3a2c22"));
    const shade2 = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.17, 18, 1, true), toon("#1d2a3a", { side: THREE.DoubleSide })); shade2.position.set(-0.42, 0.5, -0.05); shade2.rotation.z = 0.5; md.add(shade2);
    cyl(md, 0.012, 0.012, 0.46, [-0.55, 0.05, -0.1], toon("#1d2a3a"), 6, { rz: -0.3 });
    cyl(md, 0.045, 0.045, 0.02, [-0.45, 0.43, -0.05], glow("#ffcf8a", 4), 10);
    point(md, "#ffb060", 2.5, 3, [-0.35, 0.38, 0.05]);
    for (let i = 0; i < 4; i++) box(md, [0.24, 0.008, 0.32], [0.3 + i * 0.004, 0.05 + i * 0.008, 0.05], toon("#e8e3d6"), { ry: 0.1 * i });
  }

  const fog: World["fog"] = {
    yard: { color: "#13233A", density: 0.022, bg: "#13233A" },
    office: { color: "#1a201c", density: 0.0, bg: "#111" },
    med: { color: "#dfe7ec", density: 0.0, bg: "#dfe7ec" },
    corridor: { color: "#151a20", density: 0.04, bg: "#151a20" },
    barracks: { color: "#0b1622", density: 0.02, bg: "#0b1622" },
    insert: { color: "#05070a", density: 0.0, bg: "#05070a" },
  };
  return { scene, sets, p, dyn, fog, lx };
}
