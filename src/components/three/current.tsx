"use client";
/**
 * "Current flow" effects shared by every board in the site.
 *
 *  • <CurrentTraces>  — real copper ribbons (lit, metallic) whose material
 *    carries travelling pulses of light along each trace, like current.
 *  • <ChipCore>       — an "X-ray" view of a microcontroller die: signals run
 *    in from the pins along bond lines and the logic core flickers.
 */
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

export type V2 = [number, number];

type TraceInput = { pts: V2[]; speed?: number; phase?: number };

/** Build one merged ribbon geometry for all traces (uv.x = distance along trace in world units). */
function buildRibbons(traces: TraceInput[], y: number, width: number) {
  const pos: number[] = [];
  const uv: number[] = [];
  const nrm: number[] = [];
  const speed: number[] = [];
  const phase: number[] = [];
  const idx: number[] = [];
  let v = 0;
  const h = width / 2;

  traces.forEach((t, ti) => {
    const sp = t.speed ?? 1;
    const ph = t.phase ?? ((ti * 0.6180339) % 1);
    let dist = 0;
    for (let i = 0; i < t.pts.length - 1; i++) {
      const [ax, az] = t.pts[i];
      const [bx, bz] = t.pts[i + 1];
      const dx = bx - ax;
      const dz = bz - az;
      const len = Math.hypot(dx, dz);
      if (len < 1e-4) continue;
      const ux = dx / len;
      const uz = dz / len;
      // extend each segment by half the width so corners overlap cleanly
      const sx = ax - ux * h, sz = az - uz * h;
      const ex = bx + ux * h, ez = bz + uz * h;
      const nx = -uz * h, nz = ux * h;
      const d0 = dist - h, d1 = dist + len + h;
      pos.push(sx + nx, y, sz + nz, sx - nx, y, sz - nz, ex + nx, y, ez + nz, ex - nx, y, ez - nz);
      uv.push(d0, 0, d0, 1, d1, 0, d1, 1);
      for (let k = 0; k < 4; k++) {
        nrm.push(0, 1, 0);
        speed.push(sp);
        phase.push(ph);
      }
      idx.push(v, v + 2, v + 1, v + 1, v + 2, v + 3);
      v += 4;
      dist += len;
    }
  });

  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nrm, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute("aSpeed", new THREE.Float32BufferAttribute(speed, 1));
  g.setAttribute("aPhase", new THREE.Float32BufferAttribute(phase, 1));
  g.setIndex(idx);
  return g;
}

/** Copper material with travelling current pulses injected into its emissive term. */
function useFlowMaterial(color: string, flowColor: string, spacing: number) {
  return useMemo(() => {
    const uniforms = {
      uTime: { value: 0 },
      uIntensity: { value: 1 },
      uFlow: { value: new THREE.Color(flowColor) },
      uSpacing: { value: spacing },
    };
    const m = new THREE.MeshStandardMaterial({ color, metalness: 0.95, roughness: 0.28, polygonOffset: true, polygonOffsetFactor: -2 });
    m.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, uniforms);
      shader.vertexShader = shader.vertexShader
        .replace(
          "#include <common>",
          "#include <common>\nattribute float aSpeed;\nattribute float aPhase;\nvarying vec2 vFlowUv;\nvarying float vSpeed;\nvarying float vPhase;",
        )
        .replace("#include <uv_vertex>", "#include <uv_vertex>\nvFlowUv = uv;\nvSpeed = aSpeed;\nvPhase = aPhase;");
      shader.fragmentShader = shader.fragmentShader
        .replace(
          "#include <common>",
          "#include <common>\nuniform float uTime;\nuniform float uIntensity;\nuniform vec3 uFlow;\nuniform float uSpacing;\nvarying vec2 vFlowUv;\nvarying float vSpeed;\nvarying float vPhase;",
        )
        .replace(
          "#include <emissivemap_fragment>",
          `#include <emissivemap_fragment>
          {
            float s = vFlowUv.x / uSpacing - uTime * vSpeed + vPhase;
            float f = fract(s);
            if (vSpeed < 0.0) f = 1.0 - f;
            float comet = pow(f, 18.0) * 6.0 + pow(f, 4.0) * 0.35;   // bright head, soft tail
            float core = 1.0 - abs(vFlowUv.y * 2.0 - 1.0) * 0.6;       // brighter along the centre line
            totalEmissiveRadiance += uFlow * (0.07 + comet * core) * uIntensity;
          }`,
        );
    };
    return { material: m, uniforms };
  }, [color, flowColor, spacing]);
}

