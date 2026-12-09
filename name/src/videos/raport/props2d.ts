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
export const drawReport = (g: G, w: number, h: number, o: { progress?: number; hiNo?: number; circles?: [number, number]; resolution?: number; hiRes?: number; hiSig?: number; stamp?: number; regNo?: number } = {}) => {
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
  // ep.3: the registration — "ПРИЙНЯТО" stamp in the acceptance box + the incoming number written into the field
  const st = o.stamp ?? 0;
  if (st > 0) {
    g.save(); g.translate(310 * k, 1222 * k); g.rotate(-0.12); g.globalAlpha = 0.82 * Math.min(1, st);
    g.strokeStyle = "#2b3f9a"; g.fillStyle = "#2b3f9a"; g.lineWidth = 9 * k;
    g.beginPath(); g.roundRect(-205 * k, -78 * k, 410 * k, 156 * k, 16 * k); g.stroke();
    g.lineWidth = 3 * k; g.beginPath(); g.roundRect(-190 * k, -63 * k, 380 * k, 126 * k, 10 * k); g.stroke();
    g.font = `700 ${66 * k}px Oswald`; g.textAlign = "center"; g.fillText("ПРИЙНЯТО", 0, 6 * k);
    g.font = `500 ${26 * k}px HudMono`; g.fillText("КАНЦЕЛЯРІЯ · 2 РОТА", 0, 48 * k);
    // ink speckle: a real stamp never prints evenly
    const R = rng(41); g.globalCompositeOperation = "destination-out";
    for (let i = 0; i < 220; i++) { g.globalAlpha = 0.5 * R(); g.beginPath(); g.arc((R() - 0.5) * 420 * k, (R() - 0.5) * 160 * k, (1 + 4 * R()) * k, 0, 7); g.fill(); }
    g.restore(); g.globalAlpha = 1; g.textAlign = "left";
  }
  const rn = o.regNo ?? 0;
  if (rn > 0) {
    const num = "1147", date = "23»  листопада  26";
    g.fillStyle = "#2b3f9a"; g.font = `600 ${58 * k}px Hand`;
    g.fillText(num.slice(0, Math.ceil(num.length * Math.min(1, rn * 2))), 225 * k, 108 * k);
    if (rn > 0.5) { g.font = `600 ${40 * k}px Hand`; g.fillText(date.slice(0, Math.ceil(date.length * Math.min(1, (rn - 0.5) * 2))), 150 * k, 152 * k); }
  }
  // resolution written slantwise across the free space under the registration box (ep.2): "Відмовити" + signature
  const res = o.resolution ?? 0;
  if (res > 0) {
    g.save(); g.translate(80 * k, 262 * k); g.rotate(-0.1);
    if (o.hiRes) { g.globalAlpha = 0.5 * o.hiRes; g.fillStyle = "#E8893A"; g.fillRect(-14 * k, -72 * k, 410 * k, 92 * k); g.globalAlpha = 1; }
    if (o.hiSig) { g.globalAlpha = 0.5 * o.hiSig; g.fillStyle = "#E8893A"; g.fillRect(-14 * k, 26 * k, 470 * k, 74 * k); g.globalAlpha = 1; }
    g.globalAlpha = Math.min(1, res * 1.5);
    g.fillStyle = "#14246e"; g.font = `600 ${82 * k}px Hand`; g.fillText("Відмовити.", 0, 0);
    g.strokeStyle = "#14246e"; g.lineWidth = 4 * k; g.lineCap = "round";
    g.beginPath(); g.moveTo(0, 80 * k);
    g.bezierCurveTo(25 * k, 20 * k, 45 * k, 100 * k, 70 * k, 55 * k); g.bezierCurveTo(95 * k, 20 * k, 110 * k, 95 * k, 140 * k, 66 * k); g.lineTo(175 * k, 52 * k); g.stroke();
    g.font = `600 ${44 * k}px Hand`; g.fillText("кап. Гнатюк", 190 * k, 82 * k); g.fillText("15.11.2026", 470 * k, 82 * k);
    g.restore(); g.globalAlpha = 1;
  }
};

