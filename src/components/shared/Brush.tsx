"use client";
import { motion, useReducedMotion } from "motion/react";

/** Animated purple brush-stroke underline. */
export function BrushUnderline({ className = "", delay = 0.5 }: { className?: string; delay?: number }) {
  const reduce = useReducedMotion();
  return (
    <svg viewBox="0 0 600 40" preserveAspectRatio="none" className={className} aria-hidden>
      <motion.path
        d="M6 26 C 120 10, 260 6, 420 14 S 560 22, 594 12"
        stroke="#A855F7" strokeWidth="14" strokeLinecap="round" fill="none"
        initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }}
        transition={{ duration: 0.9, delay, ease: [0.65, 0, 0.35, 1] }}
        style={{ filter: "drop-shadow(0 0 10px rgba(168,85,247,.7))" }}
      />
      <motion.path d="M60 34 C 200 26, 360 28, 520 30" stroke="#A855F7" strokeOpacity=".55" strokeWidth="4" strokeLinecap="round" fill="none"
        initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.7, delay: delay + 0.35 }} />
    </svg>
  );
}

/** Static brush swoosh (decorative). */
export function BrushSwoosh({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 24" className={className} aria-hidden>
      <path d="M2 18 C 50 6, 110 4, 198 8 L 196 14 C 120 12, 60 16, 6 22 Z" fill="#A855F7" />
    </svg>
  );
}

/** Paint splash blob. */
export function Splash({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden>
      <path fill="#A855F7" d="M100 18c18 0 22 22 38 26s34-8 40 8-14 26-10 42 26 24 18 40-30 6-42 18-10 36-30 36-20-24-36-30-38 6-44-12 16-26 12-42S12 74 22 58s32 0 44-12 16-28 34-28z" opacity=".9"/>
      <circle cx="176" cy="24" r="7" fill="#A855F7"/><circle cx="18" cy="170" r="5" fill="#A855F7"/><circle cx="190" cy="150" r="4" fill="#A855F7"/>
    </svg>
  );
}
