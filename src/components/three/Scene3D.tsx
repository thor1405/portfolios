"use client";
/**
 * Lazy, guarded wrappers for every WebGL scene:
 *  • dynamic import (no Three.js in the initial bundle, no SSR)
 *  • static fallback when WebGL is unavailable or the scene throws
 */
import dynamic from "next/dynamic";
import type { ComponentProps, ReactNode } from "react";
import { useWebGL } from "@/hooks/useWebGL";
import { CanvasBoundary } from "@/components/ui/CanvasBoundary";

const Loading = () => <div className="h-full w-full animate-pulse bg-gradient-to-br from-white/[0.02] to-transparent" />;

const MotherboardScene = dynamic(() => import("./MotherboardScene"), { ssr: false, loading: Loading });
const PCBScene = dynamic(() => import("./PCBScene"), { ssr: false, loading: Loading });
const ProcessorScene = dynamic(() => import("./ProcessorScene"), { ssr: false, loading: Loading });
const BackgroundScene = dynamic(() => import("./BackgroundScene"), { ssr: false });

function Guard({ fallback, children }: { fallback: ReactNode; children: ReactNode }) {
  const ok = useWebGL();
  if (ok === null) return <Loading />;
  if (!ok) return <>{fallback}</>;
  return <CanvasBoundary fallback={fallback}>{children}</CanvasBoundary>;
}

export const Background3D = ({ fallback, ...p }: ComponentProps<typeof BackgroundScene> & { fallback: ReactNode }) => (
  <Guard fallback={fallback}>
    <BackgroundScene {...p} />
  </Guard>
);
export const Motherboard3D = ({ fallback, ...p }: ComponentProps<typeof MotherboardScene> & { fallback: ReactNode }) => (
  <Guard fallback={fallback}>
    <MotherboardScene {...p} />
  </Guard>
);
export const PCB3D = ({ fallback, ...p }: ComponentProps<typeof PCBScene> & { fallback: ReactNode }) => (
  <Guard fallback={fallback}>
    <PCBScene {...p} />
  </Guard>
);
export const Processor3D = ({ fallback, ...p }: ComponentProps<typeof ProcessorScene> & { fallback: ReactNode }) => (
  <Guard fallback={fallback}>
    <ProcessorScene {...p} />
  </Guard>
);
