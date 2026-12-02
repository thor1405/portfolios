"use client";
import { useRef } from "react";
import { Background3D } from "@/components/three/Scene3D";
import { StaticBoard } from "@/components/three/StaticBoard";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useBooted } from "./Loader";

/** Fixed, page-wide 3D layer that sits behind every section. */
export function Background() {
  const fade = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const booted = useBooted();
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0">
      <div ref={fade} className="absolute inset-0">
        <Background3D animate={!reduced} started={booted} fadeRef={fade} fallback={<StaticBoard className="h-full w-full opacity-15" />} />
      </div>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_55%,rgba(0,0,0,0.6)_100%)]" />
    </div>
  );
}
