// «РАПОРТ» серія 1 — renderer. One three.js world (sets.ts) posed per frame from the timeline (ep1.ts); flat cast
// cards (cards.ts); post chain from the cartoon-3d-short template: ink -> lens blur pre + main -> bloom -> NEUTRAL
// tone map -> grade -> light grain (dark theme), MSAA 4. Overlay.tsx draws HUD / captions / inserts on top.
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, getInputProps, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { BlendFunction, BloomEffect, EffectComposer, EffectPass, RenderPass, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { buildWorld, OFFSET, World, SetId } from "./sets";
import { Card } from "./cards";
import { InkPass, noInkFallback } from "./ink";
import { LensBlur, GrainEffect } from "./lensblur";
import { GradeEffect, GradeParams } from "./grade";
import type { Grade } from "./ep1";
import type { Episode } from "./episode";
import { shotAtOf, ctxOfShot, toTimeline } from "./episode";
import { EP1, EP2, EP3 } from "./episodes";
import { Overlay } from "./Overlay";
import { loadFonts } from "./props2d";

export const RAPORT_EP1_FRAMES = EP1.total;
export const RAPORT_EP2_FRAMES = EP2.total;
export const RAPORT_EP3_FRAMES = EP3.total;

const GRADES: Record<Grade, GradeParams> = {
  // night: crushed blacks, cool navy shadows, warm sodium highlights kept
  night: { ky: [0, 0.07, 0.22, 0.52, 0.8, 0.93, 1], sat: [0.9, 1.0, 1.05], tintS: [0.035, -0.01], tintM: [0.012, 0], tintH: [-0.012, 0.01], vig: [0.32, 0.38] },
  // office: fluorescent, slightly green-grey, desaturated
  office: { ky: [0, 0.08, 0.25, 0.55, 0.82, 0.94, 1], sat: [0.85, 0.88, 0.95], tintS: [0.02, -0.012], tintM: [-0.004, -0.008], tintH: [0, 0], vig: [0.28, 0.4] },
  med: { ky: [0, 0.09, 0.27, 0.58, 0.85, 0.95, 1], sat: [0.85, 0.9, 0.95], tintS: [0.02, -0.006], tintM: [0.01, -0.004], tintH: [0.004, 0], vig: [0.2, 0.45] },
  // overcast November morning on the parade ground: flat, cold, washed out
  day: { ky: [0, 0.1, 0.27, 0.55, 0.8, 0.92, 1], sat: [0.7, 0.75, 0.8], tintS: [0.03, -0.008], tintM: [0.008, -0.004], tintH: [-0.004, 0.006], vig: [0.26, 0.42] },
  // office at night, only the desk lamp: deep shadows, warm pool
  dark: { ky: [0, 0.05, 0.18, 0.46, 0.76, 0.92, 1], sat: [0.9, 1.0, 1.05], tintS: [0.03, -0.012], tintM: [0.006, 0.004], tintH: [-0.01, 0.012], vig: [0.38, 0.32] },
};

const makeBloom = () => {
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.7, luminanceThreshold: 0.9, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.65 });
  const mip = b.mipmapBlurPass, setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920);
  return b;
};

type Post = { ink: boolean; lens: boolean; bloom: boolean; grade: boolean; grain: boolean; composer: boolean };
const toggles = (): Post => ({ ink: true, lens: true, bloom: true, grade: true, grain: true, composer: true, ...((getInputProps() as { post?: Partial<Post> }).post ?? {}) });

const fwd = new THREE.Vector3(), fpt = new THREE.Vector3(), origin = new THREE.Vector3();

