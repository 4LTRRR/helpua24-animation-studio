// Canvas-drawn diegetic props: the handwritten report, the registry logbook, phone screens, wall calendar, monitor.
// All text is Ukrainian. Names, numbers and units are fictional (series bible §1: dramatization).
import { staticFile } from "remotion";
import { Pen, bodyFront } from "./toon";
import { CAST, SEED } from "./palette";

// ---------------- fonts ----------------
const FONTS: [string, string, string][] = [
  ["Oswald", "oswald-cyrillic-700-normal.woff2", "U+0400-04FF"], ["Oswald", "oswald-latin-700-normal.woff2", "U+0000-03FF,U+2000-206F,U+2116"],
  ["HudMono", "jetbrains-mono-cyrillic-500-normal.woff2", "U+0400-04FF"], ["HudMono", "jetbrains-mono-latin-500-normal.woff2", "U+0000-03FF,U+2000-206F,U+2116"],
  ["Hand", "caveat-cyrillic-600-normal.woff2", "U+0400-04FF"], ["Hand", "caveat-latin-600-normal.woff2", "U+0000-03FF,U+2000-206F,U+2116"],
];
let fontsReady: Promise<void> | null = null;
export const loadFonts = () => {
  if (fontsReady) return fontsReady;
  fontsReady = Promise.all(FONTS.map(([fam, file, range]) => {
    const f = new FontFace(fam, `url(${staticFile("raport/fonts/" + file)})`, { unicodeRange: range, weight: fam === "Oswald" ? "700" : fam === "Hand" ? "600" : "500" });
    return f.load().then((x) => { document.fonts.add(x); });
  })).then(() => undefined);
  return fontsReady;
};

