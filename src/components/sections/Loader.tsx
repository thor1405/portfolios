"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { SkipForward } from "lucide-react";

export const BOOT_EVENT = "jc:booted";
const KEY = "jc-visited";

function finishBoot() {
  document.documentElement.dataset.booted = "true";
  window.dispatchEvent(new Event(BOOT_EVENT));
}

/** Brief "system boot" intro. Skipped automatically for returning visitors and reduced-motion users. */
export function Loader() {
  const [show, setShow] = useState(true);
  const [progress, setProgress] = useState(0);
  const [lines, setLines] = useState<string[]>([]);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let returning = false;
    try {
      returning = localStorage.getItem(KEY) === "1";
      localStorage.setItem(KEY, "1");
    } catch {}
    if (reduced || returning) {
      setShow(false);
      finishBoot();
      return;
    }
    document.documentElement.style.overflow = "hidden";

    let webgl = "UNAVAILABLE — STATIC MODE";
    try {
      const c = document.createElement("canvas");
      if (c.getContext("webgl2") || c.getContext("webgl")) webgl = "OK";
    } catch {}
    const steps = [
      "POWER RAILS ............ OK",
      "CLOCK SYNC ............. OK",
      `WEBGL CONTEXT .......... ${webgl}`,
      "LOADING PORTFOLIO ...... OK",
    ];
    const timers = steps.map((l, i) => setTimeout(() => setLines((p) => [...p, l]), 250 + i * 380));

    const start = performance.now();
    const DURATION = 2200;
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / DURATION);
      setProgress(1 - Math.pow(1 - p, 2.2));
      if (p < 1) raf = requestAnimationFrame(tick);
      else setTimeout(() => setShow(false), 250);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      timers.forEach(clearTimeout);
      cancelAnimationFrame(raf);
    };
  }, []);

  const skip = () => setShow(false);

  useEffect(() => {
    if (!show) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && skip();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [show]);

  return (
    <AnimatePresence
      onExitComplete={() => {
        document.documentElement.style.overflow = "";
        finishBoot();
      }}
    >
      {show && (
        <motion.div
          key="loader"
          role="status"
          aria-live="polite"
          aria-label="Loading portfolio"
          className="fixed inset-0 z-[200] flex items-center justify-center overflow-hidden bg-obsidian"
          exit={{ opacity: 0, scale: 1.08, filter: "blur(10px)" }}
          transition={{ duration: 0.9, ease: [0.7, 0, 0.2, 1] }}
        >
          {/* circuit traces drawing in */}
          <svg className="absolute inset-0 h-full w-full opacity-60" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" aria-hidden>
            {Array.from({ length: 18 }).map((_, i) => {
              const y = 60 + i * 42;
              const left = i % 2 === 0;
              const d = left
                ? `M 0 ${y} H ${260 + (i % 5) * 30} L ${300 + (i % 5) * 30} ${y + 40} H 480`
                : `M 1200 ${y} H ${940 - (i % 5) * 30} L ${900 - (i % 5) * 30} ${y - 40} H 720`;
              return (
                <motion.path
                  key={i}
                  d={d}
                  fill="none"
                  stroke={i % 3 === 0 ? "#D4D4D4" : "#262626"}
                  strokeWidth={1.4}
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 1.4, delay: i * 0.05, ease: "easeInOut" }}
                />
              );
            })}
          </svg>
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_10%,#050505_70%)]" />

          <div className="relative z-10 w-[min(520px,88vw)]">
            <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="font-display text-4xl font-semibold tracking-[0.18em] text-platinum sm:text-5xl">
              JOHAN COLACO
            </motion.p>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.35 }} className="mt-3 font-mono text-[11px] tracking-[0.35em] text-silver">
              INITIALIZING DIGITAL EXPERIENCE
            </motion.p>

            <div className="mt-8 h-[3px] w-full overflow-hidden rounded-full bg-white/5">
              <div className="h-full rounded-full bg-gradient-to-r from-accent to-silver shadow-[0_0_12px_#D4D4D4]" style={{ width: `${progress * 100}%` }} />
            </div>
            <div className="mt-2 flex justify-between font-mono text-[10px] text-slate">
              <span>SYS/BOOT</span>
              <span>{Math.round(progress * 100).toString().padStart(3, "0")}%</span>
            </div>

            <ul className="mt-6 space-y-1 font-mono text-[11px] text-slate">
              {lines.map((l) => (
                <motion.li key={l} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-silver shadow-[0_0_6px_#D4D4D4]" />
                  {l}
                </motion.li>
              ))}
            </ul>
          </div>

          <button
            onClick={skip}
            className="absolute bottom-8 right-8 z-10 inline-flex items-center gap-2 rounded-full border border-titanium/20 px-4 py-2 font-mono text-[11px] text-titanium transition hover:border-silver/50 hover:text-platinum"
          >
            Skip intro <SkipForward size={13} aria-hidden />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Hook for components that should wait for the boot sequence. */
export function useBooted() {
  const [booted, setBooted] = useState(false);
  useEffect(() => {
    if (document.documentElement.dataset.booted === "true") setBooted(true);
    const on = () => setBooted(true);
    window.addEventListener(BOOT_EVENT, on);
    return () => window.removeEventListener(BOOT_EVENT, on);
  }, []);
  return booted;
}
