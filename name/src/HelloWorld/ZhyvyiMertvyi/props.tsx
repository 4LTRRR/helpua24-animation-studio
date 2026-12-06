// Реквізит конкретних сцен: вікно ЦНАП, монітор, двері, записник, чек-лист, вулиця.
import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, FONT, Iryna, clamp } from "./kit";

export const OperatorWindow: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: "absolute", left: 560, top: 520, width: 460, height: 500, background: "linear-gradient(#24343c,#121b20)", border: "10px solid #5f7d88" }}>
        <div style={{ position: "absolute", left: 120, top: 120, width: 220, height: 260, borderRadius: "110px 110px 30px 30px", background: "#3a4d56", filter: "blur(3px)" }} />
        <div style={{ position: "absolute", left: 170, top: 60, width: 120, height: 130, borderRadius: 60, background: "#556a73", filter: "blur(3px)" }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(120deg,#ffffff22,transparent 40%,#ffffff11 60%,transparent)" }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: -64, textAlign: "center", fontFamily: FONT, color: C.white, fontSize: 34 }}>ВІКНО 3</div>
      </div>
      {/* талон */}
      <div style={{ position: "absolute", left: 380, top: 1040, width: 200, height: 120, background: "#fbf8ef", transform: `rotate(${-10 + Math.sin(f / 10) * 2}deg)`, boxShadow: "0 10px 30px #000a", fontFamily: FONT, color: C.paperInk, textAlign: "center", paddingTop: 16 }}>
        <div style={{ fontSize: 16 }}>ЦНАП · ТАЛОН</div>
        <div style={{ fontSize: 52 }}>А-014</div>
      </div>
    </>
  );
};

export const Monitor: React.FC<{ title: string; status: string; date: string }> = ({ title, status, date }) => {
  const f = useCurrentFrame();
  const blink = f % 20 < 12;
  return (
    <div style={{ position: "absolute", left: 80, top: 360, width: 920, height: 680, background: "#0d1a22", border: "26px solid #222b31", borderRadius: 20, boxShadow: "0 50px 120px #000e, inset 0 0 80px #46b4d822", fontFamily: "'Courier New', monospace", color: "#9fe6ff", padding: 40 }}>
      <div style={{ fontSize: 30, opacity: 0.8 }}>{title}</div>
      <div style={{ fontSize: 28, marginTop: 30, opacity: interpolate(f, [4, 10], [0, 1], clamp) }}>Пошук… ████████ 100%</div>
      <div style={{ fontSize: 28, marginTop: 16, opacity: interpolate(f, [10, 16], [0, 1], clamp) }}>Військовослужбовець: знайдено</div>
      <div style={{ marginTop: 50, padding: "26px 30px", border: `5px solid ${C.red}`, background: blink ? "#e0443a33" : "#e0443a11", fontFamily: FONT, color: C.red, fontSize: 60, opacity: interpolate(f, [18, 22], [0, 1], clamp) }}>
        СТАТУС: {status}
      </div>
      <div style={{ marginTop: 26, fontSize: 40, color: C.white, opacity: interpolate(f, [26, 32], [0, 1], clamp) }}>з {date}</div>
    </div>
  );
};

/** Двері квартири 42, що відчиняються; за ними — Ірина. Передній план — плечі гостей. */
export const DoorScene: React.FC<{ openFrom?: number; startOpen?: boolean; mood?: "shock" | "scared" | "neutral" }> = ({ openFrom = 20, startOpen = false, mood = "shock" }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const open = startOpen ? 1 : spring({ frame: f - openFrom, fps, config: { damping: 22, stiffness: 60 } });
  const knock = !startOpen && f < openFrom ? Math.max(0, Math.sin(f * 1.4)) * (f % 10 < 5 ? 4 : 0) : 0;
  return (
    <>
      {/* дверна коробка */}
      <div style={{ position: "absolute", left: 220, top: 260, width: 640, height: 1180, background: "#120c08", border: "22px solid #4a3a2b", boxShadow: "0 0 0 6px #2a2118" }}>
        {/* тепле світло всередині */}
        <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: `radial-gradient(ellipse at 50% 30%, rgba(255,196,120,${0.75 * open}) 0%, rgba(80,50,30,${open}) 60%, #120c08 100%)` }}>
          <div style={{ position: "absolute", left: -220, top: -260, width: 1080, height: 1920, opacity: interpolate(open, [0.25, 0.6], [0, 1], clamp) }}>
            <Iryna mood={mood} scale={1.22} y={-60} />
          </div>
        </div>
        {/* полотно дверей */}
        <div style={{ position: "absolute", inset: 0, transformOrigin: "0% 50%", transform: `perspective(1400px) rotateY(${-open * 78}deg) translateX(${knock}px)`, background: "linear-gradient(90deg,#6b4a32,#5a3c28)", border: "6px solid #3a2718", boxShadow: "20px 0 40px #000a" }}>
          <div style={{ position: "absolute", left: 60, top: 80, right: 60, height: 420, border: "6px solid #4a3220" }} />
          <div style={{ position: "absolute", left: 60, top: 560, right: 60, height: 480, border: "6px solid #4a3220" }} />
          <div style={{ position: "absolute", left: "50%", top: 30, transform: "translateX(-50%)", fontFamily: FONT, color: "#d8b77a", fontSize: 54 }}>42</div>
          <div style={{ position: "absolute", right: 40, top: 560, width: 26, height: 80, borderRadius: 10, background: "#c9a35a" }} />
          <div style={{ position: "absolute", left: "50%", top: 140, width: 26, height: 26, borderRadius: 13, background: "#111", border: "4px solid #c9a35a", transform: "translateX(-50%)" }} />
        </div>
      </div>
      {/* плечі гостей на передньому плані */}
      <svg style={{ position: "absolute", left: 0, top: 0 }} width="1080" height="1920" viewBox="0 0 1080 1920">
        <path d="M-60 1920 Q-40 1480 160 1440 Q330 1430 380 1600 L400 1920 Z" fill="#1c2a1c" />
        <path d="M60 1450 Q70 1240 200 1230 Q330 1240 330 1450 Q200 1400 60 1450 Z" fill="#26361f" />
        <path d="M1140 1920 Q1120 1500 930 1460 Q760 1450 720 1620 L700 1920 Z" fill="#141c26" />
        <ellipse cx="900" cy="1360" rx="110" ry="130" fill="#1a1411" />
      </svg>
    </>
  );
};

