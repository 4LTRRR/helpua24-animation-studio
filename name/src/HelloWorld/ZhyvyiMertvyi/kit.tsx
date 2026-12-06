// Спільний візуальний набір міні-серіалу «Живий за документами мертвий».
// Один стиль, одні персонажі, одні деталі-маркери в усіх трьох серіях:
// військовий — ортез на лівій руці + лікарняна бирка; адвокат — червона папка «СПРАВА»;
// Ірина — сірий кардиган і хвіст; Сергій — лише силует і шеврон із вовком.
import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Character } from "../Character";
import { Lawyer } from "../Lawyer";

export const C = {
  ink: "#070b10",
  panel: "#121c24",
  orange: "#ff8a2a",
  red: "#e0443a",
  blue: "#46b4d8",
  white: "#f4efe4",
  muted: "#9fb0b6",
  paper: "#ece5d6",
  paperInk: "#1c262d",
  folder: "#b3262d",
};

export const FONT = "'Arial Black', 'DejaVu Sans', 'Arial', 'Helvetica Neue', sans-serif";
export const clamp = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

/* ------------------------------------------------------------------ */
/* Фони                                                                */
/* ------------------------------------------------------------------ */

export type BgKind =
  | "cnap"
  | "office"
  | "officeNight"
  | "archive"
  | "hospital"
  | "stair"
  | "kitchen"
  | "dark";

const BG_LIGHT: Record<BgKind, [string, string]> = {
  cnap: ["#2f4a5a", "#0b151c"],
  office: ["#4a3d2f", "#120e0b"],
  officeNight: ["#24354a", "#06090f"],
  archive: ["#46402f", "#0d0c09"],
  hospital: ["#2f5258", "#081214"],
  stair: ["#3d3a33", "#0b0a08"],
  kitchen: ["#4d3a2a", "#100b08"],
  dark: ["#1a2530", "#04070a"],
};

export const Backdrop: React.FC<{ kind: BgKind }> = ({ kind }) => {
  const f = useCurrentFrame();
  const [light, deep] = BG_LIGHT[kind];
  const flicker =
    kind === "stair" ? 0.85 + 0.15 * Math.max(0, Math.sin(f * 0.9) * Math.sin(f * 0.37)) : 1;
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse at 50% 32%, ${light} 0%, ${deep} 62%, #020305 100%)`,
        overflow: "hidden",
        opacity: flicker,
      }}
    >
      {kind === "cnap" && (
        <>
          {/* табло електронної черги */}
          <div style={{ position: "absolute", left: 90, top: 400, width: 900, height: 130, background: "#0a1218", border: "6px solid #33505f", borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "space-around", fontFamily: FONT, color: "#6fe0ff", fontSize: 58, letterSpacing: 6 }}>
            <span>А-014</span>
            <span style={{ color: C.orange }}>→</span>
            <span>ВІКНО 3</span>
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 1020, height: 70, background: "linear-gradient(#5f7d88,#2b3d45)" }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 1090, bottom: 0, background: "linear-gradient(#22333b,#081015)" }} />
        </>
      )}
      {(kind === "office" || kind === "officeNight") && (
        <>
          {/* вікно */}
          <div style={{ position: "absolute", right: 90, top: 260, width: 330, height: 520, border: "14px solid #2a221b", background: kind === "office" ? "linear-gradient(#a9c4cf,#5d7a86)" : "linear-gradient(#0d1a2b,#1d2c44)", boxShadow: "inset 0 0 60px #0008" }}>
            <div style={{ position: "absolute", left: "50%", top: 0, bottom: 0, width: 10, background: "#2a221b" }} />
            <div style={{ position: "absolute", top: "50%", left: 0, right: 0, height: 10, background: "#2a221b" }} />
            {kind === "officeNight" &&
              [0, 1, 2, 3, 4, 5].map((i) => (
                <div key={i} style={{ position: "absolute", left: 20 + ((i * 53) % 270), top: 40 + ((i * 97) % 420), width: 10, height: 14, background: "#ffcf7a", opacity: 0.7 }} />
              ))}
          </div>
          {/* полиця */}
          <div style={{ position: "absolute", left: 70, top: 380, width: 420, height: 18, background: "#3b2d22" }} />
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} style={{ position: "absolute", left: 85 + i * 55, top: 250 + (i % 3) * 12, width: 44, height: 130 - (i % 3) * 12, background: ["#6b2f2a", "#2c4a5c", "#5d5130", "#3e3a52"][i % 4], borderRadius: 3 }} />
          ))}
          <div style={{ position: "absolute", left: 0, right: 0, top: 1150, bottom: 0, background: "linear-gradient(#3a2b20,#0e0a07)" }} />
        </>
      )}
      {kind === "archive" &&
        [0, 1, 2].map((col) => (
          <div key={col} style={{ position: "absolute", left: 40 + col * 340, top: 200, width: 300, height: 1100, borderLeft: "10px solid #2b261c", borderRight: "10px solid #2b261c" }}>
            {[0, 1, 2, 3, 4, 5].map((row) => (
              <div key={row} style={{ position: "absolute", left: 0, right: 0, top: row * 180, height: 170, borderBottom: "10px solid #2b261c", display: "flex", alignItems: "flex-end", gap: 6, padding: "0 8px" }}>
                {[0, 1, 2, 3, 4].map((b) => (
                  <div key={b} style={{ flex: 1, height: 110 + ((row + b + col) % 3) * 18, background: ["#8b7a55", "#6d6145", "#a08d63"][(row + b) % 3], borderRadius: 2 }} />
                ))}
              </div>
            ))}
          </div>
        ))}
      {kind === "hospital" && (
        <>
          <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 26, background: "#d9f4ff", opacity: 0.4, boxShadow: "0 0 120px 40px #bdeaff55" }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 1100, bottom: 0, background: "linear-gradient(#26474c,#071012)" }} />
        </>
      )}
      {kind === "stair" && (
        <>
          <div style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: 0, background: "linear-gradient(90deg,#00000088,transparent 25%,transparent 75%,#00000088)" }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 820, height: 12, background: "#55503f" }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 832, bottom: 0, background: "linear-gradient(#6b6650,#2b291f)" }} />
          <div style={{ position: "absolute", left: 470, top: 140, width: 140, height: 40, borderRadius: 20, background: "#fff2c8", boxShadow: "0 0 160px 60px #ffe7a644" }} />
        </>
      )}
      {kind === "kitchen" && (
        <>
          <div style={{ position: "absolute", left: 0, right: 0, top: 200, height: 220, background: "repeating-linear-gradient(90deg,#5b4636 0 140px,#4b392c 140px 146px)" }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 1150, bottom: 0, background: "linear-gradient(#3d2c20,#0f0a07)" }} />
          <div style={{ position: "absolute", left: 470, top: 0, width: 4, height: 300, background: "#222" }} />
          <div style={{ position: "absolute", left: 420, top: 290, width: 104, height: 60, borderRadius: "0 0 60px 60px", background: "#e8c37a", boxShadow: "0 40px 200px 60px #ffcc7a33" }} />
        </>
      )}
      <Grain />
    </AbsoluteFill>
  );
};

