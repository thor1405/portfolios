"use client";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { OrbitControls, Edges, PerformanceMonitor } from "@react-three/drei";
import { useLayoutEffect, useMemo, useRef, useState, useImperativeHandle, type Ref } from "react";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { ICPackage, StudioLights, mats } from "./parts";
import { CurrentTraces, ChipCore } from "./current";
import { BOARD, components, topTraces, bottomTraces, vias, mountingHoles, type V2, type PcbComponent } from "./pcbModel";

export type PcbViewApi = { zoom: (f: number) => void; reset: () => void; flip: () => void };

export type PcbSceneProps = {
  showTop: boolean;
  showBottom: boolean;
  exploded: boolean;
  signals: boolean;
  autoRotate: boolean;
  selected: string | null;
  onSelect: (id: string | null) => void;
  apiRef: Ref<PcbViewApi>;
  active: boolean;
};

const T = BOARD.thickness / 2;
const TRACE_W = 0.045;

/* Copper traces as instanced boxes (one instance per segment). */
function CopperLayer({ traces, y, material }: { traces: V2[][]; y: number; material: THREE.Material }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const segs = useMemo(() => traces.flatMap((p) => p.slice(1).map((b, i) => [p[i], b] as [V2, V2])), [traces]);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    const o = new THREE.Object3D();
    segs.forEach(([a, b], i) => {
      const dx = b[0] - a[0];
      const dz = b[1] - a[1];
      const len = Math.hypot(dx, dz);
      o.position.set((a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2);
      o.rotation.set(0, -Math.atan2(dz, dx), 0);
      o.scale.set(len + TRACE_W, 1, 1);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  }, [segs, y]);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, segs.length]} material={material}>
      <boxGeometry args={[1, 0.01, TRACE_W]} />
    </instancedMesh>
  );
}

function Part({ c, selected, onSelect, flow }: { c: PcbComponent; selected: boolean; onSelect: (id: string | null) => void; flow: boolean }) {
  const [hover, setHover] = useState(false);
  const bounds: [number, number, number] =
    c.kind === "qfp" ? [1.35, 0.25, 1.35]
    : c.kind === "header" ? [2.5, 0.5, 0.35]
    : c.kind === "usb" ? [0.75, 0.32, 0.6]
    : c.kind === "sot" ? [0.6, 0.25, 0.55]
    : c.kind === "crystal" ? [0.5, 0.22, 0.28]
    : c.kind === "switch" ? [0.5, 0.3, 0.5]
    : [0.24, 0.14, 0.16];

  const over = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setHover(true);
    document.body.style.cursor = "pointer";
  };
  const out = () => {
    setHover(false);
    document.body.style.cursor = "";
  };
  const click = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onSelect(selected ? null : c.id);
  };

  return (
    <group position={[c.pos[0], 0, c.pos[1]]} rotation-y={c.rot ?? 0}>
      <group onPointerOver={over} onPointerOut={out} onClick={click}>
        {c.kind === "qfp" && (
          <group>
            <ICPackage size={[1.0, 0.12, 1.0]} legsPerSide={12} />
            <ChipCore size={0.92} y={0.146} lines={12} active={flow} intensity={flow ? 1 : 0.25} />
          </group>
        )}
        {c.kind === "sot" && (
          <group>
            <ICPackage size={[0.4, 0.1, 0.32]} legsPerSide={3} sides={2} />
            <mesh material={mats.brushed} position={[0, 0.02, -0.26]}>
              <boxGeometry args={[0.3, 0.02, 0.12]} />
            </mesh>
          </group>
        )}
        {c.kind === "usb" && (
          <mesh material={mats.metal} position={[0, 0.14, 0]} castShadow>
            <boxGeometry args={[0.7, 0.26, 0.55]} />
          </mesh>
        )}
        {c.kind === "crystal" && (
          <mesh material={mats.metal} position={[0, 0.08, 0]} castShadow>
            <capsuleGeometry args={[0.1, 0.25, 6, 16]} />
          </mesh>
        )}
        {(c.kind === "cap" || c.kind === "res") && (
          <group>
            <mesh material={c.kind === "cap" ? mats.ceramic : mats.ic} position={[0, 0.04, 0]}>
              <boxGeometry args={[0.14, 0.07, 0.09]} />
            </mesh>
            {[-0.08, 0.08].map((x) => (
              <mesh key={x} material={mats.brushed} position={[x, 0.04, 0]}>
                <boxGeometry args={[0.03, 0.075, 0.095]} />
              </mesh>
            ))}
          </group>
        )}
        {c.kind === "led" && (
          <group>
            <mesh material={mats.plastic} position={[0, 0.03, 0]}>
              <boxGeometry args={[0.16, 0.05, 0.1]} />
            </mesh>
            <mesh material={mats.glow} position={[0, 0.07, 0]}>
              <boxGeometry args={[0.1, 0.03, 0.07]} />
            </mesh>
          </group>
        )}
        {c.kind === "switch" && (
          <group>
            <mesh material={mats.darkMetal} position={[0, 0.06, 0]} castShadow>
              <boxGeometry args={[0.45, 0.12, 0.45]} />
            </mesh>
            <mesh material={mats.plastic} position={[0, 0.16, 0]}>
              <cylinderGeometry args={[0.12, 0.12, 0.1, 24]} />
            </mesh>
          </group>
        )}
        {c.kind === "header" && (
          <group>
            <mesh material={mats.plastic} position={[0, 0.06, 0]} castShadow>
              <boxGeometry args={[2.4, 0.12, 0.25]} />
            </mesh>
            {Array.from({ length: 8 }).map((_, i) => (
              <mesh key={i} material={mats.gold} position={[-1.05 + i * 0.3, 0.27, 0]}>
                <boxGeometry args={[0.06, 0.42, 0.06]} />
              </mesh>
            ))}
          </group>
        )}
        {/* invisible hit box makes small parts easy to hover */}
        <mesh position={[0, bounds[1] / 2, 0]} visible={false}>
          <boxGeometry args={bounds} />
        </mesh>
      </group>
      {(hover || selected) && (
        <mesh position={[0, bounds[1] / 2, 0]} raycast={() => null}>
          <boxGeometry args={[bounds[0] + 0.08, bounds[1] + 0.06, bounds[2] + 0.08]} />
          <meshBasicMaterial color="#D4D4D4" transparent opacity={selected ? 0.12 : 0.06} depthWrite={false} />
          <Edges color={selected ? "#D4D4D4" : "#F5F5F5"} />
        </mesh>
      )}
    </group>
  );
}

