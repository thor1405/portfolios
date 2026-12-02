"use client";
import { useInView } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";

/** `live` is true while the preview is on screen and the visitor allows motion. */
export function useLive<T extends Element = HTMLDivElement>() {
  const ref = useRef<T>(null);
  const inView = useInView(ref, { margin: "-60px" });
  const reduced = useReducedMotion();
  return { ref, live: inView && !reduced, inView };
}

/** Calls `fn` every `ms` while `running`. */
export function useTicker(running: boolean, ms: number, fn: () => void) {
  const saved = useRef(fn);
  saved.current = fn;
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => saved.current(), ms);
    return () => clearInterval(id);
  }, [running, ms]);
}

/** Wall-clock string that updates every second while running. */
export function useClock(running: boolean) {
  const [t, setT] = useState("");
  useEffect(() => {
    const f = () => setT(new Date().toLocaleTimeString("en-IN", { hour12: false }));
    f();
    if (!running) return;
    const id = setInterval(f, 1000);
    return () => clearInterval(id);
  }, [running]);
  return t;
}

/** Smooth SVG path through points (Catmull-Rom → cubic Bézier), all in a 0–100 box. */
export function smoothPath(values: number[], min: number, max: number, pad = 6) {
  const n = values.length;
  const pts = values.map((v, i) => [(i / (n - 1)) * 100, 100 - pad - ((v - min) / (max - min || 1)) * (100 - pad * 2)] as const);
  let d = `M ${pts[0][0].toFixed(2)} ${pts[0][1].toFixed(2)}`;
  for (let i = 0; i < n - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n - 1, i + 2)];
    const c1x = p1[0] + (p2[0] - p0[0]) / 6, c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6, c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C ${c1x.toFixed(2)} ${c1y.toFixed(2)} ${c2x.toFixed(2)} ${c2y.toFixed(2)} ${p2[0].toFixed(2)} ${p2[1].toFixed(2)}`;
  }
  return { d, pts };
}