export function CurrentTraces({
  traces,
  y,
  width = 0.05,
  color = "#BDBDBD",
  flowColor = "#FFFFFF",
  spacing = 2.2,
  active = true,
  speed = 1,
}: {
  traces: TraceInput[];
  y: number;
  width?: number;
  color?: string;
  flowColor?: string;
  spacing?: number;
  active?: boolean;
  speed?: number;
}) {
  const geo = useMemo(() => buildRibbons(traces, y, width), [traces, y, width]);
  const { material, uniforms } = useFlowMaterial(color, flowColor, spacing);
  const time = useRef(0);
  useFrame((_, dt) => {
    if (active) time.current += Math.min(dt, 0.05) * speed;
    uniforms.uTime.value = time.current;
    uniforms.uIntensity.value = THREE.MathUtils.lerp(uniforms.uIntensity.value, active ? 1 : 0, 0.1);
  });
  return <mesh geometry={geo} material={material} castShadow={false} receiveShadow />;
}

/* ── Chip "X-ray": bond lines carrying current into a flickering logic core ── */
const chipVert = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const chipFrag = /* glsl */ `
varying vec2 vUv;
uniform float uTime;
uniform float uIntensity;
uniform float uLines;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main() {
  vec2 p = vUv * 2.0 - 1.0;
  float ax = abs(p.x), ay = abs(p.y);
  float r = max(ax, ay);
  float core = 0.34;
  float a = 0.0;
  if (r > core && r < 0.97) {
    bool side = ax > ay;
    float lateral = side ? p.y : p.x;
    // lines converge toward the core like bond wires / internal buses
    float squeeze = mix(core, 1.0, (r - core) / (1.0 - core));
    float c = (lateral / squeeze) * 0.5 + 0.5;
    float cell = floor(c * uLines);
    float lf = fract(c * uLines) - 0.5;
    float line = 1.0 - smoothstep(0.08, 0.2, abs(lf));
    float ph = hash(vec2(cell, side ? sign(p.x) : 3.0 * sign(p.y)));
    float f = fract(r * 2.2 + uTime * (0.45 + ph * 0.8) + ph * 9.0);
    float comet = pow(1.0 - f, 14.0);
    a = line * (0.1 + comet * 2.2);
  } else if (r <= core) {
    vec2 g = (p / core) * 0.5 + 0.5;
    vec2 id = floor(g * 7.0);
    vec2 cf = fract(g * 7.0);
    float box = step(0.12, cf.x) * step(0.12, cf.y) * step(cf.x, 0.88) * step(cf.y, 0.88);
    float t = floor(uTime * 7.0);
    float on = step(0.62, hash(id + t * 0.173));
    a = box * (0.06 + on * 0.9);
  }
  float frame = 1.0 - smoothstep(0.0, 0.025, abs(r - core));
  float rim = 1.0 - smoothstep(0.0, 0.02, abs(r - 0.97));
  a += frame * 0.9 + rim * 0.25;
  a *= uIntensity;
  gl_FragColor = vec4(vec3(a), a);
}`;

export function ChipCore({
  size,
  y,
  lines = 12,
  active = true,
  intensity = 1,
}: {
  size: number;
  y: number;
  lines?: number;
  active?: boolean;
  intensity?: number;
}) {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: chipVert,
        fragmentShader: chipFrag,
        uniforms: { uTime: { value: 0 }, uIntensity: { value: intensity }, uLines: { value: lines } },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      }),
    [lines, intensity],
  );
  useFrame((_, dt) => {
    if (active) mat.uniforms.uTime.value += Math.min(dt, 0.05);
  });
  return (
    <mesh material={mat} position={[0, y, 0]} rotation-x={-Math.PI / 2}>
      <planeGeometry args={[size, size]} />
    </mesh>
  );
}