function Board(props: Omit<PcbSceneProps, "apiRef" | "active">) {
  const { showTop, showBottom, exploded, signals, selected, onSelect } = props;
  const top = useRef<THREE.Group>(null);
  const bottom = useRef<THREE.Group>(null);
  const parts = useRef<THREE.Group>(null);
  const silk = useRef<THREE.Group>(null);

  useFrame(() => {
    const k = 0.08;
    const e = exploded ? 1 : 0;
    if (top.current) top.current.position.y = THREE.MathUtils.lerp(top.current.position.y, e * 0.55, k);
    if (silk.current) silk.current.position.y = THREE.MathUtils.lerp(silk.current.position.y, e * 0.9, k);
    if (parts.current) parts.current.position.y = THREE.MathUtils.lerp(parts.current.position.y, e * 1.45, k);
    if (bottom.current) bottom.current.position.y = THREE.MathUtils.lerp(bottom.current.position.y, -e * 0.55, k);
  });

  const flowTraces = useMemo(() => topTraces.map((pts, i) => ({ pts, speed: (i % 3 === 0 ? -1 : 1) * (0.6 + (i % 4) * 0.12) })), []);
    const copperBottom = useMemo(() => new THREE.MeshStandardMaterial({ color: "#B0B0B0", metalness: 1, roughness: 0.32 }), []);
  const pour = useMemo(() => new THREE.MeshStandardMaterial({ color: "#9A9A9A", metalness: 0.9, roughness: 0.45, transparent: true, opacity: 0.55 }), []);
  const core = useMemo(() => new THREE.MeshStandardMaterial({ color: "#111111", roughness: 0.55, metalness: 0.15, transparent: true, opacity: exploded ? 0.75 : 1 }), [exploded]);

  return (
    <group onPointerMissed={() => onSelect(null)}>
      {/* FR-4 core with solder mask */}
      <mesh material={core} receiveShadow castShadow onClick={(e) => { e.stopPropagation(); onSelect(null); }}>
        <boxGeometry args={[BOARD.w, BOARD.thickness, BOARD.d]} />
      </mesh>
      {mountingHoles.map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh material={mats.gold} position={[0, T + 0.002, 0]} rotation-x={-Math.PI / 2}>
            <ringGeometry args={[0.07, 0.15, 32]} />
          </mesh>
          <mesh material={mats.gold} position={[0, -T - 0.002, 0]} rotation-x={Math.PI / 2}>
            <ringGeometry args={[0.07, 0.15, 32]} />
          </mesh>
        </group>
      ))}
      {/* vias stitch both copper layers */}
      {vias.map(([x, z], i) => (
        <mesh key={i} material={mats.gold} position={[x, 0, z]}>
          <cylinderGeometry args={[0.04, 0.04, BOARD.thickness + 0.02, 12]} />
        </mesh>
      ))}

      <group ref={top} visible={showTop}>
        <CurrentTraces traces={flowTraces} y={T + 0.004} width={0.045} spacing={1.4} active={signals} />
      </group>

      <group ref={bottom} visible={showBottom}>
        <mesh material={pour} position={[0, -T - 0.004, 0]} rotation-x={Math.PI / 2}>
          <planeGeometry args={[BOARD.w - 0.3, BOARD.d - 0.3]} />
        </mesh>
        <CopperLayer traces={bottomTraces} y={-T - 0.008} material={copperBottom} />
      </group>

      {/* silkscreen outlines */}
      <group ref={silk}>
        {components.filter((c) => c.kind !== "header").map((c) => (
          <mesh key={c.id} position={[c.pos[0], T + 0.003, c.pos[1]]} rotation-x={-Math.PI / 2} rotation-z={c.rot ?? 0}>
            <ringGeometry args={[c.kind === "qfp" ? 0.78 : 0.22, c.kind === "qfp" ? 0.8 : 0.235, 4, 1, Math.PI / 4]} />
            <meshBasicMaterial color="#F2F2F2" transparent opacity={0.55} />
          </mesh>
        ))}
      </group>

      <group ref={parts} position={[0, T, 0]}>
        {components.map((c) => (
          <Part key={c.id} c={c} selected={selected === c.id} onSelect={onSelect} flow={signals} />
        ))}
      </group>
    </group>
  );
}

