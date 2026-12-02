"use client";
import { Canvas, useFrame } from "@react-three/fiber";
import { PerformanceMonitor, ContactShadows } from "@react-three/drei";
import { useLayoutEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { CurrentTraces } from "./current";
import { Processor, Capacitor, Choke, Heatsink, ICPackage, Fan, StudioLights, mats, rng } from "./parts";

type Pt = [number, number, number];
const Y = 0.061; // top surface of the board

/** Build PCB-style traces: straight out, 45° bend, straight again. */
function useTraces() {
  return useMemo(() => {
    const r = rng(42);
    const traces: { pts: Pt[]; pulse: boolean; speed: number }[] = [];
    const sides: [number, number][] = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    sides.forEach(([dx, dz], s) => {
      const n = 11;
      for (let i = 0; i < n; i++) {
        const t = -1.25 + (i / (n - 1)) * 2.5;
        const sx = dx !== 0 ? dx * 1.8 : t;
        const sz = dz !== 0 ? dz * 1.8 : t;
        const l1 = 0.4 + r() * 1.4;
        const bend = (r() > 0.5 ? 1 : -1) * (0.3 + r() * 1.2);
        const l2 = 0.8 + r() * 3.2;
        const a: Pt = [sx, Y, sz];
        const b: Pt = [sx + dx * l1, Y, sz + dz * l1];
        // 45° diagonal: move along the bend axis while still travelling outward
        const c: Pt = [b[0] + dx * Math.abs(bend) + (dz !== 0 ? bend : 0), Y, b[2] + dz * Math.abs(bend) + (dx !== 0 ? bend : 0)];
        const d: Pt = [c[0] + dx * l2, Y, c[2] + dz * l2];
        // clip to board bounds
        d[0] = THREE.MathUtils.clamp(d[0], -6.8, 6.8);
        d[2] = THREE.MathUtils.clamp(d[2], -4.3, 4.3);
        traces.push({ pts: [a, b, c, d], pulse: (i + s) % 3 === 0, speed: 0.6 + r() * 0.9 });
      }
    });
    // Parallel memory bus to the DIMM slots
    for (let i = 0; i < 9; i++) {
      const z = -1.1 + i * 0.27;
      traces.push({ pts: [[1.8, Y, z], [3.1, Y, z], [3.6, Y, z * 1.4], [4.2, Y, z * 1.4]], pulse: i % 2 === 0, speed: 1.4 });
    }
    return traces;
  }, []);
}


function SMDField() {
  const ref = useRef<THREE.InstancedMesh>(null);
  const count = 160;
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    const r = rng(9);
    const o = new THREE.Object3D();
    for (let i = 0; i < count; i++) {
      let x = 0, z = 0;
      do {
        x = (r() - 0.5) * 13;
        z = (r() - 0.5) * 8.4;
      } while (Math.abs(x) < 2.2 && Math.abs(z) < 2.2);
      o.position.set(x, Y + 0.02, z);
      o.rotation.y = r() > 0.5 ? 0 : Math.PI / 2;
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  }, []);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]} material={mats.ceramic}>
      <boxGeometry args={[0.12, 0.04, 0.06]} />
    </instancedMesh>
  );
}

function DIMM({ x }: { x: number }) {
  return (
    <group position={[x, Y, 0]}>
      <mesh material={mats.plastic} position={[0, 0.12, 0]} castShadow>
        <boxGeometry args={[0.32, 0.24, 6.2]} />
      </mesh>
      {/* module with brushed heatspreaders on both sides */}
      <mesh material={mats.mask} position={[0, 0.85, 0]} castShadow>
        <boxGeometry args={[0.06, 1.3, 5.8]} />
      </mesh>
      {[-0.06, 0.06].map((o) => (
        <mesh key={o} material={mats.brushed} position={[o, 0.9, 0]} castShadow>
          <boxGeometry args={[0.04, 1.25, 5.7]} />
        </mesh>
      ))}
      <mesh material={mats.glowBlue} position={[0, 1.55, 0]}>
        <boxGeometry args={[0.1, 0.05, 5.6]} />
      </mesh>
    </group>
  );
}

