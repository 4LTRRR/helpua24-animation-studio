// Локації серіалу. Кожна має частини: back (стіни, далекий план), front (меблі перед персонажами).
// Світові координати: кадр 1080×1920, підлога ≈ y 1700. Світ ширший за кадр — камера може панорамувати.
import React from "react";
import { useCurrentFrame } from "remotion";

const L = "#121014"; // контур світу
const SW = 6;

type Part = { part: "back" | "front" };

/* ---------------------------- ЦНАП ---------------------------- */
export const Cnap: React.FC<Part & { board?: string }> = ({ part, board = "А-014 → ВІКНО 3" }) => {
  const f = useCurrentFrame();
  if (part === "back")
    return (
      <g>
        <rect x={-800} y={-400} width={2700} height={1700} fill="#c9d5dc" />
        <rect x={-800} y={1000} width={2700} height={40} fill="#9fb0b9" />
        {/* вікна */}
        {[-560, -100, 1180].map((x) => (
          <g key={x}>
            <rect x={x} y={260} width={380} height={560} fill="#e9f4fb" stroke={L} strokeWidth={SW} />
            <rect x={x + 186} y={260} width={8} height={560} fill={L} />
            <path d={`M ${x + 20} ${800} L ${x + 160} ${280}`} stroke="#fff" strokeWidth={26} opacity={0.6} />
          </g>
        ))}
        {/* табло черги */}
        {board && <rect x={300} y={330} width={600} height={170} rx={14} fill="#0b141b" stroke={L} strokeWidth={SW} />}
        {board && <text x={600} y={445} fontFamily="DejaVu Sans, Arial" fontWeight={900} fontSize={66} fill={f % 30 < 20 ? "#6fe0ff" : "#3d9bb8"} textAnchor="middle">{board}</text>}
        <text x={600} y={250} fontFamily="DejaVu Sans, Arial" fontWeight={900} fontSize={52} fill="#2d4f6b" textAnchor="middle" letterSpacing={6}>ЦНАП</text>
        {/* стільці очікування */}
        {[-520, -380, -240, 1300, 1440].map((x) => (
          <g key={x}>
            <rect x={x} y={1290} width={120} height={110} rx={14} fill="#2f6d8a" stroke={L} strokeWidth={SW} />
            <rect x={x} y={1390} width={120} height={40} rx={8} fill="#28566e" stroke={L} strokeWidth={SW} />
            <rect x={x + 50} y={1430} width={20} height={140} fill="#555" />
          </g>
        ))}
        {/* рослина */}
        <rect x={-700} y={1380} width={130} height={170} fill="#b5673e" stroke={L} strokeWidth={SW} />
        {[0, 1, 2, 3, 4].map((i) => <ellipse key={i} cx={-635 + Math.sin(i * 2) * 50} cy={1300 - i * 55} rx={70} ry={30} fill="#3f8a4c" stroke={L} strokeWidth={SW} transform={`rotate(${i * 30 - 60} ${-635} ${1320 - i * 55})`} />)}
        {/* підлога */}
        <rect x={-800} y={1040} width={2700} height={1200} fill="#8fa0a8" />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => <rect key={i} x={-800} y={1080 + i * i * 22} width={2700} height={4} fill="#7a8b93" />)}
      </g>
    );
  return (
    <g>
      {/* стійка з вікнами */}
      <rect x={380} y={1180} width={1100} height={560} fill="#e7e0d2" stroke={L} strokeWidth={SW} />
      <rect x={360} y={1150} width={1140} height={50} fill="#b9a98c" stroke={L} strokeWidth={SW} />
      {[600, 1000].map((x) => (
        <g key={x}>
          <rect x={x - 6} y={620} width={12} height={540} fill="#9eb3bd" />
        </g>
      ))}
      <rect x={600} y={640} width={400} height={510} fill="#bfe6f5" opacity={0.18} stroke="#9eb3bd" strokeWidth={8} />
      <path d="M 640 1120 L 760 660" stroke="#fff" strokeWidth={22} opacity={0.35} />
      <rect x={740} y={560} width={120} height={70} rx={8} fill="#2d4f6b" stroke={L} strokeWidth={SW} />
      <text x={800} y={612} fontFamily="DejaVu Sans" fontWeight={900} fontSize={44} fill="#fff" textAnchor="middle">3</text>
    </g>
  );
};

