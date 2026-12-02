"use client";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Environment, Lightformer } from "@react-three/drei";

/* ── Shared materials (created once, reused by every scene) ─────────────── */
export const mats = {
  mask: new THREE.MeshStandardMaterial({ color: "#0E0E0E", roughness: 0.55, metalness: 0.25 }),
  substrate: new THREE.MeshStandardMaterial({ color: "#1C1C1C", roughness: 0.6, metalness: 0.2 }),
  metal: new THREE.MeshStandardMaterial({ color: "#E0E0E0", roughness: 0.22, metalness: 0.8 }),
  brushed: new THREE.MeshStandardMaterial({ color: "#C4C4C4", roughness: 0.32, metalness: 0.65 }),
  darkMetal: new THREE.MeshStandardMaterial({ color: "#2E2E2E", roughness: 0.35, metalness: 0.9 }),
  ic: new THREE.MeshStandardMaterial({ color: "#0d0f13", roughness: 0.42, metalness: 0.15 }),
  plastic: new THREE.MeshStandardMaterial({ color: "#1A1A1A", roughness: 0.7, metalness: 0.05 }),
  gold: new THREE.MeshStandardMaterial({ color: "#CFCFCF", roughness: 0.25, metalness: 1 }),
  copper: new THREE.MeshStandardMaterial({ color: "#BDBDBD", roughness: 0.3, metalness: 1 }),
  ceramic: new THREE.MeshStandardMaterial({ color: "#8C8C8C", roughness: 0.5, metalness: 0.1 }),
  sleeve: new THREE.MeshStandardMaterial({ color: "#262626", roughness: 0.45, metalness: 0.3 }),
  glow: new THREE.MeshStandardMaterial({ color: "#D4D4D4", emissive: "#D4D4D4", emissiveIntensity: 2.2, toneMapped: false }),
  rim: new THREE.MeshStandardMaterial({ color: "#F5F5F5", emissive: "#F5F5F5", emissiveIntensity: 0.9, toneMapped: false }),
  accentMetal: new THREE.MeshStandardMaterial({ color: "#F5F5F5", roughness: 0.3, metalness: 0.8, emissive: "#444444", emissiveIntensity: 0.4 }),
  blade: new THREE.MeshStandardMaterial({ color: "#1b1a19", roughness: 0.5, metalness: 0.2, side: THREE.DoubleSide }),
  piGreen: new THREE.MeshStandardMaterial({ color: "#0C0C0C", roughness: 0.42, metalness: 0.25 }),
  aluminium: new THREE.MeshStandardMaterial({ color: "#E0E0E0", roughness: 0.3, metalness: 0.6 }),
  hole: new THREE.MeshStandardMaterial({ color: "#050505", roughness: 0.9 }),
  whitePlastic: new THREE.MeshStandardMaterial({ color: "#E6E6E6", roughness: 0.6 }),
  glowBlue: new THREE.MeshStandardMaterial({ color: "#3A3A3A", emissive: "#DADADA", emissiveIntensity: 0.55 }),
};

/* ── Deterministic PRNG so layouts are identical on every load ───────────── */
export function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ── Studio lighting: local Lightformers, no network HDR downloads ───────── */
export function StudioLights({ intensity = 1, shadows = false }: { intensity?: number; shadows?: boolean }) {
  return (
    <>
      <ambientLight intensity={0.18 * intensity} />
      <directionalLight
        position={[6, 10, 4]}
        intensity={1.6 * intensity}
        color="#F5F5F5"
        castShadow={shadows}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-10}
        shadow-camera-right={10}
        shadow-camera-top={10}
        shadow-camera-bottom={-10}
      />
      <pointLight position={[-6, 3, -4]} intensity={18 * intensity} color="#F5F5F5" distance={20} />
      <pointLight position={[6, 2, 6]} intensity={10 * intensity} color="#D4D4D4" distance={18} />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={2.2} position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[12, 4, 1]} color="#FFFFFF" />
        <Lightformer form="rect" intensity={1.2} position={[-6, 2, 2]} rotation-y={Math.PI / 2} scale={[8, 2, 1]} color="#F5F5F5" />
        <Lightformer form="rect" intensity={1} position={[6, 2, -2]} rotation-y={-Math.PI / 2} scale={[8, 2, 1]} color="#D4D4D4" />
        <Lightformer form="ring" intensity={0.8} position={[0, 2, 8]} scale={3} color="#ffffff" />
      </Environment>
    </>
  );
}

