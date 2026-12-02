"use client";
/**
 * One persistent 3D Raspberry Pi behind the whole page.
 * Each section has a keyframe (position, rotation, scale, explode, visibility);
 * as you scroll, the board glides between them, explodes into its layer stack
 * at the Hardware Lab, and leans toward the cursor. Bloom + particles on top.
 */
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import { RaspberryPi, Debris } from "./RaspberryPiModel";
import { StudioLights } from "./parts";

//            x     y     z     rx    ry    rz   scale explode visible
type Key = [number, number, number, number, number, number, number, number, number];

const DESKTOP: Record<string, Key> = {
  home:           [ 5.2, -0.2,   0, 0.95, -0.45, 0.05, 0.92, 0,    1   ],
  about:          [-7.5,  0.4,  -7, 0.95,  0.75, 0,    0.85, 0,    0.14 ],
  projects:       [ 0,   -0.5, -11, 1.25,  1.6,  0,    1.0,  0,    0.12 ],
  hardware:       [ 8.2,  2.6,  -4, 0.42, -0.35, 0,    0.7,  1,    0.75   ],
  stack:          [ 7.0,  0,    -7, 0.55,  2.5,  0.1,  0.8,  0.15, 0.18],
  infrastructure: [ 0,    1.6,  -6, 0.5,   3.3,  0,    0.9,  0.35, 0.3],
  education:      [ 7.0, -0.5,  -6, 0.7,   4.2,  0,    0.8,  0,    0.18],
  strengths:      [ 6.0,  0,    -7, 0.9,   5.0,  0,    0.8,  0,    0.2 ],
  terminal:       [-6.5,  0.5,  -6, 0.6,   5.8,  0,    0.8,  0.5,  0.2 ],
  contact:        [ 0,    0,    -8, 1.35,  6.9,  0,    1.05, 0,    0.55],
};
const MOBILE: Record<string, Key> = {
  home:           [0,  4.6,  -8, 1.05, -0.45,0,   0.65, 0,    0.55],
  about:          [0,  0,   -10, 1.0,   0.8, 0,   0.75, 0,    0.1 ],
  projects:       [0,  0,   -14, 1.25,  1.6, 0,   0.8,  0,    0.08],
  hardware:       [0,  2.2,  -7, 0.45, -0.35,0,   0.6,  1,    0.35 ],
  stack:          [0,  0,   -12, 0.55,  2.5, 0.1, 0.7,  0.15, 0.1],
  infrastructure: [0,  1,   -10, 0.5,   3.3, 0,   0.75, 0.35, 0.15],
  education:      [0,  0,   -12, 0.7,   4.2, 0,   0.7,  0,    0.1],
  strengths:      [0,  0,   -12, 0.9,   5.0, 0,   0.7,  0,    0.1],
  terminal:       [0,  0,   -12, 0.6,   5.8, 0,   0.7,  0.5,  0.1],
  contact:        [0,  0,   -10, 1.35,  6.9, 0,   0.9,  0,    0.35 ],
};
const ORDER = Object.keys(DESKTOP);
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/**
 * Each section gets a "hold" range in page coordinates (viewport-centre line):
 * the pose stays fixed while the section fills the screen and only transitions
 * in the gap between one section and the next.
 */
