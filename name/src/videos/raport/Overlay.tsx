// 2D layer above the 3D picture: HUD "case file" bar, big kinetic captions, title stamp, flash, counters, tunnel
// vignette, SMS card, cuts to black, end card. All sizes are specified at 1080x1920 (the composition size).
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { PAL } from "./palette";
import type { Line } from "./ep1";
import type { Episode } from "./episode";
import { shotAtOf, toTimeline } from "./episode";

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const seg = (f: number, a: number, b: number) => clamp01((f - a) / (b - a));
const easeOutBack = (x: number) => { const c = 1.9; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2; };

// ---------------- captions ----------------
type Word = { w: string; t: number; accent: boolean };
const wordsOf = (l: Line): Word[] => {
  const raw = l.text.split(/\s+/).filter((x) => x !== "—");
  const weights = raw.map((w) => w.replace(/[^\p{L}\d]/gu, "").length + 2 + (/[.,!?]$/.test(w) ? 3 : 0));
  const tot = weights.reduce((a, b) => a + b, 0);
  let acc = 0;
  return raw.map((w, i) => {
    const t = l.w?.[i] ?? l.a + ((l.b - l.a) * acc) / tot; acc += weights[i];
    const clean = w.replace(/[^\p{L}\d'’-]/gu, "");
    return { w, t, accent: !!l.accent && clean.toLowerCase() === l.accent.toLowerCase() };
  });
};
const chunksOf = (ws: Word[]) => {
  const out: Word[][] = []; let cur: Word[] = [];
  ws.forEach((w) => { cur.push(w); if (cur.length === 3 || /[.,!?]$/.test(w.w)) { out.push(cur); cur = []; } });
  if (cur.length) out.push(cur);
  return out;
};
type Chunked = { l: Line; chunks: Word[][] }[];
const chunkCache = new WeakMap<Line[], Chunked>();
const chunked = (lines: Line[]) => { let c = chunkCache.get(lines); if (!c) { c = lines.map((l) => ({ l, chunks: chunksOf(wordsOf(l)) })); chunkCache.set(lines, c); } return c; };

const Captions: React.FC<{ f: number; ep: Episode }> = ({ f, ep }) => {
  // the latest line that has started wins (a finished line lingers 10 frames, but never over the next one)
  const line = chunked(ep.lines).filter((c) => f >= c.l.a - 2 && f < c.l.b + 10).pop();
  if (!line) return null;
  let chunk = line.chunks[0];
  for (const c of line.chunks) if (f >= c[0].t - 2) chunk = c;
  return (
    <div style={{ position: "absolute", top: 1920 * 0.58, left: 60, right: 60, textAlign: "center", fontFamily: "Oswald", fontWeight: 700, fontSize: 92, lineHeight: 1.06, textTransform: "uppercase", letterSpacing: 1 }}>
      {chunk.map((w, i) => {
        const k = f - (w.t - 2);
        if (k < 0) return null;
        const s = 1 + 0.15 * (1 - clamp01(k / 5));
        return (
          <span key={i} style={{ display: "inline-block", margin: "0 14px", transform: `scale(${s})`, color: w.accent ? PAL.accent : PAL.text, WebkitTextStroke: "12px #05070A", paintOrder: "stroke fill", textShadow: "0 6px 24px rgba(0,0,0,0.6)" }}>
            {w.w.replace(/[,.]$/, "")}
          </span>
        );
      })}
    </div>
  );
};

// ---------------- HUD ----------------
const hms = (s: number) => [Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, Math.floor(s) % 60].map((x) => String(x).padStart(2, "0")).join(":");
const Hud: React.FC<{ f: number; ep: Episode }> = ({ f, ep }) => {
  const s = shotAtOf(ep.shots)(f);
  let [date, base] = ep.hud[s.id] ?? ["", 0];
  if (ep.hudDate) date = ep.hudDate(s.id, f, date);
  const sec = base + (f - s.a) / 30;
  const no = ep.hudNo?.(f) ?? null;
  return (
    <div style={{ position: "absolute", top: 70, left: 56, right: 56, fontFamily: "HudMono", fontSize: 27, color: PAL.grey2, letterSpacing: 2, display: "flex", justifyContent: "space-between", borderBottom: `2px solid rgba(91,101,112,0.35)`, paddingBottom: 12 }}>
      <span><span style={{ color: PAL.orange }}>РАПОРТ</span> · ВХ. № {no ? <span style={{ color: PAL.accent, textShadow: `0 0 ${18 * no.pulse}px rgba(232,137,58,${0.9 * no.pulse})`, display: "inline-block", transform: `scale(${1 + 0.25 * no.pulse})`, transformOrigin: "0 60%" }}>{no.text.padEnd(4, "_")}</span> : "______"} · СЕРІЯ {ep.n}</span>
      <span>{date} · {hms(sec)}</span>
    </div>
  );
};

// ---------------- title stamp ----------------
const Title: React.FC<{ f: number; ep: Episode }> = ({ f, ep }) => {
  const a = ep.title.a;
  if (f < a || f >= ep.title.b) return null;
  if (f < a + 4) return <AbsoluteFill style={{ background: "#fff", opacity: [1, 0.85, 0.6, 0.35][f - a] }} />;
  const k = seg(f, a + 4, a + 8), s = 1.7 - 0.7 * k;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, #13233A 0%, #05070A 75%)", alignItems: "center", justifyContent: "center" }}>
      <div style={{ transform: `rotate(-5deg) scale(${s})`, opacity: k, border: `10px solid ${PAL.accent}`, padding: "18px 48px", color: PAL.accent, fontFamily: "Oswald", fontWeight: 700, fontSize: 190, letterSpacing: 16, filter: "url(#rough)" }}>РАПОРТ</div>
      <div style={{ marginTop: 60, color: PAL.grey2, fontFamily: "HudMono", fontSize: 34, letterSpacing: 8, opacity: seg(f, a + 8, a + 12) }}>{ep.title.sub}</div>
    </AbsoluteFill>
  );
};

// ---------------- counters (1 день / 3 дні / 7 днів) ----------------
const COUNT: [number, number, string, string][] = [[945, 980, "1", "ДЕНЬ"], [980, 1015, "3", "ДНІ"], [1015, 1050, "7", "ДНІВ"]];
export const Counter: React.FC<{ f: number }> = ({ f }) => {
  const c = COUNT.find(([a, b]) => f >= a && f < b);
  if (!c) return null;
  const k = easeOutBack(seg(f, c[0], c[0] + 6));
  return (
    <div style={{ position: "absolute", top: 190, width: "100%", textAlign: "center", transform: `scale(${0.6 + 0.4 * k})`, opacity: clamp01(k * 2) }}>
      <div style={{ fontFamily: "Oswald", fontWeight: 700, fontSize: 330, lineHeight: 1, color: PAL.text, WebkitTextStroke: "14px #05070A", paintOrder: "stroke fill" }}>{c[2]}</div>
      <div style={{ fontFamily: "HudMono", fontSize: 54, letterSpacing: 18, color: PAL.accent }}>{c[3]}</div>
    </div>
  );
};

// ---------------- SMS card ----------------
export const Sms: React.FC<{ f: number }> = ({ f }) => {
  if (f < 1782 || f >= 1830) return null;
  const k = easeOutBack(seg(f, 1782, 1790));
  return (
    <div style={{ position: "absolute", top: 300 - 80 * (1 - k), left: 70, right: 70, opacity: clamp01(k * 1.5), background: "rgba(237,239,242,0.97)", borderRadius: 40, padding: "34px 44px", boxShadow: "0 30px 80px rgba(0,0,0,0.6)", transform: `scale(${0.9 + 0.1 * k})` }}>
      <div style={{ fontFamily: "HudMono", fontSize: 28, color: PAL.grey2, letterSpacing: 2 }}>ПОВІДОМЛЕННЯ · ЗАРАЗ</div>
      <div style={{ fontFamily: "Oswald", fontWeight: 700, fontSize: 52, color: PAL.night, marginTop: 8 }}>НЕВІДОМИЙ НОМЕР</div>
      <div style={{ fontFamily: "Oswald", fontWeight: 700, fontSize: 70, color: PAL.night, marginTop: 6, lineHeight: 1.1 }}>НЕ ЙДИ. ТВІЙ РАПОРТ <span style={{ color: PAL.alarm }}>У МЕНЕ.</span></div>
    </div>
  );
};

// ---------------- end card ----------------
const End: React.FC<{ f: number; ep: Episode }> = ({ f, ep }) => {
  const at = ep.end.at;
  if (f < at) return null;
  const k = seg(f, at + 4, at + 16);
  return (
    <AbsoluteFill style={{ background: PAL.night, alignItems: "center", justifyContent: "center" }}>
      <div style={{ fontFamily: "Oswald", fontWeight: 700, fontSize: 170, color: PAL.text, letterSpacing: 10, opacity: k, transform: `translateY(${30 * (1 - k)}px)` }}>{ep.end.next}</div>
      <div style={{ width: 420 * k, height: 8, background: PAL.accent, marginTop: 10 }} />
      {ep.end.brand ? (
        <div style={{ marginTop: 90, textAlign: "center", opacity: seg(f, at + 22, at + 34), transform: `scale(${0.9 + 0.1 * seg(f, at + 22, at + 34)})` }}>
          <div style={{ fontFamily: "Oswald", fontWeight: 700, fontSize: 120, color: PAL.text, letterSpacing: 4 }}>Help<span style={{ color: PAL.accent }}>UA</span>24</div>
          <div style={{ fontFamily: "HudMono", fontSize: 34, color: PAL.grey2, letterSpacing: 4, marginTop: 8 }}>ЮРИДИЧНА ДОПОМОГА ВІЙСЬКОВИМ</div>
        </div>
      ) : null}
      <div style={{ position: "absolute", bottom: 200, left: 120, right: 120, textAlign: "center", fontFamily: "HudMono", fontSize: 26, lineHeight: 1.5, color: PAL.grey2, opacity: seg(f, at + 10, at + 20) }}>
        Сюжет вигаданий. Збіги випадкові.<br />Відео не є юридичною консультацією.
      </div>
    </AbsoluteFill>
  );
};

export const Overlay: React.FC<{ ep: Episode }> = ({ ep }) => {
  const out = useCurrentFrame();
  const f = Math.round(toTimeline(ep, out));
  const tunnel = ep.tunnel?.(f) ?? 0;
  const black = ep.black.some(([a, b]) => f >= a && f < b);
  const kick = ep.kicks.some((k) => f >= k && f < k + 3) ? 0.04 : 0;
  const inTitle = f >= ep.title.a && f < ep.title.b, ended = f >= ep.end.at;
  const Extras = ep.Extras;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width="0" height="0"><filter id="rough"><feTurbulence baseFrequency="0.9" numOctaves="2" seed="3" /><feDisplacementMap in="SourceGraphic" scale="6" /></filter></svg>
      {tunnel > 0 && <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 42%, rgba(0,0,0,0) ${Math.round(46 - 26 * tunnel)}%, rgba(2,3,5,${0.95 * tunnel}) ${Math.round(80 - 20 * tunnel)}%)` }} />}
      {kick > 0 && <AbsoluteFill style={{ background: "#fff", opacity: kick }} />}
      {black && <AbsoluteFill style={{ background: "#000" }} />}
      {!black && !ended && !inTitle && <Hud f={f} ep={ep} />}
      {Extras ? <Extras f={f} /> : null}
      {!black && !ended && <Captions f={out} ep={ep} />}
      <Title f={f} ep={ep} />
      <End f={f} ep={ep} />
    </AbsoluteFill>
  );
};
