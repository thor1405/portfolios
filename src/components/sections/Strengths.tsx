"use client";
import { motion } from "framer-motion";
import { Clock, Mic, Users, Zap, Smartphone, TrendingUp, Presentation, Globe, GitBranch, CircuitBoard, type LucideIcon } from "lucide-react";
import { strengths, interests } from "@/content/portfolio";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { cn } from "@/lib/utils";

const strengthIcons: LucideIcon[] = [Clock, Mic, Users, Zap];
const interestIcons: LucideIcon[] = [Smartphone, TrendingUp, Presentation, Globe, GitBranch, CircuitBoard];

function Tile({ icon: Icon, label, className, kind }: { icon: LucideIcon; label: string; className?: string; kind: string }) {
  return (
    <motion.div whileHover="hover" initial="rest" animate="rest" className={cn("group relative h-full overflow-hidden rounded-2xl p-5", className)}>
      <motion.span
        variants={{ rest: { rotate: 0, scale: 1 }, hover: { rotate: -8, scale: 1.12 } }}
        transition={{ type: "spring", stiffness: 300, damping: 15 }}
        className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-titanium/15 text-silver"
      >
        <Icon size={18} strokeWidth={1.5} aria-hidden />
      </motion.span>
      <p className="mt-6 font-mono text-[10px] uppercase tracking-widest text-slate">{kind}</p>
      <p className="mt-1 font-display text-lg font-medium text-platinum">{label}</p>
      <motion.span
        variants={{ rest: { scaleX: 0 }, hover: { scaleX: 1 } }}
        transition={{ duration: 0.5 }}
        className="absolute bottom-0 left-0 h-px w-full origin-left bg-gradient-to-r from-accent to-silver"
      />
    </motion.div>
  );
}

export function Strengths() {
  return (
    <section id="strengths" aria-label="Strengths and interests" className="relative py-28 sm:py-36">
      <div className="container-site">
        <SectionHeading eyebrow="07 — Beyond the Code" title="How I work, and what I'm drawn to." />
        <ul className="grid auto-rows-[minmax(150px,auto)] grid-cols-2 gap-3 md:grid-cols-4">
          {strengths.map((s, i) => (
            <Reveal as="li" key={s} delay={i * 0.05} className={cn(i === 0 && "col-span-2 md:row-span-2")}>
              <Tile icon={strengthIcons[i] ?? Zap} label={s} kind="Strength" className={cn("glass", i === 0 && "flex flex-col justify-end bg-gradient-to-br from-accent/10 to-transparent")} />
            </Reveal>
          ))}
          {interests.map((s, i) => (
            <Reveal as="li" key={s} delay={0.2 + i * 0.05} className={cn(i === 5 && "col-span-2 md:col-span-4")}>
              <Tile icon={interestIcons[i] ?? Globe} label={s} kind="Interest" className="neu" />
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