/* Tower CPU cooler: copper base + heat pipes, aluminium fin stack, front fan */
function TowerCooler() {
  return (
    <group position={[0, Y + 0.38, 0]}>
      <mesh material={mats.copper} position={[0, 0.09, 0]} castShadow>
        <boxGeometry args={[1.9, 0.18, 1.9]} />
      </mesh>
      {[-0.5, -0.17, 0.17, 0.5].map((x) => (
        <mesh key={x} material={mats.copper} position={[x, 1.85, 0]} castShadow>
          <cylinderGeometry args={[0.08, 0.08, 3.4, 16]} />
        </mesh>
      ))}
      {Array.from({ length: 32 }).map((_, i) => (
        <mesh key={i} material={mats.aluminium} position={[0, 0.95 + i * 0.085, 0]} castShadow>
          <boxGeometry args={[2.5, 0.025, 1.3]} />
        </mesh>
      ))}
      <mesh material={mats.brushed} position={[0, 3.6, 0]} castShadow>
        <boxGeometry args={[2.55, 0.12, 1.38]} />
      </mesh>
      <mesh material={mats.accentMetal} position={[0, 3.665, 0]}>
        <boxGeometry args={[2.2, 0.012, 0.12]} />
      </mesh>
      <Fan size={2.3} speed={10} position={[0, 2.25, 0.78]} rotation={[Math.PI / 2, 0, 0]} />
    </group>
  );
}

/* Graphics card standing in the PCIe slot, fans facing the viewer */
function GPU() {
  const z = -3.9;
  return (
    <group position={[0.4, Y, z]}>
      <mesh material={mats.plastic} position={[-0.2, 0.15, 0]} castShadow>
        <boxGeometry args={[6.4, 0.3, 0.3]} />
      </mesh>
      <mesh material={mats.substrate} position={[0, 1.3, 0]} castShadow>
        <boxGeometry args={[6.8, 1.9, 0.08]} />
      </mesh>
      <mesh material={mats.brushed} position={[0, 1.3, -0.07]}>
        <boxGeometry args={[6.9, 1.95, 0.04]} />
      </mesh>
      <mesh material={mats.plastic} position={[0, 1.3, 0.33]} castShadow>
        <boxGeometry args={[7.0, 2.0, 0.55]} />
      </mesh>
      <mesh material={mats.glowBlue} position={[0, 2.31, 0.33]}>
        <boxGeometry args={[6.6, 0.03, 0.4]} />
      </mesh>
      <mesh material={mats.brushed} position={[-3.55, 1.3, 0.2]}>
        <boxGeometry args={[0.06, 2.2, 0.8]} />
      </mesh>
      {[-1.4, 0.4, 2.2].map((x) => (
        <Fan key={x} size={1.6} speed={12} frame={false} position={[x, 1.3, 0.62]} rotation={[Math.PI / 2, 0, 0]} />
      ))}
    </group>
  );
}

