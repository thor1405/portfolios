"use client";
import { motion, useScroll, useSpring } from "framer-motion";
import { useRef, useState, type ReactNode } from "react";
import {
  Box, CircuitBoard, Layers3, Activity, RotateCcw, Plus, Minus, FlipVertical2, Rotate3d, ScanSearch, FileText, Image as ImageIcon, Package, FileArchive,
} from "lucide-react";
import { hardware } from "@/content/portfolio";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { Placeholder } from "@/components/ui/Placeholder";
import { PCB3D } from "@/components/three/Scene3D";
import type { PcbViewApi } from "@/components/three/PCBScene";
import { components } from "@/components/three/pcbModel";
import { useInViewport } from "@/hooks/useInViewport";
import { cn } from "@/lib/utils";

function Toggle({ on, onClick, children, label }: { on: boolean; onClick: () => void; children: ReactNode; label: string }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={on}
      title={label}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-wider transition",
        on ? "border-silver/50 bg-silver/10 text-platinum" : "border-titanium/15 text-slate hover:border-titanium/35 hover:text-platinum",
      )}
    >
      {children}
    </button>
  );
}

/* ── Illustrative schematic of the same board ───────────────────────────── */
function Schematic({ selected, onSelect }: { selected: string | null; onSelect: (id: string | null) => void }) {
  const box = (id: string, x: number, y: number, w: number, h: number, label: string, sub: string) => {
    const on = selected === id;
    return (
      <g
        role="button"
        tabIndex={0}
        aria-label={`${label} ${sub}`}
        onClick={() => onSelect(on ? null : id)}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onSelect(on ? null : id))}
        className="cursor-pointer outline-none"
      >
        <rect x={x} y={y} width={w} height={h} rx="4" fill={on ? "rgba(212,212,212,0.12)" : "#0F0F0F"} stroke={on ? "#D4D4D4" : "#B5B5B5"} strokeOpacity={on ? 1 : 0.6} strokeWidth="1.5" />
        <text x={x + w / 2} y={y - 8} textAnchor="middle" fontSize="12" fill="#FAFAFA" fontFamily="var(--font-mono)">{label}</text>
        <text x={x + w / 2} y={y + h + 16} textAnchor="middle" fontSize="10" fill="#A1A1A1" fontFamily="var(--font-mono)">{sub}</text>
      </g>
    );
  };
  const wire = "#F5F5F5";
  const gnd = (x: number, y: number) => (
    <g stroke="#B5B5B5" strokeWidth="1.5">
      <line x1={x - 9} y1={y} x2={x + 9} y2={y} />
      <line x1={x - 5} y1={y + 4} x2={x + 5} y2={y + 4} />
      <line x1={x - 2} y1={y + 8} x2={x + 2} y2={y + 8} />
    </g>
  );
  return (
    <svg viewBox="0 0 900 520" className="h-full w-full" role="img" aria-label="Illustrative schematic of a microcontroller breakout board">
      <rect width="900" height="520" fill="#0A0A0A" />
      <g stroke="#ffffff" strokeOpacity="0.03">
        {Array.from({ length: 45 }).map((_, i) => <line key={`v${i}`} x1={i * 20} y1="0" x2={i * 20} y2="520" />)}
        {Array.from({ length: 26 }).map((_, i) => <line key={`h${i}`} x1="0" y1={i * 20} x2="900" y2={i * 20} />)}
      </g>
      <g fill="none" stroke={wire} strokeWidth="1.6">
        {/* VBUS → LDO */}
        <path d="M 120 190 H 200 V 120 H 240" />
        {/* LDO → +3V3 rail → MCU VDD */}
        <path d="M 330 120 H 470" />
        <path d="M 400 120 V 160" />
        {/* D+ D− */}
        <path d="M 120 220 H 470" />
        <path d="M 120 245 H 470" />
        {/* crystal */}
        <path d="M 470 300 H 420 V 380" />
        <path d="M 470 325 H 440 V 380" />
        {/* reset */}
        <path d="M 470 350 H 455 V 450 H 380" />
        {/* GPIO → header */}
        {Array.from({ length: 8 }).map((_, i) => <path key={i} d={`M 630 ${150 + i * 22} H 760`} />)}
        {/* LED */}
        <path d="M 630 345 H 670" />
        <path d="M 720 345 H 750" />
      </g>
      <text x="410" y="110" fontSize="11" fill="#D4D4D4" fontFamily="var(--font-mono)">+3V3</text>
      <text x="140" y="183" fontSize="10" fill="#A1A1A1" fontFamily="var(--font-mono)">VBUS</text>
      <text x="140" y="214" fontSize="10" fill="#A1A1A1" fontFamily="var(--font-mono)">USB_D+</text>
      <text x="140" y="239" fontSize="10" fill="#A1A1A1" fontFamily="var(--font-mono)">USB_D−</text>

      {box("j1", 40, 170, 80, 110, "J1", "USB-C")}
      {box("u2", 240, 95, 90, 60, "U2", "LDO 3.3V")}
      {box("c3", 385, 160, 30, 34, "C3", "")}
      {box("c1", 520, 50, 30, 34, "C1", "")}
      {box("c2", 570, 50, 30, 34, "C2", "")}
      {box("u1", 470, 130, 160, 260, "U1", "MCU · LQFP-48")}
      {box("y1", 405, 380, 50, 30, "Y1", "crystal")}
      {box("sw1", 320, 435, 60, 30, "SW1", "reset")}
      {box("r1", 670, 333, 50, 24, "R1", "")}
      {box("d1", 750, 333, 40, 24, "D1", "LED")}
      {box("j2", 760, 135, 70, 185, "J2", "GPIO 1×8")}

      <path d="M 535 84 V 130 M 585 84 V 130" stroke={wire} strokeWidth="1.6" />
      {gnd(285, 175)}
      <line x1="285" y1="155" x2="285" y2="175" stroke={wire} strokeWidth="1.6" />
      {gnd(400, 214)}
      <line x1="400" y1="194" x2="400" y2="214" stroke={wire} strokeWidth="1.6" />
      {gnd(80, 300)}
      <line x1="80" y1="280" x2="80" y2="300" stroke={wire} strokeWidth="1.6" />
      {gnd(310, 470)}
      <line x1="320" y1="450" x2="310" y2="450" stroke={wire} strokeWidth="1.6" />
      <line x1="310" y1="450" x2="310" y2="470" stroke={wire} strokeWidth="1.6" />
      {gnd(800, 380)}
      <path d="M 790 345 H 800 V 380" stroke={wire} strokeWidth="1.6" fill="none" />
      <text x="20" y="508" fontSize="10" fill="#A1A1A1" fontFamily="var(--font-mono)">ILLUSTRATIVE SCHEMATIC — demonstrates the viewer, not a completed project</text>
    </svg>
  );
}