/* ── Leaded IC package (QFP / SOIC) with instanced legs ──────────────────── */
export function ICPackage({
  size = [1, 0.12, 1],
  legsPerSide = 8,
  sides = 4,
  position,
  rotation,
}: {
  size?: [number, number, number];
  legsPerSide?: number;
  sides?: 2 | 4;
  position?: [number, number, number];
  rotation?: [number, number, number];
}) {
  const [w, h, d] = size;
  const legs = useMemo(() => {
    const out: [number, number, number, number][] = [];
    const legLen = 0.09;
    for (let i = 0; i < legsPerSide; i++) {
      const tx = -w / 2 + ((i + 0.5) / legsPerSide) * w;
      const tz = -d / 2 + ((i + 0.5) / legsPerSide) * d;
      out.push([tx, 0, d / 2 + legLen / 2, 0], [tx, 0, -d / 2 - legLen / 2, 0]);
      if (sides === 4) out.push([w / 2 + legLen / 2, 0, tz, 1], [-w / 2 - legLen / 2, 0, tz, 1]);
    }
    return out;
  }, [w, d, legsPerSide, sides]);

  const legW = Math.min(w, d) / legsPerSide / 2.4;
  return (
    <group position={position} rotation={rotation}>
      <mesh material={mats.ic} position={[0, h / 2 + 0.02, 0]} castShadow>
        <boxGeometry args={[w, h, d]} />
      </mesh>
      {/* pin-1 dot */}
      <mesh material={mats.darkMetal} position={[-w / 2 + 0.12, h + 0.021, -d / 2 + 0.12]} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[0.035, 16]} />
      </mesh>
      {legs.map(([x, , z, r], i) => (
        <mesh key={i} material={mats.brushed} position={[x, 0.03, z]} rotation-y={r ? Math.PI / 2 : 0}>
          <boxGeometry args={[legW, 0.025, 0.1]} />
        </mesh>
      ))}
    </group>
  );
}

/* ── Processor: substrate + gold pads + metal heat spreader ──────────────── */
export function Processor({ scale = 1, glow = true }: { scale?: number; glow?: boolean }) {
  const pads = useMemo(() => {
    const p: [number, number][] = [];
    const n = 11;
    for (let i = 0; i < n; i++) {
      const t = -1.3 + (i / (n - 1)) * 2.6;
      p.push([t, 1.42], [t, -1.42], [1.42, t], [-1.42, t]);
    }
    return p;
  }, []);
  const smd = useMemo(() => {
    const r = rng(7);
    return Array.from({ length: 14 }, () => [(r() - 0.5) * 2.4, (r() > 0.5 ? 1 : -1) * (1.2 + r() * 0.12)] as [number, number]);
  }, []);

  return (
    <group scale={scale}>
      {/* socket frame */}
      <mesh material={mats.darkMetal} position={[0, 0.04, 0]} receiveShadow>
        <boxGeometry args={[3.5, 0.08, 3.5]} />
      </mesh>
      <mesh material={mats.substrate} position={[0, 0.12, 0]} castShadow receiveShadow>
        <boxGeometry args={[3, 0.08, 3]} />
      </mesh>
      {pads.map(([x, z], i) => (
        <mesh key={i} material={mats.gold} position={[x, 0.165, z]}>
          <boxGeometry args={[0.08, 0.01, 0.08]} />
        </mesh>
      ))}
      {smd.map(([x, z], i) => (
        <mesh key={`s${i}`} material={mats.ceramic} position={[x, 0.18, z]}>
          <boxGeometry args={[0.09, 0.04, 0.05]} />
        </mesh>
      ))}
      {/* integrated heat spreader */}
      <mesh material={mats.metal} position={[0, 0.27, 0]} castShadow>
        <boxGeometry args={[2.3, 0.2, 2.3]} />
      </mesh>
      <mesh material={mats.brushed} position={[0, 0.375, 0]}>
        <boxGeometry args={[2.05, 0.012, 2.05]} />
      </mesh>
      {glow && (
        // thin rim of light between socket and substrate
        <mesh material={mats.rim} position={[0, 0.085, 0]}>
          <boxGeometry args={[3.06, 0.012, 3.06]} />
        </mesh>
      )}
    </group>
  );
}

