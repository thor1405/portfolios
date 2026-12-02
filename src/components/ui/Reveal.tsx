"use client";
import { motion, type Variants } from "framer-motion";
import type { ReactNode, ElementType } from "react";

const ease = [0.22, 1, 0.36, 1] as const;

export function Reveal({
  children,
  delay = 0,
  y = 28,
  className,
  as = "div",
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  as?: "div" | "li" | "span" | "p" | "article";
}) {
  const M = motion[as] as ElementType;
  return (
    <M
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.9, delay, ease }}
    >
      {children}
    </M>
  );
}

const word: Variants = {
  hidden: { y: "110%", opacity: 0 },
  show: (i: number) => ({ y: "0%", opacity: 1, transition: { duration: 0.9, delay: i * 0.045, ease } }),
};

/** Staggered word-by-word reveal; the full string stays readable to assistive tech. */
export function RevealText({ text, className, as = "h2" }: { text: string; className?: string; as?: "h1" | "h2" | "h3" | "p" }) {
  const Tag = as;
  return (
    <Tag className={className} aria-label={text}>
      <motion.span initial="hidden" whileInView="show" viewport={{ once: true, margin: "-40px" }} aria-hidden className="inline">
        {text.split(" ").map((w, i) => (
          <span key={i} className="inline-block overflow-hidden pb-[0.08em] align-bottom">
            <motion.span custom={i} variants={word} className="inline-block">
              {w}
              {"\u00A0"}
            </motion.span>
          </span>
        ))}
      </motion.span>
    </Tag>
  );
}
