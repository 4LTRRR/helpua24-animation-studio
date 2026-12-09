// One episode = a timeline the shared renderer (Raport.tsx) and overlay (Overlay.tsx) play back.
import type React from "react";
import type { Shot, Line, Ctx } from "./ep1";
import type { World } from "./sets";

export type Episode = {
  n: number;
  total: number;
  shots: Shot[];
  /** 7-frame flip shakes on impacts */
  kicks: number[];
  /** hard cuts to black (overlay) */
  black: [number, number][];
  lines: Line[];
  /** story date + clock seconds per shot id */
  hud: Record<string, [string, number]>;
  resetProps: (w: World) => void;
  setFrame?: (f: number) => void;
  /** white flash + title stamp, frames [a, b) */
  title: { a: number; b: number; sub: string };
  /** end card from `at` (black, next episode label + disclaimer) */
  end: { at: number; next: string };
  /** optional HUD date rewrite (ep.1 rolls the date back 7 days) */
  hudDate?: (shotId: string, f: number, date: string) => string;
  /** tunnel vignette strength 0..1 */
  tunnel?: (f: number) => number;
  /** episode-specific 2D inserts drawn between HUD and captions */
  Extras?: React.FC<{ f: number }>;
};

export const shotAtOf = (shots: Shot[]) => (f: number) => shots.find((s) => f >= s.a && f < s.b) ?? shots[shots.length - 1];
export const ctxOfShot = (s: Shot, f: number): Ctx => ({ f, t: f - s.a, u: (f - s.a) / Math.max(1, s.b - s.a - 1) });