/** Легке зерно й віньєтка — «кінематографічна» текстура. */
export const Grain: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: 0.09, mixBlendMode: "overlay" }}>
        <filter id="zm-grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={f % 12} />
        </filter>
        <rect width="100%" height="100%" filter="url(#zm-grain)" />
      </svg>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 45%, transparent 45%, #000000c0 100%)" }} />
    </>
  );
};

/* ------------------------------------------------------------------ */
/* Камера: наїзд, удар-трясіння, спалах                                */
/* ------------------------------------------------------------------ */

export const Shot: React.FC<{
  dur: number;
  bg?: BgKind;
  push?: number;
  impact?: boolean;
  focusY?: string;
  children: React.ReactNode;
}> = ({ dur, bg = "dark", push = 0.06, impact = false, focusY = "45%", children }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame: f, fps, config: { damping: 200 }, durationInFrames: 12 });
  const scale = interpolate(f, [0, dur], [1, 1 + push], clamp) * interpolate(enter, [0, 1], [1.1, 1]);
  const shake = impact ? Math.max(0, 14 - f) : 0;
  const sx = Math.sin(f * 2.7) * shake * 1.8;
  const sy = Math.cos(f * 3.1) * shake * 1.4;
  const flash = impact ? interpolate(f, [0, 7], [0.9, 0], clamp) : interpolate(f, [0, 5], [0.35, 0], clamp);
  return (
    <AbsoluteFill style={{ background: C.ink, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translate(${sx}px,${sy}px) scale(${scale})`, transformOrigin: `50% ${focusY}`, filter: `blur(${interpolate(enter, [0, 1], [8, 0])}px)` }}>
        <Backdrop kind={bg} />
        {children}
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "#fff", opacity: flash, pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};

/** Поява елемента: виїзд + масштаб. */
export const Pop: React.FC<{ delay?: number; from?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ delay = 0, from = 60, children, style }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - delay, fps, config: { damping: 14, stiffness: 140 } });
  return (
    <div style={{ position: "absolute", inset: 0, opacity: interpolate(s, [0, 0.3], [0, 1], clamp), transform: `translateY(${(1 - s) * from}px) scale(${0.92 + 0.08 * s})`, ...style }}>
      {children}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Персонажі                                                           */
/* ------------------------------------------------------------------ */

type FigPlace = { x?: number; y?: number; scale?: number; flip?: boolean };

const Place: React.FC<FigPlace & { children: React.ReactNode }> = ({ x = 0, y = 0, scale = 1, flip = false, children }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transform: `translate(${x}px,${y}px) scale(${flip ? -scale : scale},${scale})`, transformOrigin: "50% 100%" }}>
    {children}
  </div>
);

/** Військовий + ортез на лівій руці (незмінна деталь). */
export const Soldier: React.FC<FigPlace & { emotion?: "neutral" | "worried" | "tired" | "determined"; pose?: "standing" | "talking" | "worried" }> = ({ emotion = "neutral", pose = "standing", ...p }) => (
  <Place {...p}>
    <Character emotion={emotion} pose={pose} entranceFrameOffset={90} />
    {/* ортез — той самий шар 650×1100, що й персонаж */}
    <div style={{ position: "absolute", bottom: 100, left: "50%", width: 650, height: 1100, transform: "translateX(-50%)" }}>
      <svg width="100%" height="100%" viewBox="0 0 300 500">
        <path d="M150 196 L226 300" stroke="#e9eef0" strokeWidth="7" strokeLinecap="round" opacity="0.9" />
        <rect x="211" y="262" width="26" height="44" rx="8" fill="#1f3550" stroke="#0d1620" strokeWidth="2" transform="rotate(-8 224 284)" />
        <rect x="210" y="270" width="28" height="6" fill="#e8edf0" transform="rotate(-8 224 284)" />
        <rect x="210" y="288" width="28" height="6" fill="#e8edf0" transform="rotate(-8 224 284)" />
        <rect x="64" y="293" width="20" height="6" rx="2" fill="#f7f7f2" stroke="#9aa" strokeWidth="1" />
      </svg>
    </div>
  </Place>
);

/** Адвокат + червона папка «СПРАВА». */
export const Counsel: React.FC<FigPlace & { folder?: boolean }> = ({ folder = true, ...p }) => (
  <Place {...p}>
    <div style={{ position: "absolute", left: 300, bottom: 100, width: 480, height: 1056 }}>
      <Lawyer />
      {folder && (
        <div style={{ position: "absolute", left: 70, top: 525, width: 120, height: 150, background: `linear-gradient(135deg,#d0353b,${C.folder})`, border: "3px solid #5a1015", borderRadius: 6, transform: "rotate(-14deg)", boxShadow: "0 10px 20px #0007", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontFamily: FONT, fontSize: 20, letterSpacing: 1 }}>
          СПРАВА
        </div>
      )}
    </div>
  </Place>
);

/** Ірина: сірий кардиган, хвіст. */
export const Iryna: React.FC<FigPlace & { mood?: "neutral" | "shock" | "scared"; phone?: boolean }> = ({ mood = "neutral", phone = false, ...p }) => {
  const f = useCurrentFrame();
  const breathe = Math.sin(f / 18) * 2;
  const blink = f % 96 > 92;
  const shock = mood === "shock";
  const scared = mood === "scared";
  const tremble = shock || scared ? Math.sin(f * 1.7) * 0.8 : 0;
  return (
    <Place {...p}>
      <div style={{ position: "absolute", bottom: 100, left: "50%", width: 650, height: 1100, transform: "translateX(-50%)" }}>
        <svg width="100%" height="100%" viewBox="0 0 300 500">
          <ellipse cx="150" cy="488" rx="70" ry="9" fill="#000" opacity="0.35" />
          {/* ноги */}
          <path d="M118 330 L116 468 L140 468 L148 330 Z" fill="#232c3a" stroke="#10151c" strokeWidth="3" />
          <path d="M152 330 L160 468 L184 468 L182 330 Z" fill="#232c3a" stroke="#10151c" strokeWidth="3" />
          <path d="M110 466 h34 v12 h-38 z M156 466 h34 v12 h-38 z" fill="#e7e2d8" stroke="#555" strokeWidth="2" />
          <g transform={`translate(${tremble} ${breathe})`}>
            {/* хвіст */}
            <path d="M182 84 Q222 104 212 176 Q200 140 180 118 Z" fill="#3b2a22" stroke="#1d140f" strokeWidth="3" />
            {/* корпус */}
            <path d="M92 204 Q98 176 150 172 Q202 176 208 204 L218 344 L82 344 Z" fill="#8d939a" stroke="#2a3036" strokeWidth="3" />
            <path d="M134 176 L150 222 L166 176 Z" fill="#e9e4da" />
            <path d="M150 222 L150 340" stroke="#6c7278" strokeWidth="3" />
            {[240, 270, 300].map((y) => (
              <circle key={y} cx="157" cy={y} r="3" fill="#cfd3d6" />
            ))}
            {/* руки */}
            {phone ? (
              <>
                <path d="M100 200 Q86 250 116 280 L140 262" stroke="#8d939a" strokeWidth="24" strokeLinecap="round" fill="none" />
                <path d="M200 200 Q214 250 184 280 L160 262" stroke="#8d939a" strokeWidth="24" strokeLinecap="round" fill="none" />
                <rect x="134" y="226" width="34" height="56" rx="6" fill="#111a22" stroke="#000" strokeWidth="2" />
                <rect x="138" y="231" width="26" height="44" rx="3" fill={C.blue} opacity={0.6 + 0.3 * Math.sin(f / 5)} />
                <circle cx="140" cy="266" r="9" fill="#d9a685" />
                <circle cx="162" cy="266" r="9" fill="#d9a685" />
              </>
            ) : shock ? (
              <>
                <path d="M100 200 Q80 240 112 250 L136 168" stroke="#8d939a" strokeWidth="24" strokeLinecap="round" fill="none" />
                <circle cx="138" cy="164" r="11" fill="#d9a685" />
                <path d="M200 200 Q214 260 208 320" stroke="#8d939a" strokeWidth="24" strokeLinecap="round" fill="none" />
                <circle cx="208" cy="326" r="10" fill="#d9a685" />
              </>
            ) : (
              <>
                <path d="M100 200 Q86 260 92 320" stroke="#8d939a" strokeWidth="24" strokeLinecap="round" fill="none" />
                <path d="M200 200 Q214 260 208 320" stroke="#8d939a" strokeWidth="24" strokeLinecap="round" fill="none" />
                <circle cx="92" cy="326" r="10" fill="#d9a685" />
                <circle cx="208" cy="326" r="10" fill="#d9a685" />
              </>
            )}
            {/* шия та голова */}
            <rect x="140" y="148" width="20" height="30" fill="#c99271" />
            <ellipse cx="150" cy="114" rx="38" ry="46" fill={shock ? "#dcb59e" : "#d9a685"} stroke="#6b4634" strokeWidth="3" />
            <path d="M110 118 Q106 60 150 58 Q196 60 190 120 Q184 86 150 82 Q122 86 110 118 Z" fill="#3b2a22" stroke="#1d140f" strokeWidth="3" />
            {/* брови */}
            <path d={shock || scared ? "M126 98 Q136 88 146 96 M154 96 Q164 88 174 98" : "M127 104 Q136 100 145 103 M155 103 Q164 100 173 104"} stroke="#3b2a22" strokeWidth="4" fill="none" strokeLinecap="round" />
            {/* очі */}
            {blink ? (
              <path d="M128 116 h16 M156 116 h16" stroke="#2a1d17" strokeWidth="3" />
            ) : (
              <>
                <ellipse cx="136" cy="116" rx={shock ? 8 : 6} ry={shock ? 9 : 6} fill="#fff" stroke="#2a1d17" strokeWidth="2" />
                <ellipse cx="164" cy="116" rx={shock ? 8 : 6} ry={shock ? 9 : 6} fill="#fff" stroke="#2a1d17" strokeWidth="2" />
                <circle cx="136" cy="117" r={shock ? 2.5 : 3.5} fill="#2a1d17" />
                <circle cx="164" cy="117" r={shock ? 2.5 : 3.5} fill="#2a1d17" />
              </>
            )}
            <path d="M150 120 Q146 132 151 134" stroke="#8a5a44" strokeWidth="2.5" fill="none" />
            {shock ? <ellipse cx="150" cy="145" rx="7" ry="9" fill="#5a2a24" /> : scared ? <path d="M140 146 Q150 140 160 146" stroke="#5a2a24" strokeWidth="3" fill="none" /> : <path d="M140 144 Q150 149 160 144" stroke="#5a2a24" strokeWidth="3" fill="none" />}
          </g>
        </svg>
      </div>
    </Place>
  );
};

/** Сергій — лише фото/силует із шевроном вовка. */
export const SergiyPhoto: React.FC<{ x: number; y: number; w?: number; rot?: number; dead?: boolean; reveal?: number }> = ({ x, y, w = 420, rot = -4, dead = true, reveal = 1 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: w * 1.22, background: "#f3eee4", padding: w * 0.05, boxShadow: "0 30px 70px #000c", transform: `rotate(${rot}deg)` }}>
    <div style={{ position: "relative", width: "100%", height: "82%", background: "linear-gradient(#56636b,#1b2328)", overflow: "hidden" }}>
      <svg viewBox="0 0 200 200" width="100%" height="100%" style={{ filter: `blur(${(1 - reveal) * 6}px)` }}>
        <path d="M30 200 Q36 140 100 132 Q164 140 170 200 Z" fill="#2c3a2c" />
        <ellipse cx="100" cy="96" rx="34" ry="40" fill="#13181c" />
        <path d="M62 90 Q66 46 100 44 Q136 46 140 90 Q120 78 100 78 Q80 78 62 90 Z" fill="#334433" />
        {/* шеврон із вовком */}
        <circle cx="144" cy="164" r="18" fill="#9aa09a" stroke="#ddd" strokeWidth="2" />
        <path d="M134 172 L138 152 L144 160 L150 152 L154 172 Q144 178 134 172 Z" fill="#2b2b2b" />
        <circle cx="140" cy="164" r="1.6" fill={C.orange} />
        <circle cx="148" cy="164" r="1.6" fill={C.orange} />
      </svg>
      {dead && <div style={{ position: "absolute", right: -30, top: 18, width: 160, height: 26, background: "#111", transform: "rotate(35deg)" }} />}
    </div>
    <div style={{ fontFamily: FONT, color: C.paperInk, fontSize: w * 0.075, marginTop: w * 0.03, textAlign: "center" }}>СЕРГІЙ {dead ? "· †14.03" : ""}</div>
  </div>
);

