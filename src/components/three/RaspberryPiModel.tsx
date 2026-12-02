"use client";
/**
 * Raspberry Pi 5–style board (the hardware FinCore ERP is self-hosted on),
 * built procedurally in layers so the background scene can explode it.
 * Scale: 1 unit = 10 mm (board is 85 × 56 mm).
 */
import { useFrame } from "@react-three/fiber";
import { RoundedBox, Float } from "@react-three/drei";
import { useLayoutEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { Capacitor, Choke, Fan, ICPackage, mats, rng } from "./parts";
import { CurrentTraces, ChipCore, type V2 } from "./current";

type Pt = [number, number, number];
const T = 0.14; // PCB thickness
const Y = T / 2 + 0.001; // top surface

/* ── Trace routing: straight → 45° → straight, bundled in parallel ───────── */
function route(a: [number, number], b: [number, number]): Pt[] {
  const [ax, az] = a;
  const [bx, bz] = b;
  const dx = bx - ax;
  const dz = bz - az;
  const sx = Math.sign(dx) || 1;
  const sz = Math.sign(dz) || 1;
  if (Math.abs(dx) >= Math.abs(dz)) {
    const run = (Math.abs(dx) - Math.abs(dz)) / 2;
    return [[ax, Y, az], [ax + sx * run, Y, az], [bx - sx * run, Y, bz], [bx, Y, bz]];
  }
  const run = (Math.abs(dz) - Math.abs(dx)) / 2;
  return [[ax, Y, az], [ax, Y, az + sz * run], [bx, Y, bz - sz * run], [bx, Y, bz]];
}

function bundle(a: [number, number], b: [number, number], n: number, gap = 0.07) {
  const horiz = Math.abs(b[0] - a[0]) >= Math.abs(b[1] - a[1]);
  return Array.from({ length: n }, (_, i) => {
    const o = (i - (n - 1) / 2) * gap;
    return horiz ? route([a[0], a[1] + o], [b[0], b[1] + o]) : route([a[0] + o, a[1]], [b[0] + o, b[1]]);
  });
}

const SOC: [number, number] = [-1.35, 0.1];

function useTraces() {
  return useMemo(() => {
    const t: { pts: V2[]; speed: number }[] = [];
    const ends: V2[] = [];
    // Paths start at the SoC. Negative speed = current flowing INTO the chip.
    const add = (paths: Pt[][], speed = 1, inbound = false) =>
      paths.forEach((pts, i) => {
        const v2 = pts.map(([x, , z]) => [x, z] as V2);
        const dir = (inbound ? -1 : 1) * (i % 2 === 0 ? 1 : -1);
        t.push({ pts: v2, speed: dir * speed * (0.75 + (i % 3) * 0.2) });
        ends.push(v2[v2.length - 1]);
      });
    add(bundle([-0.45, 0.1], [0.05, -0.35], 5), 0.9); // SoC ⇄ RAM
    add(bundle([-0.45, 0.55], [1.85, 0.75], 4), 0.8); // SoC ⇄ RP1
    add(bundle([2.85, 0.55], [3.3, -1.6], 3), 0.6, true); // RP1 ⇄ USB
    add(bundle([2.85, 0.95], [3.3, 1.85], 3), 0.6, true); // RP1 ⇄ Ethernet
    add(bundle([-1.75, 1.0], [-1.75, 2.35], 4), 0.8); // SoC → HDMI0
    add(bundle([-1.1, 1.0], [-0.45, 2.35], 4), 0.8); // SoC → HDMI1
    add(bundle([-0.6, 1.0], [0.7, 1.95], 3), 0.7); // SoC ⇄ MIPI
    add(bundle([-2.25, 0.1], [-3.75, 0.2], 4), 0.8); // SoC ⇄ PCIe
    add(bundle([-1.0, -0.8], [-0.2, -2.0], 6, 0.08), 0.6); // SoC ⇄ GPIO
    add(bundle([-2.6, 1.6], [-3.05, 2.35], 2, 0.12), 0.5, true); // USB-C power → PMIC
    // power distribution: PMIC → SoC rails (current flows in)
    t.push({ pts: [[-2.6, 1.15], [-2.6, 0.95], [-2.3, 0.65]], speed: -0.5 });
    t.push({ pts: [[-2.3, 1.45], [-2.0, 1.45], [-1.85, 1.3]], speed: -0.5 });
    return { traces: t, ends };
  }, []);
}

/** Plated vias where traces leave the top layer. */
function Vias({ points }: { points: V2[] }) {
  const ring = useRef<THREE.InstancedMesh>(null);
  const hole = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const o = new THREE.Object3D();
    points.forEach(([x, z], i) => {
      o.position.set(x, Y + 0.004, z);
      o.updateMatrix();
      ring.current?.setMatrixAt(i, o.matrix);
      o.position.y += 0.002;
      o.updateMatrix();
      hole.current?.setMatrixAt(i, o.matrix);
    });
    if (ring.current) ring.current.instanceMatrix.needsUpdate = true;
    if (hole.current) hole.current.instanceMatrix.needsUpdate = true;
  }, [points]);
  return (
    <>
      <instancedMesh ref={ring} args={[undefined, undefined, points.length]} material={mats.gold}>
        <cylinderGeometry args={[0.065, 0.065, 0.01, 16]} />
      </instancedMesh>
      <instancedMesh ref={hole} args={[undefined, undefined, points.length]} material={mats.hole}>
        <cylinderGeometry args={[0.03, 0.03, 0.012, 12]} />
      </instancedMesh>
    </>
  );
}