function Controls({ apiRef, autoRotate }: { apiRef: Ref<PcbViewApi>; autoRotate: boolean }) {
  const ref = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();
  useImperativeHandle(apiRef, () => ({
    zoom: (f: number) => {
      const c = ref.current;
      if (!c) return;
      const dir = camera.position.clone().sub(c.target);
      const len = THREE.MathUtils.clamp(dir.length() * f, 3, 14);
      camera.position.copy(c.target).add(dir.setLength(len));
      c.update();
    },
    reset: () => {
      camera.position.set(0, 5.2, 5.6);
      ref.current?.target.set(0, 0, 0);
      ref.current?.update();
    },
    flip: () => {
      const c = ref.current;
      if (!c) return;
      camera.position.set(camera.position.x, -camera.position.y, camera.position.z);
      c.update();
    },
  }));
  return (
    <OrbitControls
      ref={ref}
      makeDefault
      enablePan={false}
      enableDamping
      autoRotate={autoRotate}
      autoRotateSpeed={0.9}
      minDistance={3}
      maxDistance={14}
      minPolarAngle={0}
      maxPolarAngle={Math.PI}
    />
  );
}

export default function PCBScene(props: PcbSceneProps) {
  const [dpr, setDpr] = useState(1.5);
  return (
    <Canvas
      dpr={dpr}
      shadows
      frameloop={props.active ? "always" : "never"}
      camera={{ fov: 38, position: [0, 5.2, 5.6] }}
      gl={{ antialias: true, alpha: true }}
    >
      <PerformanceMonitor onDecline={() => setDpr(1)} />
      <StudioLights intensity={0.9} shadows />
      <Board {...props} />
      <Controls apiRef={props.apiRef} autoRotate={props.autoRotate} />
    </Canvas>
  );
}
