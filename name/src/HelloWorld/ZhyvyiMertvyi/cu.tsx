// Крупні плани в стилі рига: рука з телефоном, двері квартири 42.
import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { INK, Key, LOOKS, Puppet } from "./rig";

/** Права рука військового з лікарняною биркою тримає телефон; знизу-зліва видно ортез. */
export const PhoneCU: React.FC<{ children: React.ReactNode; buzz?: boolean; rise?: boolean; skin?: string; bracelet?: boolean; orthosis?: boolean; sleeve?: string }> = ({ children, buzz = false, rise = true, skin = "#d79c78", bracelet = true, orthosis = true, sleeve = "#66714a" }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const up = rise ? spring({ frame: f, fps, config: { damping: 16, stiffness: 90 } }) : 1;
  const v = buzz ? Math.sin(f * 2.4) * (f % 28 < 12 ? 7 : 0) : 0;
  const y = 250 + (1 - up) * 900;
  return (
    <div style={{ position: "absolute", inset: 0, transform: `translate(${v}px, ${y - 250 + Math.sin(f / 20) * 6}px)` }}>
      {orthosis && (
        <svg style={{ position: "absolute", left: 0, top: 0 }} width={1080} height={1920}>
          <path d="M -60 1700 L 260 1460" stroke={INK} strokeWidth={200} strokeLinecap="round" />
          <path d="M -60 1700 L 260 1460" stroke="#1f3a5c" strokeWidth={180} strokeLinecap="round" />
          <path d="M 40 1560 L 140 1700 M 150 1480 L 250 1620" stroke="#eef1f2" strokeWidth={26} />
        </svg>
      )}
      <div style={{ position: "absolute", left: 270, top: 250, width: 540, height: 1040, borderRadius: 72, background: "#0b0f13", border: `14px solid #1d252c`, outline: `8px solid ${INK}`, boxShadow: "0 50px 120px #000e", overflow: "hidden", transform: "rotate(-3deg)" }}>
        {children}
      </div>
      <svg style={{ position: "absolute", left: 0, top: 0 }} width={1080} height={1920}>
        {/* рукав */}
        <path d="M 520 1920 L 560 1480 L 900 1480 L 980 1920 Z" fill={sleeve} stroke={INK} strokeWidth={10} />
        {/* долоня */}
        <path d="M 590 1500 Q 560 1330 640 1180 L 830 1050 Q 880 1180 860 1330 Q 850 1450 880 1500 Z" fill={skin} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
        {/* великий палець */}
        <path d="M 820 1080 Q 900 980 860 880 Q 840 850 815 880 Q 820 960 760 1040 Z" fill={skin} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
        {/* пальці зліва */}
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={225} y={700 + i * 125} width={100} height={92} rx={44} fill={skin} stroke={INK} strokeWidth={9} />
        ))}
        {bracelet && (
          <g>
            <rect x={570} y={1440} width={330} height={60} rx={18} fill="#f7f7f2" stroke={INK} strokeWidth={8} />
            <text x={600} y={1482} fontFamily="DejaVu Sans" fontWeight={900} fontSize={24} fill="#40525a">ВІЙСЬК. ШПИТАЛЬ · 14.03</text>
          </g>
        )}
      </svg>
    </div>
  );
};

/** Двері квартири 42 у під'їзді; відчиняються, всередині — Ірина. Світові координати. */
export const Doorway: React.FC<{ f: number; openAt?: number; startOpen?: boolean; irynaKeys: Key[]; knockAt?: number[] }> = ({ f, openAt = 30, startOpen = false, irynaKeys, knockAt = [] }) => {
  const { fps } = useVideoConfig();
  const open = startOpen ? 1 : spring({ frame: f - openAt, fps, config: { damping: 24, stiffness: 55 } });
  const knock = knockAt.reduce((m, k) => m + (f - k >= 0 && f - k < 6 ? (6 - (f - k)) * 1.5 : 0), 0);
  const X = 250;
  const Y = 380;
  const W = 580;
  const H = 1340;
  const leafW = W * Math.cos(open * 1.35);
  return (
    <g>
      <defs>
        <clipPath id="door42">
          <rect x={X} y={Y} width={W} height={H} />
        </clipPath>
      </defs>
      {/* коробка */}
      <rect x={X - 34} y={Y - 34} width={W + 68} height={H + 34} fill="#4a3a2b" stroke="#121014" strokeWidth={6} />
      {/* квартира */}
      <g clipPath="url(#door42)">
        <rect x={X} y={Y} width={W} height={H} fill="#3a281a" />
        <rect x={X} y={Y} width={W} height={H} fill="#ffc478" opacity={0.85 * open} />
        <rect x={X + 360} y={Y + 200} width={160} height={260} fill="#d9b07a" stroke="#121014" strokeWidth={5} opacity={open} />
        <g opacity={interpolate(open, [0.15, 0.5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
          <Puppet look={LOOKS.iryna} f={f} keys={irynaKeys} seed={5} />
        </g>
      </g>
      {/* полотно дверей (оббивка «шкіра» з цвяшками) */}
      <g transform={`translate(${knock} 0)`}>
        <path d={`M ${X} ${Y} L ${X + leafW} ${Y + 40 * open} L ${X + leafW} ${Y + H - 30 * open} L ${X} ${Y + H} Z`} fill="#6b4a32" stroke="#121014" strokeWidth={6} />
        {open < 0.6 && (
          <g opacity={1 - open * 1.6}>
            {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => [0, 1, 2, 3].map((j) => <circle key={`${i}-${j}`} cx={X + 80 + j * 140} cy={Y + 150 + i * 130} r={7} fill="#c9a35a" />))}
            <text x={X + W / 2} y={Y + 90} fontFamily="DejaVu Sans" fontWeight={900} fontSize={60} fill="#d8b77a" textAnchor="middle">42</text>
            <rect x={X + W - 70} y={Y + 640} width={28} height={90} rx={10} fill="#c9a35a" stroke="#121014" strokeWidth={4} />
          </g>
        )}
      </g>
      {/* смуга світла на підлозі */}
      <path d={`M ${X} ${Y + H} L ${X + W} ${Y + H} L ${X + W + 200} 1920 L ${X - 200} 1920 Z`} fill="#ffc478" opacity={0.35 * open} />
    </g>
  );
};