/** White silkscreen: courtyards, reference designators, board marking. */
function Silkscreen() {
  const tex = useMemo(() => {
    const PX = 200;
    const c = document.createElement("canvas");
    c.width = 8.5 * PX;
    c.height = 5.6 * PX;
    const g = c.getContext("2d")!;
    const P = (x: number, z: number) => [(x + 4.25) * PX, (z + 2.8) * PX] as const;
    g.strokeStyle = "rgba(240,240,240,0.85)";
    g.fillStyle = "rgba(240,240,240,0.85)";
    g.lineWidth = 5;
    const rect = (x: number, z: number, w: number, d: number) => {
      const [px, pz] = P(x - w / 2, z - d / 2);
      g.strokeRect(px, pz, w * PX, d * PX);
    };
    const text = (s: string, x: number, z: number, size = 26, align: CanvasTextAlign = "left") => {
      g.font = `600 ${size}px "JetBrains Mono", ui-monospace, monospace`;
      g.textAlign = align;
      const [px, pz] = P(x, z);
      g.fillText(s, px, pz);
    };
    rect(SOC[0], SOC[1], 2.15, 2.15); text("U1", SOC[0] - 1.05, SOC[1] - 1.15);
    rect(0.55, -0.35, 1.6, 1.35); text("U2", -0.2, -1.12);
    rect(2.35, 0.75, 1.25, 1.25); text("U3", 1.75, 0.0);
    rect(-2.6, 1.45, 0.85, 0.85); text("U4", -3.0, 0.92, 22);
    rect(-1.0, -2.45, 5.35, 0.75); text("J8", -3.7, -1.95);
    g.fillRect(...P(-3.62, -2.74), 0.22 * PX, 0.22 * PX); // pin-1 marker
    text("J1", -3.1, 2.05); text("J6", -1.75, 2.05, 22, "center"); text("J7", -0.45, 2.05, 22, "center");
    text("PCIE", -3.6, -0.6, 22);
    text("JC · SBC · REV A", -3.9, -0.95, 30);
    text("SELF-HOSTED NODE", 0.4, 2.62, 26);
    // fiducials
    [[-4.0, -0.5], [2.2, 2.55], [2.25, -2.6]].forEach(([x, z]) => {
      const [px, pz] = P(x, z);
      g.beginPath();
      g.arc(px, pz, 14, 0, Math.PI * 2);
      g.stroke();
    });
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }, []);
  return (
    <mesh position={[0, Y + 0.002, 0]} rotation-x={-Math.PI / 2}>
      <planeGeometry args={[8.5, 5.6]} />
      <meshStandardMaterial map={tex} transparent alphaTest={0.05} roughness={0.7} depthWrite={false} />
    </mesh>
  );
}

