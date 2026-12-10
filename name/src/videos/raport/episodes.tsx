// The three episodes as data for the shared renderer.
import type { Episode } from "./episode";
import { SHOTS, KICKS, BLACK, LINES, HUD_TIME, TOTAL, resetProps, setFlagFrame, seg } from "./ep1";
import { SHOTS2, KICKS2, BLACK2, LINES2, HUD_TIME2, OUT_TOTAL2, WARP2, resetProps2, setFrame2 } from "./ep2";
import { Counter, Sms } from "./Overlay";
import { Extras2 } from "./extras2";
import { SHOTS3, KICKS3, BLACK3, LINES3, HUD_TIME3, OUT_TOTAL3, WARP3, resetProps3, setFrame3, hudNo3 } from "./ep3";
import { Extras3 } from "./extras3";

export const EP1: Episode = {
  n: 1, total: TOTAL, shots: SHOTS, kicks: KICKS, black: BLACK, lines: LINES, hud: HUD_TIME, resetProps, setFrame: setFlagFrame,
  title: { a: 78, b: 96, sub: "СЕРІЯ 1 · РАПОРТУ НЕМАЄ" }, end: { at: 1890, next: "СЕРІЯ 2" },
  hudDate: (id, f, date) => (id === "4" && f < 126 ? `${String(Math.round(21 - 7 * seg(f, 96, 124))).padStart(2, "0")}.11` : date),
  tunnel: (f) => (f >= 330 && f < 505 ? 0.25 + 0.6 * seg(f, 330, 440) : 0),
  Extras: ({ f }) => (<><Counter f={f} /><Sms f={f} /></>),
};

export const EP2: Episode = {
  n: 2, total: OUT_TOTAL2, warp: WARP2, shots: SHOTS2, kicks: KICKS2, black: BLACK2, lines: LINES2, hud: HUD_TIME2, resetProps: resetProps2, setFrame: setFrame2,
  title: { a: 120, b: 138, sub: "СЕРІЯ 2 · КРОК" }, end: { at: 1955, next: "СЕРІЯ 3" },
  tunnel: (f) => (f >= 728 && f < 852 ? 0.2 + 0.65 * seg(f, 728, 836) : 0),
  Extras: Extras2,
};

export const EP3: Episode = {
  n: 3, total: OUT_TOTAL3, warp: WARP3, shots: SHOTS3, kicks: KICKS3, black: BLACK3, lines: LINES3, hud: HUD_TIME3, resetProps: resetProps3, setFrame: setFrame3,
  title: { a: 98, b: 116, sub: "СЕРІЯ 3 · ПІДПИС" }, end: { at: 1990, next: "ДАЛІ БУДЕ", brand: true },
  tunnel: (f) => (f >= 210 && f < 240 ? 0.55 : f >= 1840 && f < 1950 ? 0.15 + 0.45 * seg(f, 1840, 1945) : 0),
  hudNo: hudNo3,
  Extras: Extras3,
};
