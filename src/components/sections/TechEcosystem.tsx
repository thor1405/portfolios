"use client";
import { motion } from "framer-motion";
import { useMemo, useRef, useState } from "react";
import { tech, techCategories, type TechCategory } from "@/content/portfolio";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { BrandIcon } from "@/components/ui/BrandIcon";
import { Processor3D } from "@/components/three/Scene3D";
import { useInViewport } from "@/hooks/useInViewport";
import { cn } from "@/lib/utils";

const catColor = Object.fromEntries(techCategories.map((c) => [c.id, c.color])) as Record<TechCategory, string>;
const catLabel = Object.fromEntries(techCategories.map((c) => [c.id, c.label])) as Record<TechCategory, string>;

export function TechEcosystem() {
  const [hover, setHover] = useState<string | null>(null);
  const [cat, setCat] = useState<TechCategory | null>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const active = useInViewport(wrap);

  const hovered = tech.find((t) => t.name === hover);
  const activeCat = hovered?.category ?? cat;

  // Distribute nodes around the processor: each category owns an arc, alternating two radii.
  const placed = useMemo(() => {
    const ordered = techCategories.flatMap((c) => tech.filter((t) => t.category === c.id));
    const gap = 0.12; // radians between categories
    const usable = Math.PI * 2 - gap * techCategories.length;
    const step = usable / ordered.length;
    let a = -Math.PI / 2;
    let prev: TechCategory | null = null;
    return ordered.map((t, i) => {
      if (prev && prev !== t.category) a += gap;
      prev = t.category;
      const r = i % 2 ? 0.37 : 0.46;
      const pos = { x: 0.5 + Math.cos(a) * r, y: 0.5 + Math.sin(a) * r };
      a += step;
      return { ...t, ...pos };
    });
  }, []);

  const highlight = (t: (typeof tech)[number]) => !activeCat || t.category === activeCat;

  return (
    <section id="stack" aria-label="Tech stack" className="relative py-28 sm:py-36">
      <div className="container-site">
        <SectionHeading
          eyebrow="04 — Technology Ecosystem"
          title="One processor. Many connected systems."
          intro="The tools I work with, grouped by layer. Hover or focus a technology to see its category and where it appears in this portfolio. No self-rated percentages, just where each one has been used."
        />

        <div className="grid gap-10 lg:grid-cols-[1fr_320px]">
          {/* Radial ecosystem (large screens) */}
          <div ref={wrap} className="relative mx-auto hidden aspect-square w-full max-w-[720px] lg:block">
            <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" aria-hidden>
              <circle cx="50" cy="50" r="37" fill="none" stroke="#B5B5B5" strokeOpacity=".07" strokeWidth=".2" />
              <circle cx="50" cy="50" r="46" fill="none" stroke="#B5B5B5" strokeOpacity=".07" strokeWidth=".2" />
              {placed.map((t) => {
                const on = highlight(t);
                const isHover = hover === t.name;
                return (
                  <line
                    key={t.name}
                    x1="50"
                    y1="50"
                    x2={t.x * 100}
                    y2={t.y * 100}
                    stroke={on && activeCat ? catColor[t.category] : "#262626"}
                    strokeOpacity={isHover ? 1 : on ? (activeCat ? 0.55 : 0.35) : 0.08}
                    strokeWidth={isHover ? 0.35 : 0.15}
                    style={{ transition: "all .3s" }}
                  />
                );
              })}
            </svg>
            <div className="absolute left-1/2 top-1/2 h-[34%] w-[34%] -translate-x-1/2 -translate-y-1/2">
              <Processor3D active={active} highlight={activeCat ? catColor[activeCat] : null} fallback={<div className="h-full w-full rounded-3xl border border-titanium/20 bg-gradient-to-br from-titanium/20 to-transparent" />} />
            </div>
            {placed.map((t) => {
              const on = highlight(t);
              return (
                <button
                  key={t.name}
                  onMouseEnter={() => setHover(t.name)}
                  onMouseLeave={() => setHover(null)}
                  onFocus={() => setHover(t.name)}
                  onBlur={() => setHover(null)}
                  aria-label={`${t.name}, ${catLabel[t.category]}. Used in: ${t.usedIn.join(", ")}`}
                  style={{ left: `${t.x * 100}%`, top: `${t.y * 100}%`, borderColor: hover === t.name ? catColor[t.category] : undefined }}
                  className={cn(
                    "neu absolute flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full transition-all duration-300",
                    on ? "opacity-100" : "opacity-25",
                    hover === t.name && "z-10 scale-125",
                  )}
                >
                  <BrandIcon icon={t.icon} name={t.name} size={18} />
                </button>
              );
            })}
          </div>

          {/* Grouped list (all screens: legend + accessible list) */}
          <div className="space-y-6">
            <div className="glass min-h-[150px] rounded-2xl p-5" aria-live="polite">
              {hovered ? (
                <motion.div key={hovered.name} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
                  <div className="flex items-center gap-3">
                    <BrandIcon icon={hovered.icon} name={hovered.name} size={26} />
                    <p className="font-display text-xl text-platinum">{hovered.name}</p>
                  </div>
                  <p className="mt-2 font-mono text-[11px]" style={{ color: catColor[hovered.category] }}>{catLabel[hovered.category]}</p>
                  <p className="mt-3 text-sm text-slate">
                    <span className="text-titanium">Used in:</span> {hovered.usedIn.join(" · ")}
                  </p>
                </motion.div>
              ) : (
                <p className="text-sm text-slate">Hover or focus any technology to see its category and where it is used.</p>
              )}
            </div>

            {techCategories.map((c) => (
              <div key={c.id} onMouseEnter={() => setCat(c.id)} onMouseLeave={() => setCat(null)}>
                <p className="mb-2 flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider" style={{ color: c.color }}>
                  <span className="h-1.5 w-1.5 rounded-full" style={{ background: c.color }} /> {c.label}
                </p>
                <ul className="flex flex-wrap gap-1.5">
                  {tech
                    .filter((t) => t.category === c.id)
                    .map((t) => (
                      <li key={t.name}>
                        <button
                          onMouseEnter={() => setHover(t.name)}
                          onMouseLeave={() => setHover(null)}
                          onFocus={() => setHover(t.name)}
                          onBlur={() => setHover(null)}
                          className={cn("chip transition", hover === t.name ? "border-silver/50 text-platinum" : activeCat && activeCat !== c.id ? "opacity-40" : "")}
                        >
                          <BrandIcon icon={t.icon} name={t.name} size={12} />
                          {t.name}
                        </button>
                      </li>
                    ))}
                </ul>
              </div>
            ))}
            <p className="font-mono text-[10px] text-slate/60">Logos via Simple Icons; trademarks belong to their owners.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
