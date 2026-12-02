"use client";
import { useRef } from "react";
import { motion } from "framer-motion";
import { Code2, Workflow, BrainCircuit, Network, CircuitBoard, Server, GraduationCap, MapPin, type LucideIcon } from "lucide-react";
import { about, education, profile } from "@/content/portfolio";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { Motherboard3D } from "@/components/three/Scene3D";
import { Placeholder } from "@/components/ui/Placeholder";
import { useInViewport } from "@/hooks/useInViewport";

const icons: Record<string, LucideIcon> = { Code2, Workflow, BrainCircuit, Network, CircuitBoard, Server };

export function About() {
  const visual = useRef<HTMLDivElement>(null);
  const active = useInViewport(visual);
  return (
    <section id="about" aria-label="About" className="relative py-28 sm:py-36">
      <div className="container-site">
        <div className="grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <SectionHeading eyebrow="01 — About" title="Software and hardware, engineered as one system." />
            <div className="space-y-6 text-lg leading-relaxed text-slate">
              {about.paragraphs.map((p, i) => (
                <Reveal key={i} delay={i * 0.08}>
                  <p className={i === 0 ? "text-platinum/90" : undefined}>{p}</p>
                </Reveal>
              ))}
            </div>
          </div>

          <div className="relative lg:col-span-5">
            <Reveal className="glass relative aspect-square overflow-hidden rounded-3xl" y={40}>
              <div ref={visual} className="absolute inset-0">
                <div className="bg-grid absolute inset-0 opacity-60" />
                <Motherboard3D active={active} fallback={<div className="h-full w-full bg-gradient-to-br from-accent/10 to-silver/5" />} />
              </div>
              <span className="pointer-events-none absolute bottom-3 left-4 font-mono text-[10px] text-slate">Move your cursor to orbit</span>
            </Reveal>
            <Reveal delay={0.1}>
              <div className="mt-4 flex items-stretch justify-between gap-3">
                <div className="glass flex-1 rounded-2xl p-4">
                  <div className="flex items-center gap-2 text-xs text-silver">
                    <GraduationCap size={14} aria-hidden /> <span className="font-mono uppercase tracking-wider">Education</span>
                  </div>
                  <p className="mt-2 font-display text-sm font-medium text-platinum">{education.degree}</p>
                  <p className="text-xs text-slate">
                    {education.school}, {education.city}
                  </p>
                  <p className="mt-1 font-mono text-[11px] text-titanium">Expected graduation: {education.expected}</p>
                </div>
                {profile.portrait ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={profile.portrait} alt={`Portrait of ${profile.name}`} className="h-24 w-20 rounded-xl object-cover ring-1 ring-white/10" />
                ) : (
                  <Placeholder label="Portrait" path="gallery/portrait.jpg" className="h-28 w-28 shrink-0 !p-2 !text-[9px]" />
                )}
              </div>
            </Reveal>
            <p className="mt-3 flex items-center gap-1.5 font-mono text-[11px] text-slate">
              <MapPin size={12} aria-hidden /> {profile.location}
            </p>
          </div>
        </div>

        <ul className="mt-20 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {about.capabilities.map((c, i) => {
            const Icon = icons[c.icon] ?? Code2;
            return (
              <Reveal as="li" key={c.title} delay={(i % 3) * 0.08}>
                <motion.article whileHover={{ y: -4 }} transition={{ type: "spring", stiffness: 300, damping: 22 }} className="neu group relative h-full overflow-hidden rounded-2xl p-6">
                  <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-accent/10 opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100" />
                  <div className="mb-5 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-titanium/15 bg-white/[0.03] text-silver transition-colors group-hover:border-silver/40">
                    <Icon size={20} aria-hidden />
                  </div>
                  <h3 className="text-lg font-medium text-platinum">{c.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate">{c.body}</p>
                  <span className="absolute bottom-0 left-0 h-px w-0 bg-gradient-to-r from-accent to-silver transition-all duration-700 group-hover:w-full" />
                </motion.article>
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
