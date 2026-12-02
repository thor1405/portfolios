"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useState, type ReactNode } from "react";
import { ChevronDown, ExternalLink, Check } from "lucide-react";
import { projects, type Project, type ProjectId } from "@/content/portfolio";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { TiltCard } from "@/components/ui/TiltCard";
import { LinkOrHint } from "@/components/ui/LinkOrHint";
import { Placeholder } from "@/components/ui/Placeholder";
import { BrandIcon } from "@/components/ui/BrandIcon";
import { FinCoreDashboard, FinCoreArchitecture } from "@/components/projects/FinCoreShowcase";
import { ChatDemo } from "@/components/projects/ChatDemo";
import { PharmacyDemo } from "@/components/projects/PharmacyDemo";
import { StoreDemo } from "@/components/projects/StoreDemo";
import { AwarenessDemo } from "@/components/projects/AwarenessDemo";
import { cn } from "@/lib/utils";

const demos: Record<Exclude<ProjectId, "fincore">, () => ReactNode> = {
  chat: () => <ChatDemo />,
  pharmacy: () => <PharmacyDemo />,
  ecommerce: () => <StoreDemo />,
  awareness: () => <AwarenessDemo />,
};

function ProjectLinks({ p }: { p: Project }) {
  return (
    <div className="flex flex-wrap gap-2">
      <LinkOrHint href={p.github} hint="GitHub repo URL" className="glass inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs text-platinum hover:border-titanium/30">
        <BrandIcon icon="github" name="GitHub" size={14} mono /> Source
      </LinkOrHint>
      <LinkOrHint href={p.live} hint="Live demo URL" className="inline-flex items-center gap-2 rounded-full bg-accent px-4 py-2 text-xs text-obsidian hover:bg-[#A3A3A3]">
        Live demo <ExternalLink size={13} aria-hidden />
      </LinkOrHint>
    </div>
  );
}

function CaseStudy({ p }: { p: Project }) {
  const [open, setOpen] = useState(false);
  const id = `case-${p.id}`;
  return (
    <div className="mt-6">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={id}
        className="group inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-silver"
      >
        {open ? "Close case study" : "Read case study"}
        <ChevronDown size={14} className={cn("transition-transform duration-300", open && "rotate-180")} aria-hidden />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={id}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="grid gap-6 pt-6 md:grid-cols-2">
              <div>
                <h4 className="mb-3 font-mono text-[11px] uppercase tracking-[0.2em] text-slate">Key features</h4>
                <ul className="space-y-2">
                  {p.features.map((f) => (
                    <li key={f} className="flex gap-2 text-sm text-titanium">
                      <Check size={14} className="mt-0.5 shrink-0 text-silver" aria-hidden /> {f}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="mb-3 font-mono text-[11px] uppercase tracking-[0.2em] text-slate">Technical challenges</h4>
                <ul className="space-y-3">
                  {p.challenges.map((c) => (
                    <li key={c.title} className="rounded-xl border border-white/5 bg-white/[0.02] p-3">
                      <p className="text-sm font-medium text-platinum">{c.title}</p>
                      <p className="mt-1 text-sm text-slate">{c.body}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="mt-6">
              {p.screenshots.length ? (
                <div className="grid gap-3 sm:grid-cols-2">
                  {p.screenshots.map((s) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img key={s} src={s} alt={`${p.title} screenshot`} loading="lazy" className="rounded-xl border border-white/10" />
                  ))}
                </div>
              ) : (
                <Placeholder label={`${p.title} screenshots`} path={`/public/gallery/projects/${p.id}-*.png`} />
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Meta({ p, large }: { p: Project; large?: boolean }) {
  return (
    <>
      <div className="flex items-center gap-3 font-mono text-xs text-slate">
        <span className="text-silver">{p.index}</span>
        <span className="h-px w-8 bg-titanium/30" />
        <span>{p.period}</span>
      </div>
      <h3 className={cn("mt-4 font-semibold text-platinum", large ? "text-4xl sm:text-5xl" : "text-2xl sm:text-3xl")}>{p.title}</h3>
      <p className="mt-1 text-titanium">{p.subtitle}</p>
      <p className="mt-5 leading-relaxed text-slate">{p.description}</p>
      <ul className="mt-5 flex flex-wrap gap-1.5" aria-label="Technology stack">
        {p.stack.map((s) => (
          <li key={s} className="chip">{s}</li>
        ))}
      </ul>
    </>
  );
}

export function Projects() {
  const [flag, ...rest] = projects;
  return (
    <section id="projects" aria-label="Featured projects" className="relative py-28 sm:py-36">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[600px] bg-[radial-gradient(ellipse_at_top,rgba(245,245,245,0.12),transparent_60%)]" />
      <div className="container-site relative">
        <SectionHeading
          eyebrow="02 — Featured Projects"
          title="Platforms built end to end."
          intro="From an AI-assisted ERP running on self-hosted hardware to real-time messaging and commerce. Each preview below is an interactive recreation, labelled as a demo where it uses sample data."
        />

        {/* Flagship */}
        <article className="glass overflow-hidden rounded-[28px] p-5 sm:p-8 lg:p-10" aria-labelledby="p-fincore">
          <div className="mb-8 flex items-center gap-2">
            <span className="rounded-full bg-gradient-to-r from-accent to-silver px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-obsidian">Flagship</span>
          </div>
          <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
            <div>
              <span id="p-fincore" className="sr-only">{flag.title}</span>
              <Meta p={flag} large />
              <ul className="mt-6 grid gap-2 sm:grid-cols-2">
                {flag.features.slice(0, 6).map((f) => (
                  <li key={f} className="flex gap-2 text-sm text-titanium">
                    <Check size={14} className="mt-0.5 shrink-0 text-silver" aria-hidden /> {f}
                  </li>
                ))}
              </ul>
              <div className="mt-6">
                <ProjectLinks p={flag} />
              </div>
            </div>
            <Reveal y={40}>
              <TiltCard max={5}>
                <FinCoreDashboard />
              </TiltCard>
            </Reveal>
          </div>
          <div className="mt-10">
            <FinCoreArchitecture />
          </div>
          <CaseStudy p={flag} />
        </article>

        {/* Remaining projects */}
        <div className="mt-24 space-y-28">
          {rest.map((p, i) => (
            <article key={p.id} className="grid items-center gap-10 lg:grid-cols-2" aria-label={p.title}>
              <Reveal className={cn(i % 2 === 1 && "lg:order-2")}>
                <Meta p={p} />
                <div className="mt-6">
                  <ProjectLinks p={p} />
                </div>
                <CaseStudy p={p} />
              </Reveal>
              <Reveal delay={0.1} y={40} className={cn(i % 2 === 1 && "lg:order-1")}>
                <TiltCard max={4}>{demos[p.id as Exclude<ProjectId, "fincore">]()}</TiltCard>
              </Reveal>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