/* ── Small parts ─────────────────────────────────────────────────────────── */
function SMDs() {
  const ref = useRef<THREE.InstancedMesh>(null);
  const count = 140;
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    const r = rng(5);
    const o = new THREE.Object3D();
    let placed = 0;
    while (placed < count) {
      const x = (r() - 0.5) * 7.6;
      const z = (r() - 0.5) * 4.6;
      // keep clear of the big parts
      if (Math.abs(x - SOC[0]) < 1.1 && Math.abs(z - SOC[1]) < 1.1) continue;
      if (x > 2.4 || z < -2.0) continue;
      o.position.set(x, Y + 0.02, z);
      o.rotation.y = r() > 0.5 ? 0 : Math.PI / 2;
      o.updateMatrix();
      m.setMatrixAt(placed++, o.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  }, []);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]} material={mats.ceramic} castShadow>
      <boxGeometry args={[0.1, 0.04, 0.05]} />
    </instancedMesh>
  );
}

function GPIO() {
  const ref = useRef<THREE.InstancedMesh>(null);
  const cx = -1.0;
  const cz = -2.45;
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    const o = new THREE.Object3D();
    for (let i = 0; i < 40; i++) {
      const col = Math.floor(i / 2);
      const row = i % 2;
      o.position.set(cx - 2.54 + (col + 0.5) * 0.254, Y + 0.25 + 0.3, cz + (row ? 0.127 : -0.127));
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  }, []);
  return (
    <group>
      <mesh material={mats.plastic} position={[cx, Y + 0.125, cz]} castShadow>
        <boxGeometry args={[5.08, 0.25, 0.5]} />
      </mesh>
      <instancedMesh ref={ref} args={[undefined, undefined, 40]} material={mats.gold} castShadow>
        <boxGeometry args={[0.064, 0.62, 0.064]} />
      </instancedMesh>
    </group>
  );
}

