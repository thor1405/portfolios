"use client";
import { useRef } from "react";
import { motion } from "framer-motion";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowRight, Download, Mail } from "lucide-react";
import { profile } from "@/content/portfolio";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { useScrollTo } from "@/components/providers/SmoothScroll";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useBooted } from "./Loader";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const ease = [0.22, 1, 0.36, 1] as const;

export function Hero() {
  const section = useRef<HTMLElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const booted = useBooted();
  const scrollTo = useScrollTo();

  useGSAP(
    () => {
      if (reduced) return;
      gsap.to(content.current, {
        yPercent: -18,
        opacity: 0,
        ease: "none",
        scrollTrigger: { trigger: section.current, start: "top top", end: "70% top", scrub: true },
      });
    },
    { scope: section, dependencies: [reduced] },
  );

  const show = booted ? "show" : "hidden";
  const v = {
    hidden: { opacity: 0, y: 24 },
    show: (i: number) => ({ opacity: 1, y: 0, transition: { duration: 1, delay: 0.5 + i * 0.12, ease } }),
  };

  return (
    <section ref={section} id="home" aria-label="Introduction" className="relative flex min-h-[100svh] items-center overflow-hidden">
      {/* legibility gradients */}
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(5,5,5,0.85)_0%,rgba(5,5,5,0.6)_32%,transparent_62%)] max-md:bg-[linear-gradient(180deg,rgba(5,5,5,0.2)_0%,rgba(5,5,5,0.75)_55%,transparent_100%)]" />
      
      <div ref={content} className="container-site relative z-10 pb-24 pt-32">
        <div className="max-w-2xl">
          <motion.div custom={0} variants={v} initial="hidden" animate={show} className="mb-6 flex flex-wrap gap-2">
            {profile.roles.map((r) => (
              <span key={r} className="chip">
                <span className="h-1.5 w-1.5 rounded-full bg-silver" aria-hidden />
                {r}
              </span>
            ))}
          </motion.div>

          <h1 className="font-display text-[clamp(3rem,9vw,7.5rem)] font-semibold leading-[0.92] tracking-[-0.03em]">
            {[profile.firstName.toUpperCase(), profile.lastName.toUpperCase()].map((w, i) => (
              <span key={w} className="block overflow-hidden">
                <motion.span
                  className="metal-text block"
                  initial={{ y: "105%" }}
                  animate={booted ? { y: "0%" } : { y: "105%" }}
                  transition={{ duration: 1.2, delay: 0.25 + i * 0.12, ease }}
                >
                  {w}
                </motion.span>
              </span>
            ))}
          </h1>

          <motion.p custom={1} variants={v} initial="hidden" animate={show} className="mt-7 font-display text-xl font-medium text-platinum sm:text-2xl">
            Engineering Software. <span className="text-titanium">Designing Hardware.</span>{" "}
            <span className="accent-text animate-shimmer">Building the Future.</span>
          </motion.p>

          <motion.p custom={2} variants={v} initial="hidden" animate={show} className="mt-5 max-w-xl text-base leading-relaxed text-slate sm:text-lg">
            {profile.summary}
          </motion.p>

          <motion.div custom={3} variants={v} initial="hidden" animate={show} className="mt-10 flex flex-wrap gap-3">
            <MagneticButton onClick={() => scrollTo("projects")}>
              Explore My Work <ArrowRight size={16} aria-hidden />
            </MagneticButton>
            <MagneticButton href={profile.resume} download variant="ghost">
              Download Resume <Download size={16} aria-hidden />
            </MagneticButton>
            <MagneticButton onClick={() => scrollTo("contact")} variant="ghost">
              Get in Touch <Mail size={16} aria-hidden />
            </MagneticButton>
          </motion.div>
        </div>
      </div>

      <motion.button
        onClick={() => scrollTo("about")}
        initial={{ opacity: 0 }}
        animate={{ opacity: booted ? 1 : 0 }}
        transition={{ delay: 1.4 }}
        className="absolute bottom-8 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-2 font-mono text-[10px] tracking-[0.3em] text-slate"
        aria-label="Scroll to About section"
      >
        <span className="flex h-9 w-5 justify-center rounded-full border border-titanium/30 pt-1.5">
          <span className="h-1.5 w-1 animate-scroll-dot rounded-full bg-silver" />
        </span>
        SCROLL
      </motion.button>
    </section>
  );
}
