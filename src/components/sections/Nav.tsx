"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { nav, profile } from "@/content/portfolio";
import { useActiveSection } from "@/hooks/useActiveSection";
import { useScrollTo } from "@/components/providers/SmoothScroll";
import { Monogram } from "@/components/ui/Monogram";
import { cn } from "@/lib/utils";

const ids = nav.map((n) => n.id);

export function Nav() {
  const active = useActiveSection(ids);
  const scrollTo = useScrollTo();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const go = (id: string) => {
    setOpen(false);
    scrollTo(id);
  };

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[300] focus:rounded-md focus:bg-accent focus:px-4 focus:py-2">
        Skip to content
      </a>
      <motion.header
        initial={{ y: -40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
        className="fixed inset-x-0 top-4 z-50 flex justify-center px-4"
      >
        <nav
          aria-label="Primary"
          className={cn(
            "glass flex w-full max-w-5xl items-center justify-between rounded-2xl px-3 py-2 transition-all duration-500",
            scrolled ? "bg-obsidian/60" : "bg-transparent",
          )}
        >
          <button onClick={() => go("home")} className="flex items-center gap-2.5 rounded-xl px-1.5 py-1" aria-label={`${profile.name} — back to top`}>
            <Monogram size={32} />
            <span className="hidden font-display text-sm font-medium tracking-wide text-platinum sm:inline">{profile.name}</span>
          </button>

          <ul className="hidden items-center gap-1 lg:flex">
            {nav.map((n) => (
              <li key={n.id}>
                <button
                  onClick={() => go(n.id)}
                  aria-current={active === n.id ? "location" : undefined}
                  className={cn(
                    "relative rounded-lg px-3 py-1.5 text-[13px] transition-colors",
                    active === n.id ? "text-platinum" : "text-slate hover:text-platinum",
                  )}
                >
                  {active === n.id && (
                    <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-lg bg-white/[0.07] ring-1 ring-white/10" transition={{ type: "spring", stiffness: 380, damping: 32 }} />
                  )}
                  <span className="relative">{n.label}</span>
                </button>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2">
            <button onClick={() => go("contact")} className="hidden rounded-lg bg-accent/90 px-3.5 py-1.5 text-[13px] font-medium text-obsidian transition hover:bg-accent sm:inline-block lg:hidden xl:inline-block">
              Hire me
            </button>
            <button onClick={() => setOpen((o) => !o)} className="rounded-lg p-2 text-titanium lg:hidden" aria-expanded={open} aria-controls="mobile-nav" aria-label={open ? "Close menu" : "Open menu"}>
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </nav>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-nav"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-obsidian/90 backdrop-blur-xl lg:hidden"
            onClick={() => setOpen(false)}
          >
            <ul className="flex h-full flex-col items-start justify-center gap-2 px-8">
              {nav.map((n, i) => (
                <motion.li key={n.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.04 * i }}>
                  <button onClick={() => go(n.id)} className={cn("font-display text-4xl font-medium", active === n.id ? "text-platinum" : "text-slate")}>
                    <span className="mr-3 font-mono text-xs text-silver">0{i + 1}</span>
                    {n.label}
                  </button>
                </motion.li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
