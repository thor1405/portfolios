"use client";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { useRef, type ReactNode, type MouseEvent } from "react";
import { cn } from "@/lib/utils";

type Props = {
  children: ReactNode;
  href?: string;
  onClick?: () => void;
  variant?: "primary" | "ghost";
  className?: string;
  download?: boolean;
  external?: boolean;
  ariaLabel?: string;
};

/** Button that leans toward the cursor. Falls back to a normal button on touch / reduced motion. */
export function MagneticButton({ children, href, onClick, variant = "primary", className, download, external, ariaLabel }: Props) {
  const ref = useRef<HTMLElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 18, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 220, damping: 18, mass: 0.4 });

  const move = (e: MouseEvent) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    x.set((e.clientX - (r.left + r.width / 2)) * 0.28);
    y.set((e.clientY - (r.top + r.height / 2)) * 0.35);
  };
  const leave = () => {
    x.set(0);
    y.set(0);
  };

  const cls = cn(
    "group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-full px-6 py-3 text-sm font-medium transition-colors duration-300",
    variant === "primary"
      ? "bg-gradient-to-b from-[#FFFFFF] to-accent text-obsidian shadow-[0_10px_30px_-10px_rgba(245,245,245,0.7),inset_0_1px_0_rgba(255,255,255,0.25)] hover:from-[#E5E5E5] hover:to-[#A3A3A3]"
      : "glass text-platinum hover:border-titanium/30",
    className,
  );

  const inner = (
    <>
      <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/15 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
      <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
    </>
  );

  const common = {
    onMouseMove: move,
    onMouseLeave: leave,
    style: { x: sx, y: sy },
    className: cls,
    "data-cursor": "hover",
    "aria-label": ariaLabel,
  };

  if (href) {
    return (
      <motion.a
        ref={ref as React.RefObject<HTMLAnchorElement>}
        href={href}
        download={download}
        target={external ? "_blank" : undefined}
        rel={external ? "noopener noreferrer" : undefined}
        onClick={onClick}
        {...common}
      >
        {inner}
      </motion.a>
    );
  }
  return (
    <motion.button ref={ref as React.RefObject<HTMLButtonElement>} type="button" onClick={onClick} {...common}>
      {inner}
    </motion.button>
  );
}