export const Notebook: React.FC<{ zoomBottom?: boolean }> = ({ zoomBottom = false }) => {
  const f = useCurrentFrame();
  const names = [
    ["Ткачук А.", "зн.б. 14.03", "20 100"],
    ["Мельник В.", "зн.б. 14.03", "20 100"],
    ["Гончар Д.", "зн.б. 14.03", "20 100"],
    ["Савчук О.", "зн.б. 14.03", "20 100"],
    ["Бондар Р.", "зн.б. 14.03", "20 100"],
    ["Лисенко П.", "зн.б. 14.03", "20 100"],
  ];
  const hand = "'Comic Sans MS', 'Segoe Print', cursive";
  const signDelay = zoomBottom ? 18 : 999;
  return (
    <div style={{ position: "absolute", left: 90, top: zoomBottom ? 80 : 330, width: 900, height: 1150, background: "repeating-linear-gradient(#f6f1e1 0 58px,#9cc0d6 58px 60px)", boxShadow: "0 40px 100px #000d", transform: `rotate(-2deg) scale(${zoomBottom ? 1.35 : 1})`, transformOrigin: "50% 100%", padding: "40px 60px 40px 110px", borderLeft: "6px solid #e08a8a" }}>
      <div style={{ fontFamily: hand, fontSize: 40, color: "#233", fontWeight: 700 }}>14.03 — список</div>
      {names.map((n, i) => {
        const o = zoomBottom ? 1 : interpolate(f, [8 + i * 9, 14 + i * 9], [0, 1], clamp);
        return (
          <div key={i} style={{ fontFamily: hand, fontSize: 38, color: "#1d2a5a", height: 60, display: "flex", justifyContent: "space-between", opacity: o, marginTop: i === 0 ? 30 : 0 }}>
            <span>{i + 1}. {n[0]}</span>
            <span style={{ color: "#8a2a2a" }}>{n[1]}</span>
            <span>{n[2]} ₴</span>
          </div>
        );
      })}
      <div style={{ marginTop: 120, fontFamily: "'Times New Roman', serif", fontStyle: "italic", fontSize: 46, color: "#2b2b2b", opacity: interpolate(f, [signDelay, signDelay + 10], [0, 1], clamp), background: `linear-gradient(90deg, #ff6b5a66 ${interpolate(f, [signDelay + 12, signDelay + 30], [0, 100], clamp)}%, transparent 0)` }}>
        Статуси підтвердив — ком. роти
      </div>
    </div>
  );
};

export const Checklist: React.FC<{ items: string[] }> = ({ items }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: 380, top: 300, width: 650, background: "#0d151bdd", border: `3px solid ${C.orange}`, padding: "30px 34px", fontFamily: FONT, color: C.white }}>
      <div style={{ fontSize: 26, letterSpacing: 4, color: C.orange }}>ПЛАН АДВОКАТА</div>
      {items.map((it, i) => {
        const d = 10 + i * 26;
        const o = interpolate(f, [d, d + 8], [0, 1], clamp);
        const tick = interpolate(f, [d + 10, d + 16], [0, 1], clamp);
        return (
          <div key={i} style={{ display: "flex", gap: 18, alignItems: "center", marginTop: 26, fontSize: 32, lineHeight: 1.1, opacity: o, transform: `translateX(${(1 - o) * 40}px)` }}>
            <div style={{ width: 44, height: 44, flex: "0 0 44px", border: `4px solid ${C.orange}`, display: "flex", alignItems: "center", justifyContent: "center", color: C.orange, fontSize: 34 }}>{tick > 0.5 ? "✓" : ""}</div>
            <div>{it}</div>
          </div>
        );
      })}
    </div>
  );
};

