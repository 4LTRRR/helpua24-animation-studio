// Flat 2D cast in the 3D world: each actor is a camera-facing card whose canvas is redrawn (toon.ts) only when its
// pose key changes. Cards live on the NOINK layer (they carry their own plum ink). A soft contact blob grounds them.
import * as THREE from "three";
import { Pen, bodyFront, bodySide, Expr } from "./toon";
import { CAST, SEED, CastKey } from "./palette";
import { NOINK } from "./ink";
import type { V3 } from "./sets";

export const SU = 0.00216; // metres per design unit (1000 units = 2.16 m; an adult is ~1.7 m)

export type ActorSpec = {
  who: CastKey; at: V3; expr?: Expr; mode?: "stand" | "stroll" | "sit" | "fall" | "march";
  left?: "temple" | "hang"; right?: "phone" | "ear" | "paper" | "hang"; facing?: -1 | 0 | 1; side?: boolean;
  phase?: number; tilt?: number; headTilt?: number; tremble?: number; blink?: number;
  /** lying flat on its back (top-down shots) */
  flat?: boolean; roll?: number; scale?: number;
  /** multiply colour (the scene light on the card) */
  tint?: [number, number, number]; res?: number; look?: number; shadow?: boolean;
};

const blobTex = (() => {
  let t: THREE.CanvasTexture | null = null;
  return () => {
    if (t) return t;
    const c = document.createElement("canvas"); c.width = c.height = 128;
    const g = c.getContext("2d")!, gr = g.createRadialGradient(64, 64, 4, 64, 64, 62);
    gr.addColorStop(0, "rgba(0,0,0,0.75)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    t = new THREE.CanvasTexture(c); return t;
  };
})();

export class Card {
  canvas = document.createElement("canvas");
  tex: THREE.CanvasTexture;
  mesh: THREE.Mesh;
  blob: THREE.Mesh;
  key = "";
  res = 0;
  constructor(parent: THREE.Object3D) {
    this.tex = new THREE.CanvasTexture(this.canvas);
    this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 8;
    const geo = new THREE.PlaneGeometry(600 * SU, 1000 * SU);
    geo.translate(0, 500 * SU - 25 * SU, 0); // soles (y = 975) at the origin
    this.mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: this.tex, alphaTest: 0.5, side: THREE.DoubleSide }));
    this.mesh.layers.set(NOINK);
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.4), new THREE.MeshBasicMaterial({ map: blobTex(), transparent: true, depthWrite: false }));
    this.blob.rotation.x = -Math.PI / 2; this.blob.layers.set(NOINK);
    parent.add(this.mesh, this.blob);
  }
  hide() { this.mesh.visible = false; this.blob.visible = false; }
  pose(a: ActorSpec, cam: THREE.Camera, origin: THREE.Vector3) {
    const res = a.res ?? 2;
    if (res !== this.res) { this.canvas.width = 600 * res; this.canvas.height = 1000 * res; this.res = res; this.key = ""; this.tex.dispose(); }
    const key = JSON.stringify([a.who, a.expr, a.mode, a.left, a.right, a.facing, a.side, a.phase?.toFixed(3), a.tilt, a.headTilt, a.tremble?.toFixed(2), a.blink, a.look]);
    if (key !== this.key) {
      const g = this.canvas.getContext("2d")!;
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.canvas.width, this.canvas.height);
      g.setTransform(res, 0, 0, res, 0, 0);
      const pen = new Pen(g), o = CAST[a.who], seed = SEED[a.who];
      if (a.side) {
        if (a.facing === -1) { g.translate(600, 0); g.scale(-1, 1); }
        bodySide(pen, o, { mode: a.mode === "stroll" ? "march" : "stand", phase: a.phase ?? 0, expr: a.expr ?? "neutral", blink: a.blink ?? 0, stride: 0.75, stomp: 0.6, seed });
      } else bodyFront(pen, o, { mode: a.mode ?? "stand", phase: a.phase ?? 0, expr: a.expr ?? "neutral", left: a.left, right: a.right, facing: a.facing ?? 0, tilt: a.tilt ?? 0, headTilt: a.headTilt ?? 0, tremble: a.tremble ?? 0, blink: a.blink ?? 0, look: a.look ?? 0, seed });
      this.key = key; this.tex.needsUpdate = true;
    }
    const m = this.mesh, s = a.scale ?? 1;
    m.visible = true;
    m.position.set(a.at[0], a.at[1], a.at[2]);
    m.scale.setScalar(s);
    (m.material as THREE.MeshBasicMaterial).color.setRGB(...(a.tint ?? [1, 1, 1]));
    if (a.flat) { m.rotation.set(-Math.PI / 2, 0, a.roll ?? 0); }
    else {
      const cp = new THREE.Vector3(); cam.getWorldPosition(cp); cp.sub(origin);
      m.rotation.set(0, Math.atan2(cp.x - a.at[0], cp.z - a.at[2]), a.roll ?? 0);
    }
    this.blob.visible = !a.flat && a.shadow !== false;
    this.blob.position.set(a.at[0], a.at[1] + 0.012, a.at[2]); this.blob.scale.setScalar(s);
  }
}

/** deterministic blinks every 0.5-2.3 s, 4 frames long (style bible) */
export const blinkAt = (f0: number, seed: number) => {
  const f = Math.floor(f0);
  let t = 0, k = 0;
  while (t <= f) {
    const gap = 15 + Math.floor(((Math.sin(seed * 91.7 + k * 12.9) + 1) / 2) * 54);
    if (f >= t + gap && f < t + gap + 4) return [0.5, 1, 1, 0.5][f - t - gap];
    t += gap + 4; k++;
  }
  return 0;
};