/** The motherboard itself — reusable in any scene. */
export function MotherboardModel({ animate = true, rich = true }: { animate?: boolean; rich?: boolean }) {
  const traces = useTraces();
  const flow = useMemo(() => traces.map((t, i) => ({ pts: t.pts.map(([x, , z]) => [x, z] as [number, number]), speed: (i % 2 ? -1 : 1) * t.speed })), [traces]);
  return (
    <group>
      <mesh material={mats.mask} receiveShadow>
        <boxGeometry args={[14, 0.12, 9]} />
      </mesh>
      <mesh material={mats.brushed} position={[0, -0.001, 0]}>
        <boxGeometry args={[14.04, 0.1, 9.04]} />
      </mesh>
      {[[-6.6, -4.1], [6.6, -4.1], [-6.6, 4.1], [6.6, 4.1], [0, 4.1]].map(([x, z], i) => (
        <mesh key={i} material={mats.gold} position={[x, Y + 0.002, z]} rotation-x={-Math.PI / 2}>
          <ringGeometry args={[0.12, 0.22, 32]} />
        </mesh>
      ))}

      <CurrentTraces traces={flow} y={Y + 0.003} width={0.06} spacing={2.4} active={animate} />

      <group position={[0, Y, 0]}>
        <Processor />
      </group>
      {rich && <TowerCooler />}

      <DIMM x={4.4} />
      <DIMM x={5.1} />

      {[-1.6, -0.8, 0, 0.8, 1.6].map((z, i) => (
        <Choke key={i} position={[-2.9, Y, z]} />
      ))}
      {[-1.6, -0.8, 0, 0.8, 1.6].map((z, i) => (
        <Capacitor key={i} position={[-3.6, Y, z]} />
      ))}
      <Heatsink position={[-2.9, Y, -2.7]} w={2.6} d={0.9} fins={12} />

      <ICPackage position={[-4.8, Y, 2.6]} size={[1.3, 0.12, 1.3]} legsPerSide={10} />
      <ICPackage position={[-5.6, Y, -1.6]} size={[0.7, 0.1, 0.45]} legsPerSide={5} sides={2} />
      <ICPackage position={[2.6, Y, 3.1]} size={[0.8, 0.1, 0.8]} legsPerSide={7} />
      <ICPackage position={[-2, Y, 3.2]} size={[0.55, 0.1, 0.35]} legsPerSide={4} sides={2} />
      <Heatsink position={[-4.8, Y + 0.12, 2.6]} w={1.2} d={1.2} fins={7} h={0.3} />

      {/* M.2 SSD */}
      <group position={[-0.3, Y, 2.5]}>
        <mesh material={mats.substrate} position={[0, 0.05, 0]} castShadow>
          <boxGeometry args={[3.2, 0.04, 0.8]} />
        </mesh>
        {[-0.9, 0, 0.9].map((x, i) => (
          <mesh key={i} material={mats.ic} position={[x, 0.1, 0]}>
            <boxGeometry args={[0.7, 0.06, 0.6]} />
          </mesh>
        ))}
      </group>

      {rich ? <GPU /> : (
        <mesh material={mats.plastic} position={[0.2, Y + 0.15, -3.9]} castShadow>
          <boxGeometry args={[6.4, 0.3, 0.3]} />
        </mesh>
      )}

      {/* rear I/O block */}
      <mesh material={mats.brushed} position={[-6.2, Y + 0.45, -3]} castShadow>
        <boxGeometry args={[0.9, 0.9, 2.2]} />
      </mesh>
      {/* 24-pin ATX power connector */}
      <mesh material={mats.plastic} position={[6.4, Y + 0.25, 1.5]} castShadow>
        <boxGeometry args={[0.5, 0.5, 2.2]} />
      </mesh>

      <SMDField />
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} material={i % 2 ? mats.glowBlue : mats.glow} position={[5.9 - i * 0.25, Y + 0.03, -4.3]}>
          <boxGeometry args={[0.1, 0.05, 0.06]} />
        </mesh>
      ))}
    </group>
  );
}

/* About-section showcase: slow turntable + cursor orbit */
function Turntable({ animate }: { animate: boolean }) {
  const g = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!g.current) return;
    const t = animate ? state.clock.elapsedTime : 0;
    const px = animate ? state.pointer.x : 0;
    const py = animate ? state.pointer.y : 0;
    g.current.rotation.y = THREE.MathUtils.lerp(g.current.rotation.y, -0.7 + Math.sin(t * 0.22) * 0.45 + px * 0.6, 0.05);
    g.current.rotation.x = THREE.MathUtils.lerp(g.current.rotation.x, -py * 0.15, 0.05);
  });
  return (
    <group ref={g} scale={0.56} position={[0, -0.9, 0]}>
      <MotherboardModel animate={animate} rich />
    </group>
  );
}

export default function MotherboardScene({ active, animate = true }: { active: boolean; animate?: boolean }) {
  const [dpr, setDpr] = useState(1.5);
  const [hq, setHq] = useState(true);
  return (
    <Canvas
      dpr={dpr}
      shadows={hq}
      frameloop={active ? "always" : "never"}
      camera={{ fov: 34, near: 0.1, far: 100, position: [0, 9, 12.5] }}
      onCreated={({ camera }) => camera.lookAt(0, 0.4, 0)}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      aria-hidden
    >
      <PerformanceMonitor
        onDecline={() => {
          setDpr(1);
          setHq(false);
        }}
      />
      <StudioLights shadows={hq} />
      <spotLight position={[-4, 10, 6]} angle={0.6} penumbra={0.8} intensity={50} color="#FFFFFF" castShadow={hq} />
      <Turntable animate={animate} />
      {hq && <ContactShadows position={[0, -0.7, 0]} opacity={0.6} scale={20} blur={2.4} far={4} />}
    </Canvas>
  );
}
