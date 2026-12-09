// Ep.3 2D inserts: the crack through the signature, art. 366 card, the lawyer's three rules, the complaint ->
// check -> "?" infographic. Sizes at 1080x1920.
import React from "react";
import { AbsoluteFill } from "remotion";
import { PAL } from "./palette";

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const seg = (f: number, a: number, b: number) => clamp01((f - a) / (b - a));
const easeOutBack = (x: number) => { const c = 1.9; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2; };

/** shot 1: a glass-like crack spreads from the signature; it shatters wide on "частині" (frame 80) */
const CRACKS: [number, number][][] = [
  [[540, 900], [610, 850], [660, 870], [760, 790], [840, 800], [980, 690], [1100, 640]],
  [[540, 900], [480, 960], [420, 950], [330, 1040], [250, 1050], [120, 1160], [-20, 1200]],
  [[610, 850], [600, 760], [640, 690], [620, 560], [680, 420], [660, 250]],
  [[480, 960], [500, 1060], [460, 1150], [500, 1290], [470, 1450], [520, 1650]],
  [[760, 790], [800, 900], [900, 960], [960, 1100]],
  [[330, 1040], [300, 930], [200, 880], [90, 760]],
  [[640, 690], [740, 640], [800, 560]],
  [[420, 950], [380, 1100], [300, 1200]],
];
const Crack: React.FC<{ f: number }> = ({ f }) => {
  if (f < 40 || f >= 98) return null;
  const grow = 0.35 * seg(f, 40, 78) + 0.65 * seg(f, 80, 86);
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        {CRACKS.map((pts, i) => {
          const start = i < 2 ? 0 : i < 4 ? 0.15 : 0.45;
          const k = clamp01((grow - start) / (1 - start));
          if (k <= 0) return null;
          const n = Math.max(2, Math.ceil(pts.length * k));
          const d = pts.slice(0, n).map(([x, y], j) => `${j ? "L" : "M"}${x} ${y}`).join(" ");
          return (
            <g key={i}>
              <path d={d} stroke="rgba(5,7,10,0.85)" strokeWidth={9} fill="none" strokeLinejoin="round" />
              <path d={d} stroke="rgba(235,242,250,0.95)" strokeWidth={3} fill="none" strokeLinejoin="round" />
            </g>
          );
        })}
      </svg>
      {f >= 80 && f < 84 && <AbsoluteFill style={{ background: "#fff", opacity: [0.5, 0.3, 0.15, 0.05][f - 80] }} />}
    </AbsoluteFill>
  );
};

/** shot 7b: art. 366 */
const Article: React.FC<{ f: number }> = ({ f }) => {
  if (f < 556 || f >= 632) return null;
  const a = easeOutBack(seg(f, 556, 564)), b = seg(f, 568, 576), o = 1 - seg(f, 622, 632);
  return (
    <div style={{ position: "absolute", top: 210, width: "100%", textAlign: "center", opacity: o }}>
      <div style={{ display: "inline-block", transform: `scale(${0.6 + 0.4 * a})`, opacity: clamp01(a * 2), background: PAL.accent, color: PAL.night, fontFamily: "Oswald", fontWeight: 700, fontSize: 64, letterSpacing: 4, padding: "6px 30px" }}>СТ. 366 КК УКРАЇНИ</div>
      <div style={{ marginTop: 26, fontFamily: "Oswald", fontWeight: 700, fontSize: 96, lineHeight: 1.05, color: PAL.text, WebkitTextStroke: "12px #05070A", paintOrder: "stroke fill", opacity: b, transform: `translateY(${30 * (1 - b)}px)` }}>СЛУЖБОВЕ<br />ПІДРОБЛЕННЯ</div>
    </div>
  );
};

