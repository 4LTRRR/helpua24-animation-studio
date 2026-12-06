// Віртуальна камера з паралаксом, удари-трясіння, спалахи, тонування.
import React, { createContext, useContext } from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";

export type Cam = { cx: number; cy: number; z: number; r: number };
export type CamKey = Partial<Cam> & { f: number; ease?: "io" | "out" | "in" | "lin" | "snap" };

const ez = (t: number, e?: CamKey["ease"]) => {
  if (e === "lin") return t;
  if (e === "in") return t * t * t;
  if (e === "out") return 1 - Math.pow(1 - t, 3);
  if (e === "snap") return 1 - Math.pow(1 - t, 5);
  return t * t * t * (t * (t * 6 - 15) + 10); // smootherstep
};

export const camAt = (f: number, keys: CamKey[]): Cam => {
  const out: Cam = { cx: 540, cy: 960, z: 1, r: 0 };
  (Object.keys(out) as (keyof Cam)[]).forEach((k) => {
    let prev: CamKey | null = null;
    let next: CamKey | null = null;
    for (const key of keys) {
      if (key[k] === undefined) continue;
      if (key.f <= f) prev = key;
      else if (!next) next = key;
    }
    if (prev && next) {
      const t = Math.min(1, Math.max(0, (f - prev.f) / (next.f - prev.f)));
      out[k] = (prev[k] as number) + ((next[k] as number) - (prev[k] as number)) * ez(t, next.ease);
    } else if (prev) out[k] = prev[k] as number;
    else if (next) out[k] = next[k] as number;
  });
  return out;
};

const CamCtx = createContext<{ cam: Cam; sx: number; sy: number }>({ cam: { cx: 540, cy: 960, z: 1, r: 0 }, sx: 0, sy: 0 });

/** Сцена: SVG 1080×1920 зі світовими координатами й камерою. Кожен тримання камери повзе (push-in). */
export const Stage: React.FC<{
  cam: CamKey[];
  dur: number;
  kicks?: number[];
  creep?: number; // повільний наїзд на весь кадр, % за секунду
  flash?: number[];
  grade?: string; // колір тонування (multiply)
  bg?: string;
  html?: React.ReactNode; // HTML-шар (документи, екрани) — рухається разом із камерою
  blur?: number; // розмиття світу (коли попереду вставка)
  over?: React.ReactNode; // екранний шар поверх (не рухається з камерою, але трясеться)
  children?: React.ReactNode;
}> = ({ cam, dur, kicks = [], creep = 0.4, flash = [], grade, bg = "#0b0d10", html, blur = 0, over, children }) => {
  const f = useCurrentFrame();
  const c0 = camAt(f, cam);
  const c = { ...c0, z: c0.z * (1 + (creep / 100) * (f / 30)) };
  let sx = 0;
  let sy = 0;
  let rk = 0;
  for (const k of kicks) {
    const t = f - k;
    if (t >= 0 && t < 9) {
      const a = (1 - t / 9) * (1 - t / 9);
      sx += Math.sin(t * 2.9) * 26 * a;
      sy += Math.cos(t * 3.3) * 20 * a;
      rk += Math.sin(t * 2.1) * 1.6 * a;
    }
  }
  const fl = flash.reduce((m, k) => Math.max(m, interpolate(f - k, [0, 1, 8], [0, 0.85, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })), 0);
  const fadeIn = interpolate(f, [0, 3], [0.6, 0], { extrapolateRight: "clamp" });
  const fadeOut = interpolate(f, [dur - 2, dur], [0, 0.3], { extrapolateLeft: "clamp" });
  return (
    <AbsoluteFill style={{ background: bg, overflow: "hidden" }}>
      <CamCtx.Provider value={{ cam: { ...c, r: c.r + rk }, sx, sy }}>
        <svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{ position: "absolute", inset: 0, filter: blur ? `blur(${blur}px) brightness(0.7)` : undefined }}>
          {children}
        </svg>
        {html && (
          <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: "0 0", transform: `translate(${540 + sx}px, ${960 + sy}px) rotate(${c.r + rk}deg) scale(${c.z}) translate(${-c.cx}px, ${-c.cy}px)` }}>
            {html}
          </div>
        )}
      </CamCtx.Provider>
      {grade && <AbsoluteFill style={{ background: grade, mixBlendMode: "multiply", pointerEvents: "none" }} />}
      {over && <AbsoluteFill style={{ transform: `translate(${sx * 0.6}px, ${sy * 0.6}px)` }}>{over}</AbsoluteFill>}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 42%, transparent 50%, rgba(0,0,0,0.55) 100%)", pointerEvents: "none" }} />
      <AbsoluteFill style={{ background: "#000", opacity: fadeIn + fadeOut, pointerEvents: "none" }} />
      <AbsoluteFill style={{ background: "#fff", opacity: fl, pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};

/** Шар із глибиною: d=1 — основний план, <1 — далі (повільніше), >1 — передній план. */
export const Layer: React.FC<{ d?: number; children: React.ReactNode }> = ({ d = 1, children }) => {
  const { cam, sx, sy } = useContext(CamCtx);
  const z = 1 + (cam.z - 1) * d;
  const cx = 540 + (cam.cx - 540) * d;
  const cy = 960 + (cam.cy - 960) * d;
  return (
    <g transform={`translate(${540 + sx * d} ${960 + sy * d}) rotate(${cam.r}) scale(${z}) translate(${-cx} ${-cy})`}>
      {children}
    </g>
  );
};