function USBStack({ z }: { z: number }) {
  return (
    <group position={[3.6, Y, z]}>
      <mesh material={mats.brushed} position={[0, 0.78, 0]} castShadow>
        <boxGeometry args={[1.75, 1.56, 1.33]} />
      </mesh>
      {[0.42, 1.14].map((y) => (
        <group key={y} position={[0.876, y, 0]}>
          <mesh material={mats.hole}>
            <boxGeometry args={[0.02, 0.5, 1.15]} />
          </mesh>
          <mesh material={mats.plastic} position={[0.01, -0.05, 0]}>
            <boxGeometry args={[0.02, 0.17, 0.95]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Ethernet({ z }: { z: number }) {
  return (
    <group position={[3.4, Y, z]}>
      <mesh material={mats.brushed} position={[0, 0.68, 0]} castShadow>
        <boxGeometry args={[2.1, 1.36, 1.6]} />
      </mesh>
      <mesh material={mats.hole} position={[1.06, 0.6, 0]}>
        <boxGeometry args={[0.02, 0.85, 1.15]} />
      </mesh>
      <mesh material={mats.glow} position={[1.06, 1.15, -0.55]}>
        <boxGeometry args={[0.02, 0.1, 0.18]} />
      </mesh>
      <mesh material={mats.glowBlue} position={[1.06, 1.15, 0.55]}>
        <boxGeometry args={[0.02, 0.1, 0.18]} />
      </mesh>
    </group>
  );
}

function EdgePort({ x, w, h = 0.3 }: { x: number; w: number; h?: number }) {
  return (
    <group position={[x, Y, 2.55]}>
      <RoundedBox args={[w, h, 0.75]} radius={0.08} smoothness={3} position={[0, h / 2, 0]} material={mats.metal} castShadow />
      <mesh material={mats.hole} position={[0, h / 2, 0.38]}>
        <boxGeometry args={[w * 0.75, h * 0.45, 0.02]} />
      </mesh>
    </group>
  );
}

/* ── Active cooler: aluminium fin block + fan, floats above the SoC ───────── */
function Cooler({ explode, animate }: { explode: RefObject<number>; animate: boolean }) {
  const g = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!g.current) return;
    const bob = animate ? Math.sin(state.clock.elapsedTime * 1.2) * 0.08 : 0;
    const e = explode.current ?? 0;
    g.current.position.y = THREE.MathUtils.lerp(g.current.position.y, 1.75 + bob + e * 2.6, 0.1);
    // the cooler only appears in the exploded view so the SoC (and its current flow) stays visible
    const sc = THREE.MathUtils.lerp(g.current.scale.x, e > 0.3 ? 1 : 0.001, 0.12);
    g.current.scale.setScalar(sc);
    g.current.visible = sc > 0.01;
  });
  return (
    <group ref={g} position={[-1.15, 1.2, 0.15]}>
      <mesh material={mats.aluminium} castShadow>
        <boxGeometry args={[3.5, 0.12, 2.9]} />
      </mesh>
      <mesh material={mats.whitePlastic} position={[-0.2, -0.075, -0.05]}>
        <boxGeometry args={[1.5, 0.03, 1.5]} />
      </mesh>
      {Array.from({ length: 15 }).map((_, i) => (
        <mesh key={i} material={mats.aluminium} position={[0.65 + (i - 7) * 0.12, 0.36, 0]} castShadow>
          <boxGeometry args={[0.04, 0.6, 2.8]} />
        </mesh>
      ))}
      <group position={[-0.95, 0.38, -0.2]}>
        <mesh material={mats.plastic}>
          <cylinderGeometry args={[0.82, 0.82, 0.64, 40, 1, true]} />
        </mesh>
        <mesh material={mats.plastic} position={[0, 0.31, 0]} rotation-x={-Math.PI / 2}>
          <ringGeometry args={[0.45, 0.82, 40]} />
        </mesh>
        <Fan size={1.5} speed={animate ? 14 : 0} blades={11} frame={false} position={[0, 0.02, 0]} />
      </group>
      {[[-1.6, -1.3], [1.6, -1.3], [-1.6, 1.3], [1.6, 1.3]].map(([x, z], i) => (
        <mesh key={i} material={mats.accentMetal} position={[x, -0.5, z]}>
          <cylinderGeometry args={[0.05, 0.05, 1, 10]} />
        </mesh>
      ))}
    </group>
  );
}

/** Blinking status LED (power / activity). */
function StatusLED({ position, phase }: { position: Pt; phase: number }) {
  const m = useMemo(() => new THREE.MeshStandardMaterial({ color: "#D4D4D4", emissive: "#D4D4D4", emissiveIntensity: 3, toneMapped: false }), []);
  useFrame(({ clock }) => {
    m.emissiveIntensity = 1.5 + Math.max(0, Math.sin(clock.elapsedTime * 3 + phase)) * 4;
  });
  return (
    <mesh material={m} position={position}>
      <boxGeometry args={[0.12, 0.05, 0.08]} />
    </mesh>
  );
}

/**
 * Raspberry Pi 5–style board split into layers so it can "explode":
 * bottom copper pour ↓, traces ↑, components ↑↑, cooler ↑↑↑.
 */
export function RaspberryPi({ animate, explode }: { animate: boolean; explode: RefObject<number> }) {
  const { traces, ends } = useTraces();
  const comps = useRef<THREE.Group>(null);
  const copper = useRef<THREE.Group>(null);
  const bottom = useRef<THREE.Group>(null);
  const edge = useRef<THREE.LineBasicMaterial>(null);
  const pour = useMemo(() => new THREE.MeshStandardMaterial({ color: "#9a9a9a", metalness: 0.9, roughness: 0.35, side: THREE.DoubleSide }), []);
  const edgeGeo = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(8.5, T, 5.6)), []);
  // Rounded-corner board at the exact thickness T (top face at y = T/2, so traces sit on it).
  const boardGeo = useMemo(() => {
    const w = 8.5, d = 5.6, r = 0.3;
    const sh = new THREE.Shape();
    sh.moveTo(-w / 2 + r, -d / 2);
    sh.lineTo(w / 2 - r, -d / 2);
    sh.quadraticCurveTo(w / 2, -d / 2, w / 2, -d / 2 + r);
    sh.lineTo(w / 2, d / 2 - r);
    sh.quadraticCurveTo(w / 2, d / 2, w / 2 - r, d / 2);
    sh.lineTo(-w / 2 + r, d / 2);
    sh.quadraticCurveTo(-w / 2, d / 2, -w / 2, d / 2 - r);
    sh.lineTo(-w / 2, -d / 2 + r);
    sh.quadraticCurveTo(-w / 2, -d / 2, -w / 2 + r, -d / 2);
    const g = new THREE.ExtrudeGeometry(sh, { depth: T, bevelEnabled: false, curveSegments: 8 });
    g.rotateX(Math.PI / 2); // shape XY → XZ, extrusion along −Y
    g.translate(0, T / 2, 0);
    g.computeVertexNormals();
    return g;
  }, []);

  useFrame(() => {
    const e = explode.current ?? 0;
    if (comps.current) comps.current.position.y = e * 1.6;
    if (copper.current) copper.current.position.y = e * 0.75;
    if (bottom.current) bottom.current.position.y = -e * 1.1;
    if (edge.current) edge.current.opacity = 0.15 + e * 0.6;
  });

  return (
    <group>
      {/* ── substrate ── */}
      <mesh geometry={boardGeo} material={mats.piGreen} receiveShadow castShadow />
      <lineSegments geometry={edgeGeo}>
        <lineBasicMaterial ref={edge} color="#FFFFFF" transparent opacity={0.15} toneMapped={false} />
      </lineSegments>
      {[[-3.9, -2.45], [1.9, -2.45], [-3.9, 2.45], [1.9, 2.45]].map(([x, z], i) => (
        <group key={i} position={[x, Y + 0.001, z]}>
          <mesh material={mats.gold} rotation-x={-Math.PI / 2}>
            <ringGeometry args={[0.14, 0.3, 32]} />
          </mesh>
          <mesh material={mats.hole} rotation-x={-Math.PI / 2} position={[0, 0.001, 0]}>
            <circleGeometry args={[0.14, 24]} />
          </mesh>
        </group>
      ))}

      <Silkscreen />

      {/* ── B.Cu ground pour ── */}
      <group ref={bottom}>
        <mesh material={pour} position={[0, -T / 2 - 0.01, 0]} rotation-x={Math.PI / 2}>
          <planeGeometry args={[8.1, 5.2]} />
        </mesh>
      </group>

      {/* ── F.Cu traces + signal pulses ── */}
      <group ref={copper}>
        <CurrentTraces traces={traces} y={Y + 0.003} width={0.05} spacing={1.6} active={animate} />
        <Vias points={ends} />
      </group>

      {/* ── components ── */}
      <group ref={comps}>
        <group position={[SOC[0], Y, SOC[1]]}>
          <mesh material={mats.substrate} position={[0, 0.04, 0]} castShadow>
            <boxGeometry args={[1.9, 0.08, 1.9]} />
          </mesh>
          <RoundedBox args={[1.6, 0.12, 1.6]} radius={0.04} smoothness={2} position={[0, 0.14, 0]} material={mats.ic} castShadow />
          <ChipCore size={1.5} y={0.202} lines={14} active={animate} />
          <mesh material={mats.rim} position={[0, 0.005, 0]}>
            <boxGeometry args={[1.96, 0.01, 1.96]} />
          </mesh>
        </group>
        <ICPackage position={[0.55, Y, -0.35]} size={[1.4, 0.1, 1.15]} legsPerSide={0} />
        <group position={[2.35, Y, 0.75]}>
          <ICPackage size={[1.0, 0.1, 1.0]} legsPerSide={0} />
          <ChipCore size={0.9} y={0.123} lines={9} active={animate} intensity={0.7} />
        </group>
        <ICPackage position={[-2.6, Y, 1.45]} size={[0.6, 0.08, 0.6]} legsPerSide={4} />
        <mesh material={mats.brushed} position={[-3.1, Y + 0.08, -1.15]} castShadow>
          <boxGeometry args={[1.0, 0.16, 1.15]} />
        </mesh>
        <mesh material={mats.ceramic} position={[-3.75, Y + 0.03, -1.9]}>
          <boxGeometry args={[0.5, 0.05, 0.18]} />
        </mesh>

        <GPIO />
        <USBStack z={-1.75} />
        <USBStack z={-0.15} />
        <Ethernet z={1.75} />

        <EdgePort x={-3.1} w={0.9} h={0.32} />
        <EdgePort x={-1.75} w={0.65} />
        <EdgePort x={-0.45} w={0.65} />
        {[0.7, 1.55].map((x) => (
          <group key={x} position={[x, Y, 2.15]}>
            <mesh material={mats.plastic} position={[0, 0.1, 0]} castShadow>
              <boxGeometry args={[0.7, 0.2, 0.35]} />
            </mesh>
            <mesh material={mats.whitePlastic} position={[0, 0.21, -0.08]}>
              <boxGeometry args={[0.66, 0.03, 0.14]} />
            </mesh>
          </group>
        ))}
        <group position={[-3.95, Y, 0.25]}>
          <mesh material={mats.plastic} position={[0, 0.1, 0]}>
            <boxGeometry args={[0.35, 0.2, 1.3]} />
          </mesh>
          <mesh material={mats.whitePlastic} position={[0.1, 0.21, 0]}>
            <boxGeometry args={[0.12, 0.03, 1.25]} />
          </mesh>
        </group>
        <mesh material={mats.whitePlastic} position={[1.7, Y + 0.12, -1.6]}>
          <boxGeometry args={[0.45, 0.24, 0.25]} />
        </mesh>
        <mesh material={mats.whitePlastic} position={[-2.2, Y + 0.1, 2.25]}>
          <boxGeometry args={[0.3, 0.2, 0.22]} />
        </mesh>
        <mesh material={mats.plastic} position={[-4.05, Y + 0.08, 1.75]}>
          <boxGeometry args={[0.25, 0.16, 0.35]} />
        </mesh>
        <StatusLED position={[-4.05, Y + 0.03, -0.9]} phase={0} />
        <StatusLED position={[-4.05, Y + 0.03, -0.7]} phase={1.7} />
        {[-3.4, -3.0].map((x) => (
          <mesh key={x} material={mats.ic} position={[x, Y + 0.09, 0.95]}>
            <boxGeometry args={[0.3, 0.18, 0.3]} />
          </mesh>
        ))}
        <SMDs />
      </group>

      <Cooler explode={explode} animate={animate} />
    </group>
  );
}

/* ── Floating parts for depth ───────────────────────────────────────────── */
export function Debris() {
  return (
    <group>
      <Float speed={1.6} rotationIntensity={1.2} floatIntensity={1.4}>
        <group position={[-9, 3.5, -6]} rotation={[0.6, 0.4, 0.3]}>
          <Capacitor position={[0, 0, 0]} r={0.3} h={0.9} />
        </group>
      </Float>
      <Float speed={1.3} rotationIntensity={1} floatIntensity={1.2}>
        <group position={[9.5, 4.5, -9]} rotation={[0.9, -0.6, 0.2]}>
          <ICPackage size={[1.2, 0.12, 1.2]} legsPerSide={10} />
        </group>
      </Float>
      <Float speed={2} rotationIntensity={1.5} floatIntensity={1.5}>
        <group position={[8, -4, -3]} rotation={[1, 0.3, 0.5]}>
          <Choke position={[0, 0, 0]} />
        </group>
      </Float>
      <Float speed={1.8} rotationIntensity={1.3} floatIntensity={1.3}>
        <mesh material={mats.ceramic} position={[-7.5, -3.6, -2]} rotation={[0.3, 0.8, 0.2]}>
          <boxGeometry args={[0.5, 0.22, 0.28]} />
        </mesh>
      </Float>
      <Float speed={1.4} rotationIntensity={1.1} floatIntensity={1.2}>
        <group position={[-3, -5.5, -10]} rotation={[0.5, 0.2, 0.9]}>
          <Capacitor position={[0, 0, 0]} r={0.22} h={0.6} />
        </group>
      </Float>
    </group>
  );
}