type G = CanvasRenderingContext2D;
const rng = (seed: number) => { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
const paperBg = (g: G, w: number, h: number, seed: number, col = "#ece6d8") => {
  g.fillStyle = col; g.fillRect(0, 0, w, h);
  const R = rng(seed);
  for (let i = 0; i < 160; i++) { g.globalAlpha = 0.05 * R(); g.fillStyle = R() < 0.5 ? "#8a7f6a" : "#fff"; g.beginPath(); g.ellipse(R() * w, R() * h, 10 + R() * 60, 6 + R() * 30, R() * 3, 0, 7); g.fill(); }
  g.globalAlpha = 1;
};

// ---------------- the report ----------------
const REPORT_LINES = [
  "Прошу направити мене на військово-лікарську",
  "комісію для медичного обстеження у зв'язку",
  "з погіршенням стану здоров'я після контузії:",
  "постійний дзвін у вухах, сильний головний біль,",
  "епізоди втрати свідомості.",
];
/** progress 0..1 = how much of the body is written; hiNo = pulse of the empty registration field (0..1);
 *  circles = red circles around the empty fields (0..1 each) */
export const drawReport = (g: G, w: number, h: number, o: { progress?: number; hiNo?: number; circles?: [number, number] } = {}) => {
  const k = w / 1024, prog = o.progress ?? 1;
  paperBg(g, w, h, 7);
  g.textBaseline = "alphabetic";
  // registration stamp field (top-left) - EMPTY
  g.strokeStyle = "#5c6470"; g.lineWidth = 3 * k; g.strokeRect(60 * k, 60 * k, 380 * k, 130 * k);
  g.fillStyle = "#5c6470"; g.font = `500 ${30 * k}px HudMono`;
  g.fillText("Вх. № ________", 82 * k, 112 * k); g.fillText("від «__» ______ 20__", 82 * k, 160 * k);
  if (o.hiNo) { g.globalAlpha = 0.55 * o.hiNo; g.fillStyle = "#E8893A"; g.fillRect(60 * k, 60 * k, 380 * k, 130 * k); g.globalAlpha = 1; }
  // addressee (right)
  g.fillStyle = "#1c2a5a"; g.font = `600 ${44 * k}px Hand`;
  ["Командиру 2 роти", "капітану Гнатюку О. В.", "сержанта Коваля А. М."].forEach((s, i) => g.fillText(s, 560 * k, (110 + i * 52) * k));
  g.font = `600 ${74 * k}px Hand`; g.textAlign = "center"; g.fillText("РАПОРТ", w / 2, 400 * k); g.textAlign = "left";
  // body, written progressively
  g.font = `600 ${46 * k}px Hand`;
  const total = REPORT_LINES.join("").length;
  let left = Math.floor(total * prog);
  REPORT_LINES.forEach((s, i) => {
    const n = Math.max(0, Math.min(s.length, left)); left -= s.length;
    for (let x = 90; x < 960; x += 4) { g.fillStyle = "rgba(120,140,170,0.22)"; g.fillRect(x * k, (500 + i * 70 + 12) * k, 2 * k, 1.5 * k); }
    g.fillStyle = "#1c2a5a"; g.fillText(s.slice(0, n), (i ? 90 : 150) * k, (500 + i * 70) * k);
  });
  if (prog >= 1) {
    g.fillText("14.11.2026", 90 * k, 1000 * k);
    g.strokeStyle = "#1c2a5a"; g.lineWidth = 3 * k; g.beginPath(); g.moveTo(640 * k, 990 * k);
    g.bezierCurveTo(680 * k, 930 * k, 700 * k, 1020 * k, 740 * k, 975 * k); g.bezierCurveTo(770 * k, 945 * k, 800 * k, 1010 * k, 880 * k, 980 * k); g.stroke();
  }
  // "acceptance mark" area bottom-left - EMPTY
  g.setLineDash([10 * k, 8 * k]); g.strokeStyle = "#9aa1ab"; g.strokeRect(80 * k, 1120 * k, 460 * k, 200 * k); g.setLineDash([]);
  g.fillStyle = "#9aa1ab"; g.font = `500 ${24 * k}px HudMono`; g.fillText("відмітка про прийняття", 100 * k, 1160 * k);
  const circ = (cx: number, cy: number, rx: number, ry: number, t: number) => {
    if (t <= 0) return;
    g.strokeStyle = "#B33A3A"; g.lineWidth = 9 * k; g.lineCap = "round"; g.beginPath();
    g.ellipse(cx * k, cy * k, rx * k, ry * k, -0.06, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2.1 * Math.min(1, t)); g.stroke();
  };
  circ(250, 125, 230, 100, o.circles?.[0] ?? 0); circ(310, 1220, 280, 140, o.circles?.[1] ?? 0);
};

// ---------------- registry logbook (two pages) ----------------
const ENTRIES = [
  ["1139", "03.11", "солд. Мельник В.", "відпустка", "погоджено"], ["1140", "04.11", "мол. с-т Бойко Р.", "матеріальна допомога", "погоджено"],
  ["1141", "06.11", "солд. Гордієнко І.", "переведення", "на розгляді"], ["1142", "07.11", "ст. солд. Кравець Д.", "відпустка", "погоджено"],
  ["1143", "10.11", "солд. Ткаченко О.", "лікування", "погоджено"], ["1144", "12.11", "с-т Литвин П.", "відрядження", "погоджено"],
  ["1145", "13.11", "солд. Шевчук М.", "відпустка", "на розгляді"], ["1146", "17.11", "мол. с-т Савчук Б.", "мат. допомога", "—"],
];
export const drawLogbook = (g: G, w: number, h: number, hiRow = -1) => {
  const k = w / 2048;
  g.fillStyle = "#30402f"; g.fillRect(0, 0, w, h);
  for (const side of [0, 1]) {
    const x0 = (side ? 1032 : 16) * k, pw = 1000 * k;
    g.fillStyle = "#e9e3d2"; g.fillRect(x0, 16 * k, pw, h - 32 * k);
    g.fillStyle = "rgba(0,0,0,0.12)"; g.fillRect(side ? x0 : x0 + pw - 30 * k, 16 * k, 30 * k, h - 32 * k);
  }
  g.fillStyle = "#2a2a2a"; g.font = `700 ${46 * k}px Oswald`; g.fillText("ЖУРНАЛ РЕЄСТРАЦІЇ РАПОРТІВ", 70 * k, 96 * k);
  g.font = `500 ${26 * k}px HudMono`; g.fillStyle = "#555";
  const cols = [70, 190, 340, 640, 860], heads = ["№", "Дата", "Від кого", "Зміст", "Резолюція"];
  const cols2 = [1090, 1300, 1560, 1800];
  heads.forEach((s, i) => g.fillText(s, cols[i] * k, 160 * k));
  ["Хто прийняв", "Підпис", "Передано", "Прим."].forEach((s, i) => g.fillText(s, cols2[i] * k, 160 * k));
  const rowY = (i: number) => (230 + i * 82) * k;
  for (let i = 0; i < 14; i++) {
    g.strokeStyle = "#9aa2ad"; g.lineWidth = 2 * k;
    for (const [a, b] of [[40, 1010], [1060, 2010]]) { g.beginPath(); g.moveTo(a * k, rowY(i) + 22 * k); g.lineTo(b * k, rowY(i) + 22 * k); g.stroke(); }
    if (i === hiRow) { g.fillStyle = "rgba(232,137,58,0.28)"; g.fillRect(40 * k, rowY(i) - 52 * k, 1970 * k, 74 * k); }
    const e = ENTRIES[i];
    if (!e) continue;
    g.fillStyle = "#1c2a5a"; g.font = `600 ${40 * k}px Hand`;
    e.forEach((s, j) => g.fillText(s, (j < 5 ? [70, 180, 330, 630, 850][j] : 0) * k, rowY(i)));
    g.fillText("Сидоренко С.", 1090 * k, rowY(i)); g.fillText("~~", 1320 * k, rowY(i));
  }
};

// ---------------- phone screens ----------------
export type PhoneMode = { kind: "idle" | "call" | "gallery" | "photo" | "sms"; t?: number; zoom?: number; circles?: [number, number]; reportCanvas?: HTMLCanvasElement };
const status = (g: G, w: number, k: number, light = true) => {
  g.fillStyle = light ? "#e9edf2" : "#111"; g.font = `500 ${30 * k}px HudMono`; g.fillText("21:47", 40 * k, 56 * k);
  g.fillRect(w - 110 * k, 34 * k, 60 * k, 26 * k);
};
export const drawPhone = (g: G, w: number, h: number, m: PhoneMode) => {
  const k = w / 720;
  g.textAlign = "left"; g.textBaseline = "alphabetic";
  if (m.kind === "idle") {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#13233A"); gr.addColorStop(1, "#05070A"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    status(g, w, k);
    g.fillStyle = "#EDEFF2"; g.font = `700 ${190 * k}px Oswald`; g.textAlign = "center"; g.fillText("21:47", w / 2, 900 * k);
    g.font = `500 ${34 * k}px HudMono`; g.fillStyle = "#8b95a3"; g.fillText("Немає нових повідомлень", w / 2, 1000 * k);
    g.textAlign = "left";
  } else if (m.kind === "call") {
    g.fillStyle = "#3a3026"; g.fillRect(0, 0, w, h);
    const gr = g.createRadialGradient(w * 0.7, h * 0.25, 20, w * 0.7, h * 0.25, h * 0.8); gr.addColorStop(0, "#8a6a48"); gr.addColorStop(1, "#2a2119"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.save(); g.translate(-750 * k, -260 * k); g.scale(3.6 * k, 3.6 * k);
    bodyFront(new Pen(g), CAST.OLYA, { mode: "stand", expr: (m.t ?? 0) % 40 < 22 ? "smile" : "smile_closed", seed: SEED.OLYA, facing: 0 });
    g.restore();
    // self view
    g.fillStyle = "#0b1622"; g.fillRect(w - 230 * k, 120 * k, 190 * k, 290 * k); g.strokeStyle = "#EDEFF2"; g.lineWidth = 4 * k; g.strokeRect(w - 230 * k, 120 * k, 190 * k, 290 * k);
    g.save(); g.beginPath(); g.rect(w - 230 * k, 120 * k, 190 * k, 290 * k); g.clip(); g.translate(w - 295 * k, 150 * k); g.scale(0.55 * k, 0.55 * k);
    bodyFront(new Pen(g), CAST.ANDRIY, { mode: "stand", expr: "smile", seed: SEED.ANDRIY }); g.restore();
    g.fillStyle = "rgba(5,7,10,0.55)"; g.fillRect(0, 0, w, 140 * k);
    g.fillStyle = "#EDEFF2"; g.font = `700 ${46 * k}px Oswald`; g.fillText("Оля ❤", 40 * k, 112 * k);
    g.font = `500 ${28 * k}px HudMono`; g.fillText("04:12", w - 150 * k, 112 * k);
    for (const [x, c] of [[w * 0.3, "#3a424c"], [w * 0.5, "#B33A3A"], [w * 0.7, "#3a424c"]] as [number, string][]) { g.fillStyle = c; g.beginPath(); g.arc(x, h - 140 * k, 52 * k, 0, 7); g.fill(); }
  } else if (m.kind === "gallery" || m.kind === "photo") {
    g.fillStyle = "#05070A"; g.fillRect(0, 0, w, h); status(g, w, k);
    const z = m.zoom ?? 1, src = m.reportCanvas!;
    const ph = h * 0.72, pw = ph * (src.width / src.height), cx = w / 2, cy = h * 0.5;
    g.save(); g.beginPath(); g.rect(0, 90 * k, w, h - 200 * k); g.clip();
    // zoom toward the top-left registration field (fx, fy = focus in photo fractions)
    const fx = m.kind === "photo" ? 0.42 : 0.5, fy = m.kind === "photo" ? 0.5 : 0.5;
    g.translate(cx, cy); g.scale(z, z); g.translate(-pw * (fx - 0.5) * (z > 1 ? 1 : 0) , -ph * (fy - 0.5) * (z > 1 ? 1 : 0));
    g.drawImage(src, -pw / 2, -ph / 2, pw, ph);
    g.restore();
    g.fillStyle = "rgba(5,7,10,0.8)"; g.fillRect(0, h - 120 * k, w, 120 * k);
    g.fillStyle = "#8b95a3"; g.font = `500 ${26 * k}px HudMono`; g.fillText("IMG_2026-11-14_2213.jpg", 40 * k, h - 52 * k);
  } else if (m.kind === "sms") {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#13233A"); gr.addColorStop(1, "#05070A"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    status(g, w, k);
    g.fillStyle = "#EDEFF2"; g.font = `700 ${150 * k}px Oswald`; g.textAlign = "center"; g.fillText("23:58", w / 2, 330 * k); g.textAlign = "left";
    const a = Math.min(1, (m.t ?? 0) / 6);
    g.globalAlpha = a; g.fillStyle = "rgba(237,239,242,0.94)";
    const y0 = 420 * k; g.beginPath(); g.roundRect(30 * k, y0, w - 60 * k, 230 * k, 30 * k); g.fill();
    g.fillStyle = "#5B6570"; g.font = `500 ${26 * k}px HudMono`; g.fillText("ПОВІДОМЛЕННЯ · зараз", 60 * k, y0 + 50 * k);
    g.fillStyle = "#05070A"; g.font = `700 ${40 * k}px Oswald`; g.fillText("Невідомий номер", 60 * k, y0 + 105 * k);
    g.font = `500 ${34 * k}px HudMono`; g.fillText("1 нове повідомлення", 60 * k, y0 + 170 * k);
    g.globalAlpha = 1;
  }
};

export const drawCalendar = (g: G, w: number, h: number, day: number) => {
  const k = w / 512;
  g.fillStyle = "#efeae0"; g.fillRect(0, 0, w, h);
  g.fillStyle = "#8a2a2a"; g.fillRect(0, 0, w, 120 * k);
  g.fillStyle = "#fff"; g.font = `700 ${64 * k}px Oswald`; g.textAlign = "center"; g.fillText("ЛИСТОПАД", w / 2, 88 * k);
  g.fillStyle = "#1a1a1a"; g.font = `700 ${330 * k}px Oswald`; g.fillText(String(day), w / 2, 480 * k);
  g.fillStyle = "#555"; g.font = `500 ${36 * k}px HudMono`; g.fillText("2026", w / 2, 590 * k); g.textAlign = "left";
};

export const drawMonitor = (g: G, w: number, h: number) => {
  g.fillStyle = "#1d3350"; g.fillRect(0, 0, w, h);
  g.fillStyle = "#2f4b70"; g.fillRect(0, 0, w, 28);
  for (let r = 0; r < 12; r++) for (let c = 0; c < 5; c++) { g.fillStyle = (r + c) % 2 ? "#cfd8e3" : "#b9c4d1"; g.fillRect(12 + c * 98, 40 + r * 22, 92, 18); }
};