const Inner: React.FC<{ w: World; ep: Episode; onReady: () => void }> = ({ w, ep, onReady }) => {
  const f = toTimeline(ep, useCurrentFrame());
  const { camera, scene } = useThree();
  const cam = camera as THREE.PerspectiveCamera;
  const on = useMemo(toggles, []);
  const cardsRoot = useMemo(() => { const g = new THREE.Group(); w.scene.add(g); return g; }, [w]);
  const cards = useMemo(() => Array.from({ length: 14 }, () => new Card(cardsRoot)), [cardsRoot]);
  const fx = useMemo(() => ({
    ink: new InkPass(scene, cam, { widthNear: 4.2, widthFar: 2.6, distNear: 2, distFar: 60 }),
    lens: new LensBlur({ maxCoC: 24, nearScale: 1.2 }),
    bloom: makeBloom(),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
    grade: new GradeEffect(GRADES.night, 1),
    grain: new GrainEffect({ amount: 0.018, cellPx: 1.6 }),
  }), [scene, cam]);
  useEffect(() => () => fx.ink.dispose(), [fx]);
  useEffect(() => { onReady(); }, [onReady]);
  const { gl, size } = useThree();
  const composer = useMemo(() => {
    const c = new EffectComposer(gl, { multisampling: 4, frameBufferType: THREE.HalfFloatType });
    c.addPass(new RenderPass(scene, cam));
    if (on.ink) c.addPass(fx.ink);
    if (on.lens) { c.addPass(new EffectPass(cam, fx.lens.pre)); c.addPass(new EffectPass(cam, fx.lens.main)); }
    const tail = [on.bloom ? fx.bloom : null, fx.tone, on.grade ? fx.grade : null, on.grain ? fx.grain : null].filter(Boolean) as ConstructorParameters<typeof EffectPass>[1][];
    c.addPass(new EffectPass(cam, ...tail));
    return c;
  }, [gl, scene, cam, fx, on]);
  useEffect(() => { composer.setSize(size.width, size.height); }, [composer, size]);
  useFrame(() => { if (on.composer) composer.render(); else gl.render(scene, cam); }, 1);

  // ---- pose the world for this frame ----
  const s = shotAtOf(ep.shots)(f), c = ctxOfShot(s, f);
  (Object.keys(w.sets) as SetId[]).forEach((id) => { w.sets[id].visible = id === s.set; });
  const off = OFFSET[s.set];
  origin.set(off, 0, 0); cardsRoot.position.set(off, 0, 0);
  const fog = s.fog ?? w.fog[s.set];
  scene.background = new THREE.Color(fog.bg);
  scene.fog = fog.density > 0 ? new THREE.FogExp2(fog.color, fog.density) : null;
  ep.setFrame?.(f);
  ep.resetProps(w);
  s.pose?.(w, c);
  // camera (+ 7-frame flip kicks on impacts)
  const k = s.cam(c);
  cam.position.set(k.pos[0] + off, k.pos[1], k.pos[2]);
  cam.up.set(0, 1, 0);
  cam.lookAt(k.look[0] + off, k.look[1], k.look[2]);
  let roll = ((k.roll ?? 0) * Math.PI) / 180, pitch = 0;
  for (const kf of ep.kicks) { const d = f - kf; if (d >= 0 && d < 7) { const a = (1 - d / 7) * (d % 2 ? -1 : 1); roll += 0.018 * a; pitch += 0.012 * a; } }
  cam.rotateZ(roll); cam.rotateX(pitch);
  cam.fov = k.fov; cam.near = 0.01; cam.far = 400; cam.updateProjectionMatrix();
  cam.updateMatrixWorld();
  // cast cards
  const actors = s.actors?.(c) ?? [];
  cards.forEach((card, i) => (actors[i] ? card.pose(actors[i], cam, origin) : card.hide()));
  noInkFallback(w.scene);
  // depth of field: thin-lens focus distance along the view axis
  const d = s.dof?.(c) ?? { cInf: 0 };
  cam.getWorldDirection(fwd);
  if (d.focus) fpt.set(d.focus[0] + off, d.focus[1], d.focus[2]); else fpt.set(k.look[0] + off, k.look[1], k.look[2]);
  fx.lens.focus = Math.max(0.03, fpt.sub(cam.position).dot(fwd));
  fx.lens.cInf = d.cInf;
  const tag = fx.grade as unknown as { _g?: string };
  if (tag._g !== s.grade) { fx.grade.set(GRADES[s.grade]); tag._g = s.grade; }
  fx.grain.seed = f;
  return (
    <>
      <primitive object={w.scene} dispose={null} />
    </>
  );
};

const makeRaport = (ep: Episode): React.FC => () => {
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("raport world"));
  useEffect(() => { loadFonts().then(() => setReady(true)); }, []);
  const w = useMemo(() => { if (!ready) return null; return buildWorld(); }, [ready]);
  // release only after the canvas has mounted (it then holds its own delayRender until the first frame is drawn)
  const onReady = useMemo(() => { let done = false; return () => { if (done) return; done = true; requestAnimationFrame(() => requestAnimationFrame(() => continueRender(handle))); }; }, [handle]);
  return (
    <AbsoluteFill style={{ background: "#05070A" }}>
      {w ? (
        <ThreeCanvas width={1080} height={1920} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance", preserveDrawingBuffer: true }} camera={{ fov: 40, near: 0.01, far: 400 }}>
          <Inner w={w} ep={ep} onReady={onReady} />
        </ThreeCanvas>
      ) : null}
      {ready ? <Overlay ep={ep} /> : null}
    </AbsoluteFill>
  );
};

export const RaportEp1 = makeRaport(EP1);
export const RaportEp2 = makeRaport(EP2);
export const RaportEp3 = makeRaport(EP3);
