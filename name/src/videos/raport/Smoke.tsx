import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { useCurrentFrame } from "remotion";
export const Smoke: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <ThreeCanvas width={540} height={960} camera={{ fov: 40, position: [0, 0, 5] }}>
      <ambientLight intensity={0.4} />
      <directionalLight position={[2, 3, 4]} />
      <mesh rotation={[f / 20, f / 30, 0]}><boxGeometry args={[1, 1, 1]} /><meshLambertMaterial color="#C9783A" /></mesh>
    </ThreeCanvas>
  );
};