/* ---------------------------- Офіс адвоката ---------------------------- */
export const Office: React.FC<Part & { night?: boolean }> = ({ part, night = false }) => {
  if (part === "back")
    return (
      <g>
        <rect x={-800} y={-400} width={2700} height={1500} fill={night ? "#3a3440" : "#d9c7a8"} />
        <rect x={-800} y={1040} width={2700} height={30} fill={night ? "#2b2530" : "#a8916d"} />
        {/* вікно */}
        <rect x={660} y={240} width={420} height={620} fill={night ? "#121c30" : "#9fc3d6"} stroke={L} strokeWidth={SW} />
        {night
          ? [0, 1, 2, 3, 4, 5, 6, 7].map((i) => <rect key={i} x={690 + ((i * 71) % 360)} y={480 + ((i * 53) % 340)} width={18} height={26} fill="#ffcf7a" opacity={0.8} />)
          : [0, 1, 2, 3].map((i) => <rect key={i} x={690 + i * 95} y={560 - (i % 2) * 90} width={80} height={300} fill="#7d9cae" />)}
        <rect x={866} y={240} width={10} height={620} fill={L} />
        <rect x={660} y={540} width={420} height={10} fill={L} />
        {/* дипломи */}
        {[80, 300].map((x) => (
          <g key={x}>
            <rect x={x} y={330} width={170} height={130} fill="#f3eee2" stroke="#6b4c2a" strokeWidth={12} />
            <rect x={x + 30} y={370} width={110} height={8} fill="#9a8c72" />
            <circle cx={x + 85} cy={420} r={16} fill="#c4252d" />
          </g>
        ))}
        {/* стелаж */}
        <rect x={-520} y={180} width={460} height={860} fill="#6b4c2a" stroke={L} strokeWidth={SW} />
        {[0, 1, 2, 3].map((r) => (
          <g key={r}>
            <rect x={-500} y={380 + r * 200} width={420} height={14} fill="#4a321a" />
            {[0, 1, 2, 3, 4, 5, 6].map((b) => <rect key={b} x={-490 + b * 58} y={250 + r * 200 + (b % 3) * 10} width={48} height={130 - (b % 3) * 10} fill={["#8a2a2a", "#2c4a6c", "#c9a23c", "#3e5a3a"][(b + r) % 4]} stroke={L} strokeWidth={4} />)}
          </g>
        ))}
        <rect x={-800} y={1070} width={2700} height={1200} fill={night ? "#2e2820" : "#7a5b3e"} />
        {/* настільна лампа світить */}
        {night && <ellipse cx={420} cy={1180} rx={420} ry={200} fill="#ffcc7a" opacity={0.18} />}
      </g>
    );
  return (
    <g>
      {/* стіл */}
      <rect x={80} y={1280} width={920} height={60} fill="#8a5a34" stroke={L} strokeWidth={SW} />
      <rect x={120} y={1340} width={840} height={420} fill="#6b4426" stroke={L} strokeWidth={SW} />
      <rect x={160} y={1380} width={760} height={6} fill="#4a2e18" />
      {/* лампа */}
      <path d="M 820 1280 L 840 1120 L 900 1080" stroke={L} strokeWidth={14} fill="none" />
      <path d="M 860 1050 L 960 1080 L 930 1140 L 850 1120 Z" fill="#2f5a3a" stroke={L} strokeWidth={SW} />
      {/* папери */}
      <rect x={300} y={1258} width={200} height={26} fill="#f4efe3" stroke={L} strokeWidth={4} transform="rotate(-3 400 1270)" />
      <rect x={540} y={1250} width={150} height={30} rx={4} fill="#c4252d" stroke={L} strokeWidth={5} />
    </g>
  );
};