// ---------------- ep.2 documents ----------------
const greek = (g: G, k: number, x: number, y: number, wd: number, n: number, gap: number, col = "rgba(60,66,76,0.55)", seed = 3) => {
  const R = rng(seed);
  for (let i = 0; i < n; i++) { const lw = wd * (i % 5 === 4 ? 0.45 + 0.3 * R() : 0.86 + 0.14 * R()); g.fillStyle = col; g.fillRect(x * k, (y + i * gap) * k, lw * k, 13 * k); }
};
/** Criminal Code page: article 407 heading (real), body greeked except the martial-law clause (bible F6). hi 0..1 */
export const drawCode = (g: G, w: number, h: number, hi = 0) => {
  const k = w / 1024;
  paperBg(g, w, h, 19, "#e4e0d6");
  g.textBaseline = "alphabetic"; g.fillStyle = "#30343a";
  g.font = `500 ${26 * k}px HudMono`; g.fillText("КРИМІНАЛЬНИЙ КОДЕКС УКРАЇНИ · РОЗДІЛ XIX", 70 * k, 90 * k);
  g.fillRect(70 * k, 108 * k, 884 * k, 2 * k);
  greek(g, k, 70, 160, 884, 6, 34, "rgba(60,66,76,0.35)", 5);
  g.fillStyle = "#14171c"; g.font = `700 ${50 * k}px Oswald`; g.fillText("Стаття 407.", 70 * k, 420 * k);
  g.font = `700 ${40 * k}px Oswald`;
  ["Самовільне залишення військової", "частини або місця служби"].forEach((s, i) => g.fillText(s, 70 * k, (480 + i * 50) * k));
  greek(g, k, 70, 590, 884, 9, 34, "rgba(60,66,76,0.5)", 7);
  greek(g, k, 70, 930, 884, 4, 34, "rgba(60,66,76,0.5)", 9);
  // the clause
  const y0 = 1090;
  if (hi > 0) { g.globalAlpha = 0.45 * hi; g.fillStyle = "#E8893A"; g.fillRect(56 * k, (y0 - 44) * k, 912 * k, 220 * k); g.globalAlpha = 1; }
  g.fillStyle = "#101318"; g.font = `500 ${31 * k}px HudMono`;
  ["5. Діяння, передбачені частинами першою –", "четвертою цієї статті, вчинені в умовах", "воєнного стану, — караються позбавленням", "волі на строк від п'яти до десяти років."].forEach((s, i) => g.fillText(s, 70 * k, (y0 + i * 44) * k));
  greek(g, k, 70, 1300, 884, 3, 34, "rgba(60,66,76,0.35)", 11);
};
/** morning roll-call sheet; `prog` 0..1 = the pencil writing "Рудий — СЗЧ" in the remarks column */
export const ROSTER_ROW = 6;
export const drawRoster = (g: G, w: number, h: number, prog = 0) => {
  const k = w / 1024;
  paperBg(g, w, h, 23, "#e9e4d6");
  g.fillStyle = "#22262c"; g.font = `700 ${46 * k}px Oswald`; g.fillText("ВІДОМІСТЬ НАЯВНОСТІ · 2 РОТА", 70 * k, 120 * k);
  g.font = `500 ${28 * k}px HudMono`; g.fillStyle = "#555"; g.fillText("шикування 22.11.2026 · 07:00", 70 * k, 170 * k);
  const names = ["солд. Мельник В.", "солд. Гордієнко І.", "мол. с-т Бойко Р.", "ст. солд. Кравець Д.", "с-т Литвин П.", "с-т Коваль А.", "ст. солд. Бондар Т.", "солд. Шевчук М.", "солд. Ткаченко О.", "мол. с-т Савчук Б."];
  g.font = `500 ${24 * k}px HudMono`; g.fillStyle = "#555"; g.fillText("№", 70 * k, 250 * k); g.fillText("Звання, прізвище", 140 * k, 250 * k); g.fillText("Наявн.", 600 * k, 250 * k); g.fillText("Примітка", 740 * k, 250 * k);
  names.forEach((n, i) => {
    const y = (330 + i * 92) * k;
    g.strokeStyle = "#9aa2ad"; g.lineWidth = 2 * k; g.beginPath(); g.moveTo(60 * k, y + 26 * k); g.lineTo(980 * k, y + 26 * k); g.stroke();
    g.fillStyle = "#22262c"; g.font = `500 ${30 * k}px HudMono`; g.fillText(String(i + 1), 70 * k, y); g.fillText(n, 140 * k, y);
    if (i !== ROSTER_ROW) { g.fillStyle = "#3a3a3a"; g.font = `600 ${50 * k}px Hand`; g.fillText("+", 625 * k, y + 6 * k); }
  });
  // pencil (graphite grey) writes in row ROSTER_ROW
  const txt = "Рудий — СЗЧ", n = Math.floor(txt.length * Math.min(1, prog));
  const y = (330 + ROSTER_ROW * 92) * k;
  g.fillStyle = "#3b3d42"; g.font = `600 ${58 * k}px Hand`; g.fillText(txt.slice(0, n), 600 * k, y + 8 * k);
};
/** where the pencil tip is while writing the roster note (paper fractions 0..1) */
export const rosterTip = (prog: number): [number, number] => [(600 + 330 * Math.min(1, prog)) / 1024, (330 + ROSTER_ROW * 92 - 10) / 1448];
/** medic's log: a new entry written line by line (prog 0..1) */
const MED_NEW = ["22.11.2026 · 07:42", "с-т Коваль А. М.", "Втрата свідомості в строю.", "Скарги: головний біль,", "дзвін у вухах після контузії."];
export const drawMedLog = (g: G, w: number, h: number, prog = 0) => {
  const k = w / 1024;
  paperBg(g, w, h, 29, "#ecebe4");
  g.fillStyle = "#22262c"; g.font = `700 ${42 * k}px Oswald`; g.fillText("ЖУРНАЛ ОБЛІКУ ЗВЕРНЕНЬ", 70 * k, 110 * k);
  g.font = `500 ${26 * k}px HudMono`; g.fillStyle = "#555"; g.fillText("медичний пункт · в/ч ____", 70 * k, 156 * k);
  // older entries (short, greyed handwriting)
  g.fillStyle = "rgba(28,42,90,0.55)"; g.font = `600 ${36 * k}px Hand`;
  [["20.11 · 09:10", "солд. Мельник В. — ГРВІ, t 37,8"], ["21.11 · 16:25", "мол. с-т Бойко Р. — забій кисті"]].forEach(([d, t], i) => { g.fillText(d, 70 * k, (250 + i * 70) * k); g.fillText(t, 340 * k, (250 + i * 70) * k); });
  g.strokeStyle = "#9aa2ad"; g.lineWidth = 2 * k; for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(60 * k, (264 + i * 70) * k); g.lineTo(980 * k, (264 + i * 70) * k); g.stroke(); }
  const total = MED_NEW.join("").length; let left = Math.floor(total * Math.min(1, prog));
  g.fillStyle = "#1c2a5a"; g.font = `600 ${50 * k}px Hand`;
  MED_NEW.forEach((s, i) => { const n = Math.max(0, Math.min(s.length, left)); left -= s.length; g.fillText(s.slice(0, n), 70 * k, (440 + i * 74) * k); });
};
export const medTip = (prog: number): [number, number] => {
  const total = MED_NEW.join("").length; let n = Math.floor(total * Math.min(1, prog)), i = 0;
  while (i < MED_NEW.length - 1 && n > MED_NEW[i].length) { n -= MED_NEW[i].length; i++; }
  return [(70 + 23 * n) / 1024, (440 + i * 74) / 1448];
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
export type PhoneMode = { kind: "idle" | "call" | "gallery" | "photo" | "sms" | "chat" | "contact" | "incoming" | "dial"; t?: number; zoom?: number; fx?: number; fy?: number; clock?: string; circles?: [number, number]; reportCanvas?: HTMLCanvasElement };
const status = (g: G, w: number, k: number, light = true, clock = "21:47") => {
  g.fillStyle = light ? "#e9edf2" : "#111"; g.font = `500 ${30 * k}px HudMono`; g.fillText(clock, 40 * k, 56 * k);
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
    const fx = m.fx ?? (m.kind === "photo" ? 0.42 : 0.5), fy = m.fy ?? 0.5;
    g.translate(cx, cy); g.scale(z, z); g.translate(-pw * (fx - 0.5) * (z > 1 ? 1 : 0) , -ph * (fy - 0.5) * (z > 1 ? 1 : 0));
    g.drawImage(src, -pw / 2, -ph / 2, pw, ph);
    g.restore();
    g.fillStyle = "rgba(5,7,10,0.8)"; g.fillRect(0, h - 120 * k, w, 120 * k);
    g.fillStyle = "#8b95a3"; g.font = `500 ${26 * k}px HudMono`; g.fillText("IMG_2026-11-14_2213.jpg", 40 * k, h - 52 * k);
  } else if (m.kind === "incoming") { drawIncoming(g, w, h, m.t ?? 0, m.clock ?? "19:42");
  } else if (m.kind === "dial") { drawDial(g, w, h, m.t ?? 0, m.clock ?? "19:44");
  } else if (m.kind === "chat") { drawChat(g, w, h, m.t ?? 0);
  } else if (m.kind === "contact") { drawContact(g, w, h, m.t ?? 0);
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

const bubble = (g: G, k: number, w: number, y: number, text: string[], mine: boolean, meta: string, a = 1) => {
  g.globalAlpha = a;
  g.font = `500 ${36 * k}px HudMono`;
  const tw = Math.max(...text.map((s) => g.measureText(s).width)) + 70 * k, th = (text.length * 48 + 60) * k;
  const x = mine ? w - 30 * k - tw : 30 * k;
  g.fillStyle = mine ? "#2f4b70" : "rgba(237,239,242,0.95)"; g.beginPath(); g.roundRect(x, y, tw, th, 30 * k); g.fill();
  g.fillStyle = mine ? "#EDEFF2" : "#05070A"; text.forEach((s, i) => g.fillText(s, x + 35 * k, y + (58 + i * 48) * k));
  g.fillStyle = mine ? "#9fb6ea" : "#5B6570"; g.font = `500 ${22 * k}px HudMono`; g.fillText(meta, x + tw - g.measureText(meta).width - 24 * k, y + th - 14 * k);
  g.globalAlpha = 1;
  return y + th + 26 * k;
};
const chatHead = (g: G, w: number, k: number, name: string, sub: string) => {
  const gr = g.createLinearGradient(0, 0, 0, 1480 * k); gr.addColorStop(0, "#0e1a2a"); gr.addColorStop(1, "#05070A"); g.fillStyle = gr; g.fillRect(0, 0, w, 1480 * k);
  g.fillStyle = "rgba(19,35,58,0.95)"; g.fillRect(0, 80 * k, w, 130 * k);
  g.fillStyle = "#3A424C"; g.beginPath(); g.arc(80 * k, 145 * k, 40 * k, 0, 7); g.fill();
  g.fillStyle = "#EDEFF2"; g.font = `700 ${40 * k}px Oswald`; g.fillText(name, 140 * k, 140 * k);
  g.fillStyle = "#8b95a3"; g.font = `500 ${24 * k}px HudMono`; g.fillText(sub, 140 * k, 180 * k);
};
/** chat with the unknown number (t = frames since the shot start) */
export const drawChat = (g: G, w: number, h: number, t: number) => {
  const k = w / 720;
  chatHead(g, w, k, "Невідомий номер", t > 50 && t < 72 ? "друкує…" : "був(ла) щойно");
  status(g, w, k, true, "12:15");
  let y = bubble(g, k, w, 260 * k, ["Не йди.", "Твій рапорт у мене."], false, "23:58");
  const typed = "Хто ти?", n = Math.min(typed.length, Math.max(0, Math.floor((t - 8) / 3)));
  if (t >= 34) y = bubble(g, k, w, y, ["Хто ти?"], true, "12:14 ✓✓");
  if (t >= 72) bubble(g, k, w, y, ["Канцелярія.", "21:00. Сам."], false, "12:15", Math.min(1, (t - 72) / 4));
  // input field with the typing
  g.fillStyle = "#13233A"; g.beginPath(); g.roundRect(30 * k, h - 150 * k, w - 60 * k, 90 * k, 45 * k); g.fill();
  g.fillStyle = n && t < 34 ? "#EDEFF2" : "#5B6570"; g.font = `500 ${34 * k}px HudMono`;
  g.fillText(t < 34 && n ? typed.slice(0, n) + (t % 10 < 5 ? "|" : "") : "Повідомлення", 70 * k, h - 92 * k);
};
/** Olya forwards the lawyer's contact */
export const drawContact = (g: G, w: number, h: number, t: number) => {
  const k = w / 720;
  chatHead(g, w, k, "Оля ❤", "в мережі");
  status(g, w, k, true, "12:20");
  const y = bubble(g, k, w, 260 * k, ["Мені дали номер юристки.", "Подзвони їй. Прошу."], false, "12:20");
  const a = Math.min(1, Math.max(0, (t - 10) / 6));
  g.globalAlpha = a;
  g.fillStyle = "rgba(237,239,242,0.97)"; g.beginPath(); g.roundRect(30 * k, y, 560 * k, 300 * k, 30 * k); g.fill();
  g.fillStyle = "#1f2c45"; g.beginPath(); g.arc(110 * k, y + 95 * k, 55 * k, 0, 7); g.fill();
  g.fillStyle = "#EDEFF2"; g.font = `700 ${56 * k}px Oswald`; g.textAlign = "center"; g.fillText("М", 110 * k, y + 115 * k); g.textAlign = "left";
  g.fillStyle = "#05070A"; g.font = `700 ${46 * k}px Oswald`; g.fillText("Марина", 190 * k, y + 85 * k);
  g.fillStyle = "#C9783A"; g.font = `500 ${26 * k}px HudMono`; g.fillText("HelpUA24 · юрист", 190 * k, y + 128 * k);
  g.fillStyle = "#3A424C"; g.fillRect(30 * k, y + 190 * k, 560 * k, 2 * k);
  g.fillStyle = "#2f4b70"; g.font = `700 ${34 * k}px Oswald`; g.textAlign = "center"; g.fillText("ПОДЗВОНИТИ", 310 * k, y + 262 * k); g.textAlign = "left";
  g.globalAlpha = 1;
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

// ---------------- ep.3 phone screens ----------------
/** incoming call from an unknown number (t = frames since it started ringing) */
export const drawIncoming = (g: G, w: number, h: number, t: number, clock: string) => {
  const k = w / 720;
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#1a2433"); gr.addColorStop(1, "#05070A"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  status(g, w, k, true, clock);
  g.textAlign = "center";
  g.fillStyle = "#8b95a3"; g.font = `500 ${30 * k}px HudMono`; g.fillText("вхідний виклик", w / 2, 300 * k);
  g.fillStyle = "#EDEFF2"; g.font = `700 ${72 * k}px Oswald`; g.fillText("Невідомий номер", w / 2, 400 * k);
  g.fillStyle = "#5B6570"; g.font = `500 ${30 * k}px HudMono`; g.fillText("+380 •• ••• •• ••", w / 2, 460 * k);
  // avatar with ringing pulses
  const cx = w / 2, cy = 700 * k;
  for (let i = 0; i < 3; i++) { const p = ((t / 24 + i / 3) % 1); g.strokeStyle = `rgba(237,239,242,${0.35 * (1 - p)})`; g.lineWidth = 4 * k; g.beginPath(); g.arc(cx, cy, (95 + 110 * p) * k, 0, 7); g.stroke(); }
  g.fillStyle = "#3A424C"; g.beginPath(); g.arc(cx, cy, 95 * k, 0, 7); g.fill();
  g.fillStyle = "#EDEFF2"; g.font = `700 ${110 * k}px Oswald`; g.fillText("?", cx, cy + 38 * k);
  const bob = 8 * k * Math.sin(t / 3);
  for (const [x, c, lab] of [[w * 0.27, "#B33A3A", "Відхилити"], [w * 0.73, "#3a8a4a", "Прийняти"]] as [number, string, string][]) {
    g.fillStyle = c; g.beginPath(); g.arc(x, h - 260 * k + (c === "#3a8a4a" ? bob : 0), 62 * k, 0, 7); g.fill();
    g.fillStyle = "#c3cad3"; g.font = `500 ${26 * k}px HudMono`; g.fillText(lab, x, h - 160 * k);
  }
  g.textAlign = "left";
};
/** the lawyer's contact card, thumb over "call" (t = frames) */
export const drawDial = (g: G, w: number, h: number, t: number, clock: string) => {
  const k = w / 720;
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#13233A"); gr.addColorStop(1, "#05070A"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  status(g, w, k, true, clock);
  g.textAlign = "center";
  g.fillStyle = "#1f2c45"; g.beginPath(); g.arc(w / 2, 440 * k, 130 * k, 0, 7); g.fill();
  g.strokeStyle = "#C9783A"; g.lineWidth = 6 * k; g.stroke();
  g.fillStyle = "#EDEFF2"; g.font = `700 ${140 * k}px Oswald`; g.fillText("М", w / 2, 490 * k);
  g.font = `700 ${80 * k}px Oswald`; g.fillText("Марина", w / 2, 690 * k);
  g.fillStyle = "#E8893A"; g.font = `500 ${36 * k}px HudMono`; g.fillText("HelpUA24 · юрист", w / 2, 760 * k);
  g.fillStyle = "#3A424C"; g.fillRect(80 * k, 830 * k, w - 160 * k, 2 * k);
  const pulse = 0.5 + 0.5 * Math.sin(t / 4);
  g.fillStyle = `rgba(58,138,74,${0.25 + 0.25 * pulse})`; g.beginPath(); g.arc(w / 2, 1080 * k, (95 + 14 * pulse) * k, 0, 7); g.fill();
  g.fillStyle = "#3a8a4a"; g.beginPath(); g.arc(w / 2, 1080 * k, 80 * k, 0, 7); g.fill();
  // handset glyph
  g.strokeStyle = "#EDEFF2"; g.lineWidth = 14 * k; g.lineCap = "round"; g.beginPath(); g.arc(w / 2, 1080 * k, 34 * k, 0.7 * Math.PI, 1.8 * Math.PI); g.stroke();
  g.fillStyle = "#c3cad3"; g.font = `500 ${30 * k}px HudMono`; g.fillText("Подзвонити", w / 2, 1220 * k);
  g.textAlign = "left";
};