export function HardwareLab() {
  const [mode, setMode] = useState<"3d" | "schematic">("3d");
  const [showTop, setTop] = useState(true);
  const [showBottom, setBottom] = useState(true);
  const [exploded, setExploded] = useState(false);
  const [signals, setSignals] = useState(true);
  const [autoRotate, setAutoRotate] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const api = useRef<PcbViewApi>(null);
  const viewer = useRef<HTMLDivElement>(null);
  const active = useInViewport(viewer);
  const flow = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: flow, offset: ["start 85%", "end 55%"] });
  const flowFill = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  const sel = components.find((c) => c.id === selected);
  const caps = hardware.capabilities.filter((c) => c.confirmed);

  const galleryKinds = [
    { kind: "image", label: "KiCad PCB screenshots", icon: ImageIcon },
    { kind: "schematic", label: "Schematic diagrams", icon: FileText },
    { kind: "step", label: "STEP 3D models", icon: Package },
    { kind: "gerber", label: "Gerber files", icon: FileArchive },
  ] as const;

  return (
    <section id="hardware" aria-label="Hardware Lab" className="relative overflow-hidden py-28 sm:py-36">
      <div className="bg-grid pointer-events-none absolute inset-0 opacity-50 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]" />
      <div className="container-site relative">
        <SectionHeading eyebrow="03 — Hardware Lab" title="Beyond Software — The Hardware Lab" intro={hardware.intro} />

        <Reveal>
          <ul className="mb-12 flex flex-wrap gap-2" aria-label="Hardware capabilities">
            {caps.map((c) => (
              <li key={c.name} className="chip !text-[11px]">
                <CircuitBoard size={11} className="text-silver" aria-hidden /> {c.name}
              </li>
            ))}
          </ul>
        </Reveal>

        {/* ── Viewer ─────────────────────────────────────────── */}
        <Reveal y={40}>
          <div className="glass overflow-hidden rounded-[28px]">
            <div className="flex flex-wrap items-center gap-2 border-b border-white/5 px-4 py-3">
              <div className="mr-2 flex rounded-lg border border-titanium/15 p-0.5" role="tablist" aria-label="Viewer mode">
                {(["3d", "schematic"] as const).map((m) => (
                  <button key={m} role="tab" aria-selected={mode === m} onClick={() => setMode(m)} className={cn("flex items-center gap-1.5 rounded-md px-3 py-1 font-mono text-[10px] uppercase tracking-wider", mode === m ? "bg-white/10 text-platinum" : "text-slate")}>
                    {m === "3d" ? <Box size={12} aria-hidden /> : <FileText size={12} aria-hidden />} {m === "3d" ? "3D view" : "Schematic"}
                  </button>
                ))}
              </div>
              {mode === "3d" && (
                <>
                  <Toggle on={showTop} onClick={() => setTop((v) => !v)} label="Front copper layer">F.Cu</Toggle>
                  <Toggle on={showBottom} onClick={() => setBottom((v) => !v)} label="Back copper layer">B.Cu</Toggle>
                  <Toggle on={exploded} onClick={() => setExploded((v) => !v)} label="Exploded layer view"><Layers3 size={12} aria-hidden /> Explode</Toggle>
                  <Toggle on={signals} onClick={() => setSignals((v) => !v)} label="Animated signal paths"><Activity size={12} aria-hidden /> Signals</Toggle>
                  <Toggle on={autoRotate} onClick={() => setAutoRotate((v) => !v)} label="Auto-rotate 360°"><Rotate3d size={12} aria-hidden /> 360°</Toggle>
                  <div className="ml-auto flex gap-1">
                    <button onClick={() => api.current?.zoom(0.8)} className="rounded-lg border border-titanium/15 p-1.5 text-slate hover:text-platinum" aria-label="Zoom in"><Plus size={14} /></button>
                    <button onClick={() => api.current?.zoom(1.25)} className="rounded-lg border border-titanium/15 p-1.5 text-slate hover:text-platinum" aria-label="Zoom out"><Minus size={14} /></button>
                    <button onClick={() => api.current?.flip()} className="rounded-lg border border-titanium/15 p-1.5 text-slate hover:text-platinum" aria-label="Flip to other side"><FlipVertical2 size={14} /></button>
                    <button onClick={() => api.current?.reset()} className="rounded-lg border border-titanium/15 p-1.5 text-slate hover:text-platinum" aria-label="Reset view"><RotateCcw size={14} /></button>
                  </div>
                </>
              )}
            </div>

            <div className="grid lg:grid-cols-[1fr_300px]">
              <div ref={viewer} className="relative h-[440px] bg-[radial-gradient(ellipse_at_center,#161616_0%,#050505_75%)] sm:h-[520px]">
                {mode === "3d" ? (
                  <PCB3D
                    apiRef={api}
                    active={active}
                    showTop={showTop}
                    showBottom={showBottom}
                    exploded={exploded}
                    signals={signals}
                    autoRotate={autoRotate}
                    selected={selected}
                    onSelect={setSelected}
                    fallback={<Schematic selected={selected} onSelect={setSelected} />}
                  />
                ) : (
                  <Schematic selected={selected} onSelect={setSelected} />
                )}
                <div className="pointer-events-none absolute left-4 top-4 flex flex-col items-start gap-1">
                  <span className="demo-badge">Illustrative model</span>
                  <span className="font-mono text-[10px] text-slate">Not a completed board · replace with your KiCad export</span>
                </div>
                {mode === "3d" && (
                  <p className="pointer-events-none absolute bottom-3 left-4 font-mono text-[10px] text-slate">Drag to rotate · scroll/pinch to zoom · click a part to inspect</p>
                )}
              </div>

              <aside className="border-t border-white/5 p-5 lg:border-l lg:border-t-0" aria-label="Component inspector">
                <p className="eyebrow mb-3 flex items-center gap-1.5 !text-[10px]"><ScanSearch size={12} aria-hidden /> Inspector</p>
                <div className="min-h-[120px]" aria-live="polite">
                  {sel ? (
                    <motion.div key={sel.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
                      <p className="font-mono text-2xl text-silver">{sel.ref}</p>
                      <p className="mt-1 font-display text-lg text-platinum">{sel.name}</p>
                      <p className="mt-1 font-mono text-[11px] text-titanium">Package: {sel.pkg}</p>
                      <p className="mt-3 text-sm leading-relaxed text-slate">{sel.role}</p>
                    </motion.div>
                  ) : (
                    <p className="text-sm text-slate">Select a component on the board, in the schematic, or from the list below.</p>
                  )}
                </div>
                <ul className="mt-5 grid grid-cols-3 gap-1.5">
                  {components.map((c) => (
                    <li key={c.id}>
                      <button
                        onClick={() => setSelected(selected === c.id ? null : c.id)}
                        aria-pressed={selected === c.id}
                        title={c.name}
                        className={cn("w-full rounded-md border py-1.5 font-mono text-[11px] transition", selected === c.id ? "border-silver/60 bg-silver/10 text-platinum" : "border-titanium/15 text-slate hover:text-platinum")}
                      >
                        {c.ref}
                      </button>
                    </li>
                  ))}
                </ul>
              </aside>
            </div>
          </div>
        </Reveal>

        {/* ── Workflow ───────────────────────────────────────── */}
        <div className="mt-24">
          <h3 className="mb-10 text-2xl font-medium text-platinum sm:text-3xl">PCB design workflow</h3>
          <div className="relative">
          <div className="absolute left-[7px] top-0 h-full w-px bg-titanium/15 md:left-0 md:top-[7px] md:h-px md:w-full" aria-hidden />
          <motion.div className="absolute left-[7px] top-0 h-full w-px origin-top bg-gradient-to-b from-accent to-silver md:hidden" style={{ scaleY: flowFill }} aria-hidden />
          <motion.div className="absolute left-0 top-[7px] hidden h-px w-full origin-left bg-gradient-to-r from-accent to-silver md:block" style={{ scaleX: flowFill }} aria-hidden />
          <ol ref={flow} className="relative grid gap-6 md:grid-cols-7 md:gap-3">
            {hardware.workflow.map((s, i) => (
              <Reveal as="li" key={s.step} delay={i * 0.06} className="relative pl-8 md:pl-0 md:pt-8">
                <span className="absolute left-0 top-0 h-[15px] w-[15px] rounded-full border-2 border-silver bg-obsidian shadow-[0_0_10px_#D4D4D4]" aria-hidden />
                <p className="font-mono text-[10px] text-silver">0{i + 1}</p>
                <p className="mt-1 font-display text-sm font-medium text-platinum">{s.step}</p>
                <p className="mt-1 text-xs leading-relaxed text-slate">{s.body}</p>
              </Reveal>
            ))}
          </ol>
          </div>
        </div>

        {/* ── Gallery ────────────────────────────────────────── */}
        <div className="mt-24">
          <h3 className="mb-3 text-2xl font-medium text-platinum sm:text-3xl">Design files</h3>
          <p className="mb-8 max-w-2xl text-slate">KiCad screenshots, schematics, STEP models and Gerber files from real boards.</p>
          {hardware.gallery.length ? (
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {hardware.gallery.map((g) => (
                <li key={g.src} className="glass overflow-hidden rounded-2xl">
                  {g.kind === "image" || g.kind === "schematic" ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={g.src} alt={g.title} loading="lazy" className="aspect-[4/3] w-full object-cover" />
                  ) : (
                    <a href={g.src} download className="flex aspect-[4/3] items-center justify-center text-titanium hover:text-platinum">
                      <FileArchive size={28} aria-hidden />
                    </a>
                  )}
                  <div className="p-3">
                    <p className="text-sm text-platinum">{g.title}</p>
                    {g.caption && <p className="text-xs text-slate">{g.caption}</p>}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {galleryKinds.map((k) => (
                <li key={k.kind}>
                  <Placeholder label={k.label} path="/public/gallery/pcb/" className="aspect-[4/3]" />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