/* ---------------------------- Шпиталь ---------------------------- */
export const Hospital: React.FC<Part & { monitor?: string }> = ({ part, monitor = "16.03" }) => {
  const f = useCurrentFrame();
  if (part === "back")
    return (
      <g>
        <rect x={-800} y={-400} width={2700} height={1500} fill="#a9c7c4" />
        <rect x={-800} y={720} width={2700} height={380} fill="#8fb3ae" />
        <rect x={120} y={260} width={360} height={420} fill="#0f1d2e" stroke={L} strokeWidth={SW} />
        <circle cx={380} cy={350} r={36} fill="#e9eef2" opacity={0.9} />
        <rect x={296} y={260} width={8} height={420} fill={L} />
        {/* монітор */}
        <rect x={660} y={420} width={300} height={220} rx={14} fill="#0c1a1c" stroke={L} strokeWidth={SW} />
        <path d={`M 680 540 ${Array.from({ length: 14 }, (_, i) => `L ${690 + i * 19} ${540 - (((i + Math.floor(f / 3)) % 7) === 3 ? 70 : ((i + Math.floor(f / 3)) % 7) === 4 ? -30 : 0)}`).join(" ")}`} stroke="#57e0b0" strokeWidth={6} fill="none" />
        <text x={810} y={620} fontFamily="DejaVu Sans" fontWeight={900} fontSize={34} fill="#57e0b0" textAnchor="middle">{monitor}</text>
        {/* крапельниця */}
        <rect x={920} y={680} width={10} height={700} fill="#8a9a9c" />
        <rect x={880} y={690} width={90} height={130} rx={18} fill="#e8f4f8" stroke={L} strokeWidth={SW} opacity={0.9} />
        <rect x={-800} y={1100} width={2700} height={1200} fill="#6d8f8a" />
      </g>
    );
  return (
    <g>
      {/* ліжко */}
      <ellipse cx={130} cy={1230} rx={130} ry={50} fill="#f4f6f6" stroke={L} strokeWidth={SW} />
      <rect x={20} y={1260} width={900} height={70} rx={20} fill="#e9eef0" stroke={L} strokeWidth={SW} />
      <rect x={40} y={1330} width={860} height={60} fill="#b8c4c8" stroke={L} strokeWidth={SW} />
      <rect x={60} y={1390} width={20} height={250} fill="#8a9a9c" />
      <rect x={860} y={1390} width={20} height={250} fill="#8a9a9c" />
      <rect x={0} y={1120} width={30} height={300} rx={10} fill="#cfd8dc" stroke={L} strokeWidth={SW} />
    </g>
  );
};

/** Ковдра поверх людини, що лежить. */
export const Blanket: React.FC = () => (
  <path d="M 300 1180 Q 320 1110 420 1110 L 900 1120 Q 930 1200 900 1270 L 300 1270 Z" fill="#7fa6c4" stroke={L} strokeWidth={SW} />
);

/* ---------------------------- Архів суду ---------------------------- */
export const Archive: React.FC<Part> = ({ part }) => {
  if (part === "back")
    return (
      <g>
        <rect x={-800} y={-400} width={2700} height={1500} fill="#3a3326" />
        {[-640, -220, 200, 620, 1040, 1460].map((x, ci) => (
          <g key={x}>
            <rect x={x} y={120} width={380} height={980} fill="#4a3f2c" stroke={L} strokeWidth={SW} />
            {[0, 1, 2, 3, 4].map((r) => (
              <g key={r}>
                <rect x={x} y={300 + r * 190} width={380} height={16} fill="#2b2418" />
                {[0, 1, 2, 3, 4, 5].map((b) => <rect key={b} x={x + 14 + b * 60} y={160 + r * 190 + ((b + ci) % 3) * 12} width={52} height={140 - ((b + ci) % 3) * 12} fill={["#b39a6a", "#9c8456", "#c9b07c", "#8a7448"][(b + r + ci) % 4]} stroke={L} strokeWidth={4} />)}
              </g>
            ))}
          </g>
        ))}
        <rect x={-800} y={1100} width={2700} height={1200} fill="#2a241b" />
        <ellipse cx={540} cy={300} rx={300} ry={120} fill="#ffdc9a" opacity={0.12} />
      </g>
    );
  return (
    <g>
      <rect x={60} y={1300} width={960} height={50} fill="#5a4630" stroke={L} strokeWidth={SW} />
      <rect x={100} y={1350} width={30} height={380} fill="#3d2f20" />
      <rect x={950} y={1350} width={30} height={380} fill="#3d2f20" />
      {[0, 1, 2].map((i) => <rect key={i} x={160 + i * 40} y={1250 - i * 26} width={260} height={28} fill="#c9b07c" stroke={L} strokeWidth={4} />)}
    </g>
  );
};