/* ------------------------------------------------------------------ */
/* Реквізит                                                            */
/* ------------------------------------------------------------------ */

export const Paper: React.FC<{
  x?: number;
  y?: number;
  w?: number;
  rot?: number;
  title: string;
  rows?: { t: string; hi?: boolean; delay?: number }[];
  stamp?: { t: string; delay?: number; color?: string };
  signature?: { delay?: number; label?: string };
  children?: React.ReactNode;
}> = ({ x = 110, y = 330, w = 860, rot = -1.5, title, rows = [], stamp, signature, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, background: `linear-gradient(160deg,#f4efe3,${C.paper})`, padding: "48px 52px 56px", boxShadow: "0 40px 90px #000d", transform: `rotate(${rot}deg)`, color: C.paperInk, fontFamily: "Arial, sans-serif" }}>
      <div style={{ fontFamily: FONT, fontSize: 34, letterSpacing: 2, textAlign: "center", borderBottom: "3px solid #1c262d", paddingBottom: 16 }}>{title}</div>
      {rows.map((r, i) => {
        const d = r.delay ?? i * 10;
        const o = interpolate(f, [d, d + 8], [0, 1], clamp);
        return (
          <div key={i} style={{ marginTop: 22, fontSize: 32, fontWeight: 700, lineHeight: 1.25, opacity: o, transform: `translateX(${(1 - o) * -30}px)`, background: r.hi ? `linear-gradient(90deg, #ffd34d ${interpolate(f, [d + 8, d + 20], [0, 100], clamp)}%, transparent 0)` : undefined, padding: r.hi ? "2px 8px" : undefined }}>
            {r.t}
          </div>
        );
      })}
      {children}
      {signature && (
        <svg width="380" height="110" style={{ marginTop: 26 }}>
          <text x="0" y="22" fontSize="20" fill="#59646a" fontFamily="Arial">{signature.label ?? "Підпис"}</text>
          <path d="M10 90 Q60 30 100 78 T190 60 Q230 40 250 82 T360 55" stroke="#1d3d7a" strokeWidth="5" fill="none" strokeDasharray="600" strokeDashoffset={interpolate(f, [signature.delay ?? 20, (signature.delay ?? 20) + 22], [600, 0], clamp)} strokeLinecap="round" />
        </svg>
      )}
      {stamp && <Stamp {...stamp} />}
    </div>
  );
};

