"use client";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import { useRef } from "react";
import * as THREE from "three";
import { Processor, StudioLights } from "./parts";

function Spinner({ highlight }: { highlight: string | null }) {
  const g = useRef<THREE.Group>(null);
  const light = useRef<THREE.PointLight>(null);
  useFrame((state, dt) => {
    if (!g.current) return;
    g.current.rotation.y += dt * 0.25;
    g.current.rotation.x = THREE.MathUtils.lerp(g.current.rotation.x, 0.55 + state.pointer.y * 0.15, 0.05);
    if (light.current) {
      light.current.color.lerp(new THREE.Color(highlight ?? "#F5F5F5"), 0.08);
      light.current.intensity = THREE.MathUtils.lerp(light.current.intensity, highlight ? 30 : 14, 0.08);
    }
  });
  return (
    <>
      <pointLight ref={light} position={[0, 2.5, 0]} distance={8} intensity={14} />
      <Float speed={1.6} rotationIntensity={0.15} floatIntensity={0.4}>
        <group ref={g}>
          <Processor scale={0.9} />
        </group>
      </Float>
    </>
  );
}

export default function ProcessorScene({ highlight, active }: { highlight: string | null; active: boolean }) {
  return (
    <Canvas dpr={[1, 1.75]} frameloop={active ? "always" : "never"} camera={{ fov: 30, position: [0, 6.5, 9.5] }} onCreated={({ camera }) => camera.lookAt(0, 0, 0)} gl={{ alpha: true, antialias: true }} aria-hidden>
      <StudioLights intensity={0.9} />
      <Spinner highlight={highlight} />
    </Canvas>
  );
}