/* ── Electrolytic capacitor ──────────────────────────────────────────────── */
export function Capacitor({ position, r = 0.18, h = 0.5 }: { position: [number, number, number]; r?: number; h?: number }) {
  return (
    <group position={position}>
      <mesh material={mats.sleeve} position={[0, h / 2, 0]} castShadow>
        <cylinderGeometry args={[r, r, h, 28]} />
      </mesh>
      <mesh material={mats.metal} position={[0, h + 0.005, 0]}>
        <cylinderGeometry args={[r * 0.96, r * 0.96, 0.012, 28]} />
      </mesh>
      <mesh material={mats.darkMetal} position={[0, h + 0.013, 0]} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[r * 0.2, r * 0.26, 3]} />
      </mesh>
    </group>
  );
}

/* ── Power inductor / choke ──────────────────────────────────────────────── */
export function Choke({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh material={mats.darkMetal} position={[0, 0.2, 0]} castShadow>
        <boxGeometry args={[0.5, 0.4, 0.5]} />
      </mesh>
      <mesh material={mats.brushed} position={[0, 0.405, 0]}>
        <boxGeometry args={[0.42, 0.01, 0.42]} />
      </mesh>
    </group>
  );
}

/* ── Finned heatsink ─────────────────────────────────────────────────────── */
export function Heatsink({ position, w = 2, d = 0.8, fins = 9, h = 0.5 }: { position: [number, number, number]; w?: number; d?: number; fins?: number; h?: number }) {
  return (
    <group position={position}>
      <mesh material={mats.brushed} position={[0, 0.06, 0]} castShadow>
        <boxGeometry args={[w, 0.12, d]} />
      </mesh>
      {Array.from({ length: fins }).map((_, i) => (
        <mesh key={i} material={mats.brushed} position={[-w / 2 + (i + 0.5) * (w / fins), 0.12 + h / 2, 0]} castShadow>
          <boxGeometry args={[0.05, h, d]} />
        </mesh>
      ))}
    </group>
  );
}

/* ── Axial fan with spinning blades (axis = local Y) ─────────────────────── */
export function Fan({
  size = 1,
  speed = 9,
  blades = 7,
  position,
  rotation,
  frame = true,
}: {
  size?: number;
  speed?: number;
  blades?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  frame?: boolean;
}) {
  const rotor = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (rotor.current) rotor.current.rotation.y += Math.min(dt, 0.05) * speed;
  });
  const r = size / 2;
  return (
    <group position={position} rotation={rotation}>
      {frame && (
        <>
          {[
            [0, r - 0.04, size, 0.08],
            [0, -r + 0.04, size, 0.08],
          ].map(([x, z, w, d], i) => (
            <mesh key={i} material={mats.plastic} position={[x, 0, z]}>
              <boxGeometry args={[w, size * 0.18, d]} />
            </mesh>
          ))}
          {[r - 0.04, -r + 0.04].map((x, i) => (
            <mesh key={`s${i}`} material={mats.plastic} position={[x, 0, 0]}>
              <boxGeometry args={[0.08, size * 0.18, size]} />
            </mesh>
          ))}
          <mesh material={mats.plastic} rotation-x={Math.PI / 2}>
            <torusGeometry args={[r * 0.93, size * 0.03, 8, 48]} />
          </mesh>
        </>
      )}
      <group ref={rotor}>
        <mesh material={mats.darkMetal}>
          <cylinderGeometry args={[r * 0.3, r * 0.3, size * 0.16, 32]} />
        </mesh>
        <mesh material={mats.accentMetal} position={[0, size * 0.081, 0]}>
          <cylinderGeometry args={[r * 0.18, r * 0.18, 0.01, 32]} />
        </mesh>
        {Array.from({ length: blades }).map((_, i) => (
          <group key={i} rotation-y={(i / blades) * Math.PI * 2}>
            <mesh material={mats.blade} position={[r * 0.58, 0, 0]} rotation-x={0.5}>
              <boxGeometry args={[r * 0.62, 0.015, r * 0.36]} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}
