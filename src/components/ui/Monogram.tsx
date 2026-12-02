"use client";
import { motion } from "framer-motion";

/** Animated "JC" monogram: strokes draw on, then a signal pulse travels the trace. */
export function Monogram({ size = 36, className }: { size?: number; className?: string }) {
  const draw = {
    hidden: { pathLength: 0, opacity: 0 },
    show: (i: number) => ({
      pathLength: 1,
      opacity: 1,
      transition: { pathLength: { duration: 1.2, delay: 0.2 + i * 0.25, ease: "easeInOut" as const }, opacity: { duration: 0.2, delay: 0.2 + i * 0.25 } },
    }),
  };
  return (
    <motion.svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      className={className}
      initial="hidden"
      animate="show"
      aria-hidden
    >
      <rect x="1.5" y="1.5" width="45" height="45" rx="12" stroke="url(#mg-b)" strokeWidth="1.2" />
      {/* J */}
      <motion.path custom={0} variants={draw} d="M20 12 V28 a6 6 0 0 1 -6 6 h-2" stroke="#FAFAFA" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      {/* C */}
      <motion.path custom={1} variants={draw} d="M37 16 a10 10 0 1 0 0 16" stroke="url(#mg-a)" strokeWidth="3" strokeLinecap="round" />
      <motion.circle custom={2} variants={draw} cx="20" cy="12" r="2" fill="#D4D4D4" />
      <motion.circle custom={2} variants={draw} cx="37" cy="32" r="2" fill="#D4D4D4" />
      <defs>
        <linearGradient id="mg-a" x1="26" y1="14" x2="38" y2="34">
          <stop stopColor="#F5F5F5" />
          <stop offset="1" stopColor="#D4D4D4" />
        </linearGradient>
        <linearGradient id="mg-b" x1="0" y1="0" x2="48" y2="48">
          <stop stopColor="#B5B5B5" stopOpacity=".5" />
          <stop offset="1" stopColor="#B5B5B5" stopOpacity=".08" />
        </linearGradient>
      </defs>
    </motion.svg>
  );
}
