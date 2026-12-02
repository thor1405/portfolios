"use client";
import { ArrowUp, Mail } from "lucide-react";
import { profile, nav } from "@/content/portfolio";
import { Monogram } from "@/components/ui/Monogram";
import { BrandIcon } from "@/components/ui/BrandIcon";
import { useScrollTo } from "@/components/providers/SmoothScroll";

export function Footer() {
  const scrollTo = useScrollTo();
  return (
    <footer className="relative z-10 border-t border-white/5 pb-10 pt-20">
      <div className="hairline absolute inset-x-0 top-0" />
      <div className="container-site">
        <div className="flex flex-col gap-12 md:flex-row md:items-end md:justify-between">
          <div>
            <Monogram size={56} />
            <p className="metal-text mt-8 max-w-xl font-display text-3xl font-semibold leading-tight sm:text-4xl">
              Designed with Precision.
              <br />
              Engineered with Purpose.
            </p>
            <p className="mt-6 font-display text-platinum">{profile.name}</p>
            <p className="font-mono text-xs tracking-widest text-slate">Software • Hardware • Innovation</p>
          </div>

          <div className="flex flex-col items-start gap-6 md:items-end">
            <nav aria-label="Footer">
              <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate">
                {nav.map((n) => (
                  <li key={n.id}>
                    <button onClick={() => scrollTo(n.id)} className="transition hover:text-platinum">{n.label}</button>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="flex gap-2">
              <a href={`mailto:${profile.email}`} aria-label="Email" className="neu flex h-10 w-10 items-center justify-center rounded-xl text-titanium hover:text-silver"><Mail size={16} /></a>
              {profile.github && (
                <a href={profile.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub" className="neu flex h-10 w-10 items-center justify-center rounded-xl"><BrandIcon icon="github" name="GitHub" size={16} mono /></a>
              )}
              {profile.linkedin && (
                <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="neu flex h-10 w-10 items-center justify-center rounded-xl font-sans text-sm font-bold text-titanium">in</a>
              )}
              <button onClick={() => scrollTo("home")} aria-label="Back to top" className="group flex h-10 items-center gap-2 rounded-xl border border-titanium/15 px-4 text-xs text-titanium transition hover:border-silver/50 hover:text-platinum">
                Back to top <ArrowUp size={14} className="transition-transform group-hover:-translate-y-0.5" aria-hidden />
              </button>
            </div>
          </div>
        </div>
        <div className="mt-16 flex flex-col justify-between gap-2 border-t border-white/5 pt-6 font-mono text-[11px] text-slate/70 sm:flex-row">
          <p>© {new Date().getFullYear()} {profile.name}. All rights reserved.</p>
          <p>Built with Next.js, React Three Fiber, GSAP & Framer Motion.</p>
        </div>
      </div>
    </footer>
  );
}