/* ---------------------------- Під'їзд ---------------------------- */
export const Stairwell: React.FC<Part> = ({ part }) => {
  const f = useCurrentFrame();
  const flick = 0.75 + 0.25 * (Math.sin(f * 1.3) * Math.sin(f * 0.41) > 0.2 ? 0.2 : 1);
  if (part === "back")
    return (
      <g>
        <rect x={-800} y={-400} width={2700} height={1500} fill="#e8e1c9" />
        <rect x={-800} y={820} width={2700} height={300} fill="#4f7a5a" />
        <rect x={-800} y={814} width={2700} height={10} fill="#2e4a36" />
        {/* поштові скриньки */}
        <rect x={-560} y={640} width={360} height={240} fill="#5a6a7a" stroke={L} strokeWidth={SW} />
        {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={-540 + (i % 3) * 112} y={660 + Math.floor(i / 3) * 110} width={96} height={90} fill="#6f8090" stroke={L} strokeWidth={4} />)}
        {/* двері 41 */}
        <rect x={1180} y={360} width={420} height={760} fill="#5c4632" stroke={L} strokeWidth={SW} />
        <text x={1390} y={440} fontFamily="DejaVu Sans" fontWeight={900} fontSize={50} fill="#d8b77a" textAnchor="middle">41</text>
        {/* лампочка */}
        <rect x={536} y={-400} width={8} height={500} fill={L} />
        <circle cx={540} cy={120} r={40} fill="#fff2c8" opacity={flick} />
        <ellipse cx={540} cy={500} rx={700} ry={600} fill="#fff2c8" opacity={0.12 * flick} />
        <rect x={-800} y={1120} width={2700} height={1200} fill="#7a7055" />
        {[0, 1, 2, 3].map((i) => <rect key={i} x={-800} y={1160 + i * i * 40} width={2700} height={6} fill="#5f5741" />)}
      </g>
    );
  return null;
};

/* ---------------------------- Кухня Ірини ---------------------------- */
export const Kitchen: React.FC<Part & { window?: boolean }> = ({ part }) => {
  const f = useCurrentFrame();
  if (part === "back")
    return (
      <g>
        <rect x={-800} y={-400} width={2700} height={1500} fill="#d9c49c" />
        <rect x={-800} y={700} width={2700} height={400} fill="#efe6d2" />
        {Array.from({ length: 30 }, (_, i) => <rect key={i} x={-800 + i * 92} y={700} width={4} height={400} fill="#cfc3a8" />)}
        {[0, 1, 2, 3].map((i) => <rect key={i} x={-800} y={700 + i * 100} width={2700} height={4} fill="#cfc3a8" />)}
        {/* вікно на вулицю */}
        <rect x={640} y={230} width={420} height={560} fill="#0a1220" stroke={L} strokeWidth={SW} />
        <circle cx={900} cy={330} r={18} fill="#ffe3a0" />
        <ellipse cx={900} cy={420} rx={90} ry={160} fill="#ffd780" opacity={0.15} />
        <rect x={846} y={230} width={8} height={560} fill={L} />
        <rect x={630} y={780} width={440} height={24} fill="#efe6d2" stroke={L} strokeWidth={5} />
        {/* холодильник */}
        <rect x={-460} y={300} width={360} height={820} rx={30} fill="#eef0ef" stroke={L} strokeWidth={SW} />
        <rect x={-460} y={620} width={360} height={8} fill={L} />
        <rect x={-150} y={420} width={16} height={140} rx={6} fill="#999" />
        {/* лампа */}
        <rect x={536} y={-400} width={6} height={560} fill={L} />
        <path d="M 440 160 L 640 160 L 600 100 L 480 100 Z" fill="#e2b25a" stroke={L} strokeWidth={SW} />
        <ellipse cx={540} cy={700} rx={600} ry={560} fill="#ffcc7a" opacity={0.12 + Math.sin(f / 30) * 0.01} />
        <rect x={-800} y={1100} width={2700} height={1200} fill="#6a5038" />
      </g>
    );
  return (
    <g>
      <rect x={-60} y={1320} width={1200} height={40} fill="#c9d9e0" stroke={L} strokeWidth={SW} />
      {Array.from({ length: 13 }, (_, i) => <rect key={i} x={-60 + i * 92} y={1322} width={40} height={36} fill="#e8eef0" />)}
      <rect x={0} y={1360} width={1080} height={400} fill="#5b4030" stroke={L} strokeWidth={SW} />
      <rect x={180} y={1250} width={90} height={80} rx={10} fill="#e9e4da" stroke={L} strokeWidth={5} />
      <path d="M 270 1270 Q 300 1290 270 1310" stroke={L} strokeWidth={6} fill="none" />
    </g>
  );
};

/* ---------------------------- Темрява / нуар ---------------------------- */
export const Void: React.FC<{ color?: string }> = ({ color = "#121820" }) => (
  <g>
    <rect x={-800} y={-400} width={2700} height={2800} fill={color} />
    <ellipse cx={540} cy={900} rx={700} ry={800} fill="#2a3a4a" opacity={0.4} />
  </g>
);