/** shot 7d: three rules */
const ITEMS: [number, string][] = [[640, "Тільки факти"], [662, "Копії документів"], [688, "Скарга — вищому командиру"], [726, "Без погроз"]];
const Rules: React.FC<{ f: number }> = ({ f }) => {
  if (f < 634 || f >= 752) return null;
  const out = seg(f, 742, 752), inn = seg(f, 634, 642);
  return (
    <div style={{ position: "absolute", top: 190, left: 60, right: 60, opacity: inn * (1 - out), background: "rgba(5,7,10,0.78)", border: `2px solid rgba(201,120,58,0.55)`, borderRadius: 22, padding: "26px 34px" }}>
      <div style={{ fontFamily: "HudMono", fontSize: 28, letterSpacing: 6, color: PAL.orange, marginBottom: 10 }}>СКАРГА · ЯК ПОДАТИ</div>
      {ITEMS.map(([t, s], i) => {
        const k = seg(f, t, t + 6);
        if (k <= 0) return <div key={i} style={{ height: 66 }} />;
        return (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 22, height: 66, opacity: k, transform: `translateX(${-40 * (1 - k)}px)` }}>
            <div style={{ width: 44, height: 44, borderRadius: 8, background: PAL.accent, color: PAL.night, fontFamily: "Oswald", fontWeight: 700, fontSize: 36, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${easeOutBack(k)})` }}>✓</div>
            <div style={{ fontFamily: "Oswald", fontWeight: 700, fontSize: 44, color: PAL.text, letterSpacing: 0.5 }}>{s}</div>
          </div>
        );
      })}
    </div>
  );
};

/** shot 17: complaint folder lands on the "check" stack; the result stays a question mark */
const Folder: React.FC<{ label: string; col: string; style?: React.CSSProperties }> = ({ label, col, style }) => (
  <div style={{ position: "absolute", width: 470, height: 300, ...style }}>
    <div style={{ position: "absolute", left: 0, top: 0, width: 180, height: 46, background: col, borderRadius: "14px 14px 0 0" }} />
    <div style={{ position: "absolute", left: 0, top: 36, right: 0, bottom: 0, background: col, borderRadius: "0 14px 14px 14px", boxShadow: "0 24px 60px rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ fontFamily: "Oswald", fontWeight: 700, fontSize: 64, letterSpacing: 6, color: PAL.night }}>{label}</div>
    </div>
  </div>
);
const Verdict: React.FC<{ f: number }> = ({ f }) => {
  if (f < 1590 || f >= 1720) return null;
  const inn = seg(f, 1590, 1600), drop = 1 - (1 - seg(f, 1606, 1624)) ** 3, land = f >= 1624 ? Math.max(0, 1 - (f - 1624) / 8) : 0;
  const res = easeOutBack(seg(f, 1668, 1680)), q = 0.7 + 0.3 * Math.sin((f - 1680) / 5);
  return (
    <AbsoluteFill style={{ opacity: inn * (1 - seg(f, 1712, 1720)) }}>
      {/* the stack */}
      {[0, 1, 2, 3].map((i) => <Folder key={i} label="" col={["#5b6570", "#4b545e", "#5b6570", "#4b545e"][i]} style={{ left: 305 + (i % 2) * 8, top: 420 - i * 22 }} />)}
      <div style={{ position: "absolute", top: 740, width: "100%", textAlign: "center", fontFamily: "HudMono", fontSize: 40, letterSpacing: 10, color: PAL.grey2 }}>ПЕРЕВІРКА</div>
      {/* the complaint drops on top */}
      <Folder label="СКАРГА" col={PAL.accent} style={{ left: 305, top: L(-420, 332, drop) + 6 * land, transform: `rotate(${L(-14, -2, drop)}deg)` }} />
      {/* result: ? */}
      <div style={{ position: "absolute", top: 800, width: "100%", textAlign: "center", opacity: clamp01(res * 2), transform: `scale(${0.6 + 0.4 * res})` }}>
        <span style={{ fontFamily: "HudMono", fontSize: 48, letterSpacing: 8, color: PAL.text }}>РЕЗУЛЬТАТ: </span>
        <span style={{ fontFamily: "Oswald", fontWeight: 700, fontSize: 170, color: PAL.accent, textShadow: `0 0 ${40 * q}px rgba(232,137,58,${0.7 * q})`, verticalAlign: "middle" }}>?</span>
      </div>
    </AbsoluteFill>
  );
};
const L = (a: number, b: number, u: number) => a + (b - a) * u;

export const Extras3: React.FC<{ f: number }> = ({ f }) => (
  <>
    <Crack f={f} />
    <Article f={f} />
    <Rules f={f} />
    <Verdict f={f} />
  </>
);
