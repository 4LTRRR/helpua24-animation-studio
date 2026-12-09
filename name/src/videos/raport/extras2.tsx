// Ep.2 2D inserts: prison-bar shadows over the hook, art. 407 numbers, the lawyer's checklist, phone-camera flash,
// the 21:00 stamp. Sizes at 1080x1920.
import React from "react";
import { AbsoluteFill } from "remotion";
import { PAL } from "./palette";

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const seg = (f: number, a: number, b: number) => clamp01((f - a) / (b - a));
const easeOutBack = (x: number) => { const c = 1.9; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2; };
const BIG: React.CSSProperties = { fontFamily: "Oswald", fontWeight: 700, color: PAL.text, WebkitTextStroke: "14px #05070A", paintOrder: "stroke fill" };

/** shot 2: the shadow of the gate turns into bars that close over him */
const Bars: React.FC<{ f: number }> = ({ f }) => {
  if (f < 64 || f >= 138) return null;
  const k = seg(f, 64, 106), close = 1 - (1 - k) ** 2;
  // a warm searchlight pool on the asphalt, cut by the shadows of bars that slide together over him
  return (
    <AbsoluteFill style={{ opacity: Math.min(1, 0.25 + k) }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 60% 38% at 50% 40%, rgba(255,214,160,0.34), rgba(255,214,160,0.0) 70%)", mixBlendMode: "screen" }} />
      <AbsoluteFill style={{ transform: "perspective(1400px) rotateX(40deg) scale(1.5)", transformOrigin: "50% 40%" }}>
        {Array.from({ length: 9 }, (_, i) => (
          <div key={i} style={{ position: "absolute", top: -300, bottom: -300, left: 540 - 31 + (i - 4) * (120 + 90 * (1 - close)), width: 62, background: "linear-gradient(90deg, rgba(1,2,4,0.2), rgba(1,2,4,0.9) 28%, rgba(1,2,4,0.9) 72%, rgba(1,2,4,0.2))" }} />
        ))}
        <div style={{ position: "absolute", left: -200, right: -200, top: 760 + 200 * (1 - close), height: 46, background: "rgba(1,2,4,0.85)" }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** shot 4: article + sentence */
const Article: React.FC<{ f: number }> = ({ f }) => {
  if (f < 150 || f >= 300) return null;
  const a = easeOutBack(seg(f, 152, 160)), n5 = seg(f, 236, 242), n10 = seg(f, 270, 276);
  return (
    <div style={{ position: "absolute", top: 200, width: "100%", textAlign: "center" }}>
      <div style={{ display: "inline-block", transform: `scale(${0.6 + 0.4 * a})`, opacity: clamp01(a * 2), background: PAL.accent, color: PAL.night, fontFamily: "Oswald", fontWeight: 700, fontSize: 64, letterSpacing: 4, padding: "6px 30px" }}>СТ. 407 КК УКРАЇНИ</div>
      <div style={{ marginTop: 34, display: "flex", justifyContent: "center", alignItems: "baseline", gap: 40 }}>
        <span style={{ ...BIG, fontSize: 280, lineHeight: 1, opacity: n5, transform: `translateY(${-240 * (1 - n5) ** 2}px)`, display: "inline-block" }}>5</span>
        <span style={{ ...BIG, fontSize: 150, opacity: n5 }}>–</span>
        <span style={{ ...BIG, fontSize: 280, lineHeight: 1, color: PAL.accent, opacity: n10, transform: `translateY(${-240 * (1 - n10) ** 2}px) scale(${1 + 0.25 * (1 - seg(f, 276, 290))})`, display: "inline-block" }}>10</span>
      </div>
      <div style={{ fontFamily: "HudMono", fontSize: 50, letterSpacing: 18, color: PAL.accent, opacity: n10 }}>РОКІВ</div>
    </div>
  );
};

/** shots 15–16: the lawyer's checklist builds under her words */
const ITEMS: [number, string][] = [
  [1214, "Рапорт — письмово (або в «Армії+»)"],
  [1290, "Дата й вхідний номер"],
  [1326, "Копія — собі"],
  [1372, "Відповідь — письмова"],
  [1430, "Відмова → вищому командиру"],
];
const Checklist: React.FC<{ f: number }> = ({ f }) => {
  if (f < 1208 || f >= 1500) return null;
  const out = seg(f, 1490, 1500), inn = seg(f, 1208, 1216);
  return (
    <div style={{ position: "absolute", top: 190, left: 60, right: 60, opacity: inn * (1 - out), background: "rgba(5,7,10,0.78)", border: `2px solid rgba(201,120,58,0.55)`, borderRadius: 22, padding: "26px 34px" }}>
      <div style={{ fontFamily: "HudMono", fontSize: 28, letterSpacing: 6, color: PAL.orange, marginBottom: 10 }}>ЩО РОБИТИ · ЧЕК-ЛИСТ</div>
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

/** shot 16b: phone camera flash on "фото" */
const Flash: React.FC<{ f: number }> = ({ f }) => {
  if (f < 1598 || f >= 1608) return null;
  return <AbsoluteFill style={{ background: "#fff", opacity: [1, 0.9, 0.7, 0.5, 0.35, 0.22, 0.12, 0.06, 0.03, 0.01][f - 1598] }} />;
};

/** shot 17: 21:00 */
const Clock: React.FC<{ f: number }> = ({ f }) => {
  if (f < 1622 || f >= 1668) return null;
  const k = easeOutBack(seg(f, 1622, 1630)), o = 1 - seg(f, 1658, 1668);
  return <div style={{ position: "absolute", top: 230, width: "100%", textAlign: "center", ...BIG, fontSize: 250, opacity: o * clamp01(k * 2), transform: `scale(${0.7 + 0.3 * k})` }}>21:00</div>;
};

export const Extras2: React.FC<{ f: number }> = ({ f }) => (
  <>
    <Bars f={f} />
    <Article f={f} />
    <Checklist f={f} />
    <Clock f={f} />
    <Flash f={f} />
  </>
);
