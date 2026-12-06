// Character turnaround sheet: the consistency reference for every shot (series bible §2).
import React, { useEffect, useRef } from "react";
import { AbsoluteFill } from "remotion";
import { Pen, bodyFront, Expr } from "./toon";
import { CAST, SEED, CastKey } from "./palette";

const ROWS: { k: CastKey; expr: Expr; left?: "temple"; right?: "phone" | "ear" | "paper" }[] = [
  { k: "ANDRIY", expr: "neutral" }, { k: "ANDRIY", expr: "pained", left: "temple" }, { k: "ANDRIY_HOME", expr: "smile", right: "phone" },
  { k: "TARAS", expr: "smile" }, { k: "SVITLANA", expr: "nervous", right: "paper" }, { k: "HNATIUK", expr: "stern" },
  { k: "LYSENKO", expr: "stern" }, { k: "OLYA", expr: "smile_closed" }, { k: "MARYNA", expr: "neutral", right: "ear" }, { k: "MEDIC", expr: "neutral" },
];

export const CastSheet: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const g = ref.current!.getContext("2d")!;
    g.fillStyle = "#13233A"; g.fillRect(0, 0, 1080, 1920);
    ROWS.forEach((r, i) => {
      g.save();
      g.translate((i % 3) * 360, Math.floor(i / 3) * 480);
      g.scale(0.6, 0.48);
      bodyFront(new Pen(g), CAST[r.k], { mode: "stand", expr: r.expr, seed: SEED[r.k], left: r.left, right: r.right, facing: 0 });
      g.restore();
    });
  }, []);
  return <AbsoluteFill><canvas ref={ref} width={1080} height={1920} /></AbsoluteFill>;
};