/** Вікно на нічну вулицю: машина з увімкненими фарами й силует під ліхтарем. */
export const StreetWindow: React.FC = () => {
  const f = useCurrentFrame();
  const curtain = interpolate(f, [0, 30], [0, 140], clamp);
  return (
    <div style={{ position: "absolute", left: 140, top: 300, width: 800, height: 980, border: "26px solid #3a2a1e", background: "linear-gradient(#060a12,#111a24)", overflow: "hidden", boxShadow: "0 40px 100px #000" }}>
      <div style={{ position: "absolute", left: 420, top: 300, width: 10, height: 520, background: "#2a2a2a" }} />
      <div style={{ position: "absolute", left: 380, top: 280, width: 90, height: 30, borderRadius: 15, background: "#ffe3a0", boxShadow: "0 0 140px 60px #ffd78044" }} />
      <div style={{ position: "absolute", left: 300, top: 560, width: 160, height: 400, background: "radial-gradient(ellipse at 50% 0%, #ffd78033, transparent 70%)" }} />
      {/* силует */}
      <div style={{ position: "absolute", left: 470, top: 640, width: 70, height: 200, borderRadius: "35px 35px 10px 10px", background: "#020304" }} />
      <div style={{ position: "absolute", left: 480, top: 590, width: 50, height: 56, borderRadius: 28, background: "#020304" }} />
      <div style={{ position: "absolute", left: 512, top: 612, width: 8, height: 8, borderRadius: 4, background: C.orange, opacity: f % 40 < 20 ? 1 : 0.4, boxShadow: `0 0 12px ${C.orange}` }} />
      {/* машина */}
      <div style={{ position: "absolute", left: 60, top: 790, width: 360, height: 110, borderRadius: "40px 60px 14px 14px", background: "#0b0e12" }} />
      <div style={{ position: "absolute", left: 360, top: 820, width: 40, height: 18, borderRadius: 9, background: "#fff6d0", boxShadow: "0 0 60px 30px #fff6d066" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 900, bottom: 0, background: "#08090b" }} />
      {/* фіранка відсувається */}
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 400 - curtain, background: "linear-gradient(90deg,#8d7a62,#6d5d48)", opacity: 0.95 }} />
      <div style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: 220, background: "linear-gradient(270deg,#8d7a62,#6d5d48)", opacity: 0.95 }} />
    </div>
  );
};

/** Порівняння двох документів «≠». */
export const SplitDocs: React.FC<{ left: [string, string, string]; right: [string, string, string] }> = ({ left, right }) => {
  const f = useCurrentFrame();
  const card = (d: [string, string, string], color: string, x: number, delay: number) => (
    <div style={{ position: "absolute", left: x, top: 420, width: 430, height: 640, background: C.paper, padding: 30, color: C.paperInk, fontFamily: FONT, boxShadow: "0 30px 80px #000c", borderTop: `16px solid ${color}`, opacity: interpolate(f, [delay, delay + 8], [0, 1], clamp), transform: `translateY(${interpolate(f, [delay, delay + 10], [60, 0], clamp)}px)` }}>
      <div style={{ fontSize: 28, letterSpacing: 2 }}>{d[0]}</div>
      <div style={{ fontSize: 96, marginTop: 120 }}>{d[1]}</div>
      <div style={{ fontSize: 30, marginTop: 30, color }}>{d[2]}</div>
    </div>
  );
  return (
    <>
      {card(left, C.blue, 50, 0)}
      {card(right, C.red, 600, 12)}
      <div style={{ position: "absolute", left: 0, right: 0, top: 660, textAlign: "center", fontFamily: FONT, fontSize: 150, color: C.orange, opacity: interpolate(f, [26, 32], [0, 1], clamp), textShadow: "0 0 40px #000" }}>≠</div>
    </>
  );
};

export const MilitaryId: React.FC = () => (
  <div style={{ position: "absolute", left: 170, top: 420, width: 740, height: 520, background: "linear-gradient(135deg,#4a5a3a,#2d3824)", borderRadius: 18, padding: 40, boxShadow: "0 40px 100px #000d", transform: "rotate(-3deg)", color: "#e8e4d2", fontFamily: FONT }}>
    <div style={{ fontSize: 30, letterSpacing: 4, textAlign: "center" }}>ВІЙСЬКОВИЙ КВИТОК</div>
    <div style={{ fontSize: 22, textAlign: "center", opacity: 0.8, marginTop: 8 }}>КОПІЯ · ДОДАТОК ДО ЗАЯВИ</div>
    <div style={{ position: "absolute", left: 50, top: 150, width: 200, height: 260, background: "#c9c2ae", display: "flex", alignItems: "flex-end", justifyContent: "center", overflow: "hidden" }}>
      <div style={{ width: 150, height: 180, borderRadius: "75px 75px 0 0", background: "#6b6a5f" }} />
    </div>
    {[0, 1, 2, 3].map((i) => (
      <div key={i} style={{ position: "absolute", left: 290, top: 170 + i * 60, width: 380 - i * 40, height: 14, background: "#e8e4d277" }} />
    ))}
  </div>
);