type Range = { id: string; start: number; end: number };
function useSectionRanges() {
  const ranges = useRef<Range[]>([]);
  useEffect(() => {
    const measure = () => {
      const ih = window.innerHeight;
      ranges.current = ORDER.flatMap((id) => {
        const el = document.getElementById(id);
        if (!el) return [];
        const r = el.getBoundingClientRect();
        const top = r.top + window.scrollY;
        const start = top + Math.min(r.height / 2, ih * 0.5);
        const end = Math.max(start, top + r.height - ih * 0.5);
        return [{ id, start, end }];
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);
  return ranges;
}

function sample(keys: Record<string, Key>, ranges: Range[], y: number): Key {
  if (!ranges.length) return keys.home;
  if (y <= ranges[0].end) return keys[ranges[0].id];
  for (let i = 0; i < ranges.length - 1; i++) {
    const a = ranges[i], b = ranges[i + 1];
    if (y <= a.end) return keys[a.id];
    if (y < b.start) {
      const t = easeInOut((y - a.end) / Math.max(1, b.start - a.end));
      const A = keys[a.id], B = keys[b.id];
      return A.map((v, k) => v + (B[k] - v) * t) as Key;
    }
  }
  const last = ranges[ranges.length - 1];
  return keys[y <= last.end ? last.id : last.id];
}

function Choreography({ animate, started, fadeRef }: { animate: boolean; started: boolean; fadeRef: RefObject<HTMLDivElement | null> }) {
  const root = useRef<THREE.Group>(null);
  const tilt = useRef<THREE.Group>(null);
  const explode = useRef(0);
  const cur = useRef<Key | null>(null);
  const intro = useRef(0);
  const pointer = useRef(new THREE.Vector2());
  const ranges = useSectionRanges();
  const { camera } = useThree();

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const keys = window.innerWidth < 900 ? MOBILE : DESKTOP;
    const sampled = sample(keys, ranges.current, window.scrollY + window.innerHeight / 2);
    // Reduced motion: the board stays put; only its visibility follows the section.
    const target: Key = animate ? sampled : ([...keys.home.slice(0, 8), sampled[8]] as Key);
    if (!cur.current) cur.current = [...target] as Key;
    const k = animate ? 1 - Math.exp(-dt * 3.2) : 1;
    const c = cur.current;
    for (let i = 0; i < c.length; i++) c[i] += (target[i] - c[i]) * k;

    if (started) intro.current = Math.min(1, intro.current + dt * (animate ? 0.55 : 100));
    const e = 1 - Math.pow(1 - intro.current, 3);
    const t = state.clock.elapsedTime;
    const [x, y, z, rx, ry, rz, s, ex, vis] = c;

    const g = root.current;
    if (g) {
      g.position.set(x, y + (animate ? Math.sin(t * 0.6) * 0.12 : 0), z);
      g.rotation.set(rx, ry + (1 - e) * 2.4 + (animate ? Math.sin(t * 0.25) * 0.05 : 0), rz);
      g.scale.setScalar(s * (0.45 + 0.55 * e));
    }
    explode.current = ex;

    pointer.current.lerp(animate ? state.pointer : new THREE.Vector2(), 1 - Math.exp(-dt * 4));
    tilt.current?.rotation.set(-pointer.current.y * 0.12, pointer.current.x * 0.18, 0);
    camera.position.set(pointer.current.x * 0.4, pointer.current.y * 0.3, 18);
    camera.lookAt(0, 0, 0);

    const el = fadeRef.current;
    if (el) {
      const o = vis * e;
      el.style.opacity = o.toFixed(3);
      // out-of-focus when it sits behind reading content
      const blur = Math.max(0, (0.6 - vis) * 10);
      const f = blur > 0.2 ? `blur(${blur.toFixed(1)}px)` : "none";
      if (el.style.filter !== f) el.style.filter = f;
    }
  });

  return (
    <group ref={root}>
      <group ref={tilt}>
        <RaspberryPi animate={animate} explode={explode} />
      </group>
    </group>
  );
}

function Particles({ count }: { count: number }) {
  const ref = useRef<THREE.Points>(null);
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const p = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      p[i * 3] = (Math.random() - 0.5) * 60;
      p[i * 3 + 1] = (Math.random() - 0.5) * 40;
      p[i * 3 + 2] = (Math.random() - 0.5) * 40 - 8;
    }
    g.setAttribute("position", new THREE.BufferAttribute(p, 3));
    return g;
  }, [count]);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    ref.current.rotation.y = clock.elapsedTime * 0.01;
    ref.current.position.y = -window.scrollY * 0.002;
  });
  return (
    <points ref={ref} geometry={geo}>
      <pointsMaterial color="#FFFFFF" size={0.05} transparent opacity={0.5} depthWrite={false} sizeAttenuation />
    </points>
  );
}

function ScrollParallax({ children }: { children: React.ReactNode }) {
  const g = useRef<THREE.Group>(null);
  useFrame(() => {
    if (g.current) g.current.position.y = window.scrollY * 0.0025;
  });
  return <group ref={g}>{children}</group>;
}

export default function BackgroundScene({ animate, started, fadeRef }: { animate: boolean; started: boolean; fadeRef: RefObject<HTMLDivElement | null> }) {
  const [hq, setHq] = useState(true);
  const [dpr, setDpr] = useState(1.5);
  return (
    <Canvas
      dpr={dpr}
      camera={{ fov: 38, near: 0.1, far: 200, position: [0, 0, 18] }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      eventSource={typeof document !== "undefined" ? document.body : undefined}
      eventPrefix="client"
      style={{ pointerEvents: "none" }}
    >
      <PerformanceMonitor
        onDecline={() => {
          setHq(false);
          setDpr(1);
        }}
      />
      <color attach="background" args={["#050505"]} />
      <fog attach="fog" args={["#050505", 22, 48]} />
      <StudioLights />
      <spotLight position={[4, 12, 10]} angle={0.6} penumbra={0.8} intensity={70} color="#FFFFFF" />
      <hemisphereLight args={["#FFFFFF", "#050505", 0.4]} />
      <Choreography animate={animate} started={started} fadeRef={fadeRef} />
      <ScrollParallax>
        <Debris />
      </ScrollParallax>
      <Particles count={hq ? 1400 : 500} />
      {hq && (
        <EffectComposer multisampling={0}>
          <Bloom intensity={0.9} luminanceThreshold={0.9} luminanceSmoothing={0.25} mipmapBlur />
        </EffectComposer>
      )}
    </Canvas>
  );
}