export const Stamp: React.FC<{ t: string; delay?: number; color?: string; right?: number; bottom?: number; size?: number }> = ({ t, delay = 25, color = C.red, right = 40, bottom = 40, size = 46 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - delay, fps, config: { damping: 9, stiffness: 220 } });
  return (
    <div style={{ position: "absolute", right, bottom, border: `7px solid ${color}`, color, fontFamily: FONT, fontSize: size, padding: "8px 22px", transform: `rotate(-12deg) scale(${interpolate(s, [0, 1], [2.6, 1])})`, opacity: interpolate(s, [0, 0.2], [0, 0.92], clamp), mixBlendMode: "multiply", letterSpacing: 2, whiteSpace: "nowrap" }}>
      {t}
    </div>
  );
};

/** Екран телефона з різним вмістом. */
export const PhoneScreen: React.FC<{ mode: "message" | "call" | "bank" | "chat"; contact?: string; text?: string; lines?: { me?: boolean; t: string; delay?: number }[]; sub?: string; time?: string }> = ({ mode, contact = "", text = "", lines = [], sub, time = "14:06" }) => {
  const f = useCurrentFrame();
  const pulse = 1 + Math.sin(f / 4) * 0.04;
  return (
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(#0f1a24,#05090d)", fontFamily: "Arial, sans-serif", color: C.white, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ marginTop: 26, fontSize: 22, color: C.muted }}>{time}</div>
      {mode === "message" && (
        <>
          <div style={{ marginTop: 60, width: 120, height: 120, borderRadius: 60, background: "#2a3742", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 56 }}>{contact.indexOf("Сергій") >= 0 ? "🐺" : "🪖"}</div>
          <div style={{ marginTop: 18, fontSize: 34, fontWeight: 800 }}>{contact}</div>
          <div style={{ marginTop: 50, maxWidth: "80%", background: "#24323d", borderRadius: 26, padding: "24px 30px", fontSize: 44, fontWeight: 800, transform: `scale(${interpolate(f, [8, 16], [0.6, 1], clamp)})`, opacity: interpolate(f, [8, 12], [0, 1], clamp) }}>{text}</div>
          <div style={{ marginTop: 16, fontSize: 20, color: C.muted, opacity: interpolate(f, [18, 24], [0, 1], clamp) }}>{sub ?? "доставлено щойно"}</div>
        </>
      )}
      {mode === "call" && (
        <>
          <div style={{ marginTop: 120, fontSize: 24, letterSpacing: 4, color: C.muted }}>{sub ?? "ВХІДНИЙ ДЗВІНОК"}</div>
          <div style={{ marginTop: 40, fontSize: 52, fontWeight: 900, textAlign: "center", padding: "0 20px" }}>{contact}</div>
          <div style={{ marginTop: 120, width: 140, height: 140, borderRadius: 70, background: "#2fbf6b", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 70, transform: `scale(${pulse})`, boxShadow: `0 0 ${40 + Math.sin(f / 4) * 20}px #2fbf6b` }}>✆</div>
        </>
      )}
      {mode === "bank" && (
        <>
          <div style={{ marginTop: 60, fontSize: 30, fontWeight: 800 }}>МІЙ БАНК</div>
          <div style={{ marginTop: 50, width: "82%", height: 240, borderRadius: 24, background: "linear-gradient(135deg,#3a4a5a,#11181f)", padding: 26, position: "relative", boxShadow: "0 20px 40px #000a" }}>
            <div style={{ fontSize: 22, color: C.muted }}>ВИПЛАТИ ВІЙСЬКОВОСЛУЖБОВЦЯ</div>
            <div style={{ fontSize: 40, marginTop: 70, letterSpacing: 4 }}>•••• 4417</div>
            <div style={{ position: "absolute", inset: 0, borderRadius: 24, background: `rgba(224,68,58,${interpolate(f, [10, 18], [0, 0.82], clamp)})`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontSize: 40, letterSpacing: 2 }}>{f > 12 ? "ЗАБЛОКОВАНО" : ""}</div>
          </div>
          <div style={{ marginTop: 40, fontSize: 26, color: C.red, fontWeight: 800, padding: "0 30px", textAlign: "center", opacity: interpolate(f, [22, 30], [0, 1], clamp) }}>Підстава: статус «зниклий безвісти»</div>
        </>
      )}
      {mode === "chat" && (
        <>
          <div style={{ marginTop: 20, fontSize: 30, fontWeight: 800 }}>{contact}</div>
          <div style={{ width: "100%", padding: "20px 22px", display: "flex", flexDirection: "column", gap: 16 }}>
            {lines.map((l, i) => {
              const o = interpolate(f, [l.delay ?? i * 14, (l.delay ?? i * 14) + 6], [0, 1], clamp);
              return (
                <div key={i} style={{ alignSelf: l.me ? "flex-end" : "flex-start", maxWidth: "82%", background: l.me ? "#2f6d8a" : "#26323c", borderRadius: 20, padding: "14px 18px", fontSize: 26, lineHeight: 1.25, opacity: o, transform: `translateY(${(1 - o) * 20}px)` }}>
                  {l.t}
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};

/** Великий план: рука з ортезом і лікарняною биркою тримає телефон. */
export const HandPhone: React.FC<{ children: React.ReactNode; buzz?: boolean; y?: number }> = ({ children, buzz = false, y = 260 }) => {
  const f = useCurrentFrame();
  const v = buzz ? Math.sin(f * 2.2) * (f % 30 < 12 ? 6 : 0) : 0;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transform: `translate(${v}px, ${Math.sin(f / 22) * 6}px)` }}>
      <div style={{ position: "absolute", left: 250, top: y, width: 560, height: 1060, borderRadius: 70, background: "#0b0f13", border: "14px solid #2c353d", boxShadow: "0 50px 120px #000e", overflow: "hidden", transform: "rotate(-4deg)" }}>
        {children}
      </div>
      <svg style={{ position: "absolute", left: 0, top: 0 }} width="1080" height="1920" viewBox="0 0 1080 1920">
        {/* пальці зліва */}
        {[0, 1, 2].map((i) => (
          <rect key={i} x={208} y={y + 520 + i * 110} width={90} height={84} rx={40} fill="#c98f6c" stroke="#7b4f3a" strokeWidth="4" />
        ))}
        {/* долоня й великий палець */}
        <path d={`M760 ${y + 640} Q860 ${y + 700} 880 ${y + 980} L900 1920 L380 1920 L380 ${y + 1050} Q520 ${y + 1040} 640 ${y + 980} Q700 ${y + 860} 760 ${y + 640} Z`} fill="#c98f6c" stroke="#7b4f3a" strokeWidth="5" />
        <path d={`M780 ${y + 660} Q700 ${y + 720} 690 ${y + 820}`} stroke="#7b4f3a" strokeWidth="4" fill="none" />
        {/* лікарняна бирка */}
        <rect x="400" y={y + 1150} width="470" height="56" rx="16" fill="#f5f5f0" stroke="#9aa5a8" strokeWidth="4" />
        <text x="430" y={y + 1188} fontFamily="Arial" fontWeight="700" fontSize="26" fill="#40525a">ВІЙСЬК. ГОСПІТАЛЬ · 14.03</text>
        {/* ортез */}
        <rect x="370" y={y + 1225} width="540" height="460" rx="40" fill="#1f3550" stroke="#0d1620" strokeWidth="6" />
        <rect x="360" y={y + 1290} width="560" height="60" fill="#e8edf0" />
        <rect x="360" y={y + 1440} width="560" height="60" fill="#e8edf0" />
      </svg>
    </div>
  );
};

/** Телефон без руки (телефон Ірини). */
export const PhoneFrame: React.FC<{ children: React.ReactNode; x?: number; y?: number; w?: number; rot?: number; buzz?: boolean }> = ({ children, x = 300, y = 300, w = 480, rot = 3, buzz = false }) => {
  const f = useCurrentFrame();
  const v = buzz ? Math.sin(f * 2.2) * (f % 30 < 12 ? 6 : 0) : 0;
  return (
    <div style={{ position: "absolute", left: x + v, top: y, width: w, height: w * 1.95, borderRadius: 60, background: "#0b0f13", border: "12px solid #c9ccd1", boxShadow: "0 50px 120px #000e", overflow: "hidden", transform: `rotate(${rot}deg)` }}>
      {children}
    </div>
  );
};

/** Великий ударний напис. */
export const Impact: React.FC<{ text: string; y?: number; color?: string; size?: number; delay?: number; sub?: string }> = ({ text, y = 760, color = C.white, size = 110, delay = 0, sub }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - delay, fps, config: { damping: 11, stiffness: 180 } });
  return (
    <div style={{ position: "absolute", left: 50, right: 50, top: y, textAlign: "center", fontFamily: FONT, fontWeight: 900, color, fontSize: size, lineHeight: 1.02, letterSpacing: -2, transform: `scale(${interpolate(s, [0, 1], [1.8, 1])})`, opacity: interpolate(s, [0, 0.25], [0, 1], clamp), textShadow: "0 10px 40px #000, 0 0 2px #000" }}>
      {text}
      {sub && <div style={{ fontSize: size * 0.28, color: C.orange, letterSpacing: 4, marginTop: 20 }}>{sub}</div>}
    </div>
  );
};

/** Плашка місця і часу (друкарська машинка). */
export const LocationCard: React.FC<{ text: string; y?: number }> = ({ text, y = 230 }) => {
  const f = useCurrentFrame();
  const n = Math.floor(interpolate(f, [0, 24], [0, text.length], clamp));
  return (
    <div style={{ position: "absolute", left: 60, top: y, fontFamily: "'Courier New', monospace", fontWeight: 700, fontSize: 34, color: C.white, background: "#000a", padding: "10px 18px", borderLeft: `6px solid ${C.orange}`, letterSpacing: 2 }}>
      {text.slice(0, n)}
      <span style={{ opacity: f % 16 < 8 ? 1 : 0 }}>▌</span>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Субтитри у стилі TikTok + шапка + фінальна плашка                    */
/* ------------------------------------------------------------------ */

export type Cue = { s: number; e: number; t: string; who?: string };

export const Captions: React.FC<{ cues: Cue[] }> = ({ cues }) => {
  const f = useCurrentFrame();
  const cue = cues.find((c) => f >= c.s && f < c.e);
  if (!cue) return null;
  const words = cue.t.split(" ");
  const local = f - cue.s;
  const speakDur = Math.max(10, cue.e - cue.s - 12);
  const progress = interpolate(local, [0, speakDur], [0, words.length], clamp);
  const active = Math.min(words.length - 1, Math.floor(progress));
  const appear = interpolate(local, [0, 5], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: 60, right: 60, top: 1330, display: "flex", flexDirection: "column", alignItems: "center", opacity: appear }}>
        {cue.who && (
          <div style={{ fontFamily: FONT, fontSize: 24, letterSpacing: 4, color: C.ink, background: cue.who === "СЕРГІЙ" ? C.red : C.orange, padding: "6px 16px", marginBottom: 14 }}>{cue.who}</div>
        )}
        <div style={{ textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 52, lineHeight: 1.2, color: C.white, background: "rgba(5,8,11,0.72)", borderRadius: 18, padding: "16px 22px 10px", textShadow: "0 0 3px #000, 0 4px 14px #000" }}>
          {words.map((w, i) => {
            const isActive = i === active;
            const shown = i <= progress;
            return (
              <span key={i} style={{ display: "inline-block", marginRight: 14, color: isActive ? C.orange : C.white, opacity: shown ? 1 : 0.28, transform: `scale(${isActive ? 1.08 : 1})` }}>
                {w}
              </span>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Header: React.FC<{ ep: number; title: string; total: number; label?: string }> = ({ ep, title, total, label }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", top: 70, left: 60, right: 60, display: "flex", justifyContent: "space-between", alignItems: "center", fontFamily: FONT }}>
        <div style={{ fontSize: 22, letterSpacing: 4, color: C.white, background: "#0009", padding: "8px 14px", borderLeft: `5px solid ${C.orange}` }}>{label ?? `HELPUA24 · СЕРІЯ ${ep}/3`}</div>
        <div style={{ fontSize: 20, letterSpacing: 3, color: C.muted, background: "#0009", padding: "8px 14px" }}>{title}</div>
      </div>
      <div style={{ position: "absolute", top: 140, left: 60, right: 60, height: 5, background: "#ffffff22" }}>
        <div style={{ width: `${(f / total) * 100}%`, height: 5, background: C.orange }} />
      </div>
    </AbsoluteFill>
  );
};

/** Хук перших 3 секунд — заголовок, що вривається в кадр. */
export const HookTitle: React.FC<{ text: string; until?: number }> = ({ text, until = 90 }) => {
  const f = useCurrentFrame();
  if (f > until) return null;
  const o = interpolate(f, [0, 4, until - 8, until], [0, 1, 1, 0], clamp);
  const sc = interpolate(f, [0, 8], [1.4, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <div style={{ position: "absolute", top: 180, left: 50, right: 50, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 80, lineHeight: 1.02, color: C.white, opacity: o, transform: `scale(${sc})`, textShadow: "0 8px 30px #000, 0 0 3px #000" }}>
      {text.split("|").map((part, i) => (
        <div key={i} style={{ color: i % 2 === 1 ? C.red : C.white }}>{part}</div>
      ))}
    </div>
  );
};

export const NextPlate: React.FC<{ label: string; title: string; note?: string }> = ({ label, title, note = "ПІДПИШИСЬ, ЩОБ НЕ ПРОПУСТИТИ" }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, 8], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: "#05080bee", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 900, opacity: o }}>
      <div style={{ fontSize: 30, letterSpacing: 10, color: C.orange }}>{label}</div>
      <div style={{ fontSize: 78, color: C.white, textAlign: "center", lineHeight: 1.05, marginTop: 30, padding: "0 60px", transform: `scale(${interpolate(f, [0, 14], [1.2, 1], clamp)})` }}>{title}</div>
      <div style={{ marginTop: 60, fontSize: 26, letterSpacing: 4, color: C.muted }}>{note}</div>
    </AbsoluteFill>
  );
};

/** Сцена з таймінгом. */
export type ShotDef = { d: number; el: React.ReactNode };
