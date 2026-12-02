"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { Check, MapPin } from "lucide-react";
import { BrowserFrame } from "./BrowserFrame";
import { useLive, useTicker } from "./useLive";

const checks = [
  "Text contrast ≥ 4.5 : 1",
  "Visible keyboard focus",
  "Logical heading order",
  "Alt text on images",
  "Readable line length & spacing",
  "No flashing content",
];

// Sample resource types for the finder animation (illustrative only).
const resources = [
  { name: "Early intervention centre", x: 28, y: 32 },
  { name: "Parent support group", x: 70, y: 26 },
  { name: "Speech therapy clinic", x: 62, y: 70 },
  { name: "Inclusive school", x: 24, y: 68 },
];

export function AwarenessDemo() {
  const { ref, live } = useLive();
  const [readable, setReadable] = useState(false);
  const [done, setDone] = useState(0);
  const [found, setFound] = useState(0);

  useTicker(live, 900, () => setDone((d) => (d >= checks.length + 2 ? 0 : d + 1)));
  useTicker(live, 1400, () => setFound((f) => (f >= resources.length + 1 ? 0 : f + 1)));

  const score = Math.round((Math.min(done, checks.length) / checks.length) * 100);

  return (
    <BrowserFrame url="awareness-site / resources">
      <div ref={ref} className={`bg-[#121212] p-5 transition-all ${readable ? "text-[14px] leading-7 tracking-wide" : "text-[12px] leading-relaxed"}`}>
        <div className="mb-4 flex items-center justify-between gap-3">
          <p className="font-display font-medium text-platinum">Inclusive by design</p>
          <button onClick={() => setReadable((r) => !r)} aria-pressed={readable} className="rounded-full border border-titanium/20 px-3 py-1 font-mono text-[10px] text-titanium hover:border-white/50">
            {readable ? "Standard text" : "Readable mode"}
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {/* Resource finder */}
          <div className="rounded-xl border border-white/5 bg-white/[0.03] p-3">
            <p className="mb-2 font-mono text-[9px] uppercase tracking-wider text-slate">Find support nearby</p>
            <div className="relative aspect-square overflow-hidden rounded-lg border border-white/5 bg-[radial-gradient(circle,rgba(255,255,255,0.06)_1px,transparent_1px)] [background-size:12px_12px]">
              {[30, 60, 90].map((s) => (
                <span key={s} className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/10" style={{ width: `${s}%`, height: `${s}%` }} />
              ))}
              {live && (
                <motion.span
                  aria-hidden
                  className="absolute left-1/2 top-1/2 h-1/2 w-1/2 origin-top-left"
                  style={{ background: "conic-gradient(from 0deg, rgba(255,255,255,0.18), transparent 25%)" }}
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 4, ease: "linear" }}
                />
              )}
              <span className="absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_10px_#fff]" />
              <AnimatePresence>
                {resources.slice(0, found).map((r) => (
                  <motion.span
                    key={r.name}
                    initial={{ scale: 0, opacity: 0, y: -8 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ type: "spring", stiffness: 300, damping: 15 }}
                    className="absolute -translate-x-1/2 -translate-y-full text-white"
                    style={{ left: `${r.x}%`, top: `${r.y}%` }}
                  >
                    <MapPin size={16} fill="currentColor" className="text-white" aria-hidden />
                  </motion.span>
                ))}
              </AnimatePresence>
            </div>
            <ul className="mt-2 min-h-[64px] space-y-0.5">
              <AnimatePresence>
                {resources.slice(0, found).map((r) => (
                  <motion.li key={r.name} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="truncate text-[10px] text-titanium">
                    {r.name}
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          </div>

          {/* WCAG checklist */}
          <div className="rounded-xl border border-white/5 bg-white/[0.03] p-3">
            <div className="mb-2 flex items-center justify-between">
              <p className="font-mono text-[9px] uppercase tracking-wider text-slate">WCAG 2.1 audit</p>
              <span className="font-mono text-[10px] text-platinum">{score}%</span>
            </div>
            <div className="mb-3 h-1 overflow-hidden rounded-full bg-white/5">
              <motion.div className="h-full rounded-full bg-white" animate={{ width: `${score}%` }} transition={{ duration: 0.5 }} />
            </div>
            <ul className="space-y-1.5">
              {checks.map((c, i) => {
                const ok = i < done;
                return (
                  <li key={c} className="flex items-center gap-2">
                    <motion.span
                      animate={{ backgroundColor: ok ? "rgba(255,255,255,1)" : "rgba(255,255,255,0)", scale: ok && i === done - 1 ? [1, 1.3, 1] : 1 }}
                      className="flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full border border-white/40"
                    >
                      {ok && <Check size={9} strokeWidth={3} className="text-black" aria-hidden />}
                    </motion.span>
                    <span className={ok ? "text-platinum" : "text-slate"}>{c}</span>
                  </li>
                );
              })}
            </ul>
            <p className="mt-3 text-[10px] text-slate">Designed for neurodivergent visitors · donation forms · SEO &amp; analytics</p>
          </div>
        </div>
        <p className="mt-3 font-mono text-[9px] text-slate/70">Illustration of the project&apos;s inclusive-design principles; locations and audit are animated samples.</p>
      </div>
    </BrowserFrame>
  );
}
