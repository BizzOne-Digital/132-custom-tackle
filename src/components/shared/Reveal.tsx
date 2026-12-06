"use client";
import { motion, useReducedMotion, type Variants } from "motion/react";

const dirs = { up: { y: 28 }, left: { x: -40 }, right: { x: 40 }, none: {} } as const;

export function Reveal({ children, dir = "up", delay = 0, className, as = "div" }: {
  children: React.ReactNode; dir?: keyof typeof dirs; delay?: number; className?: string; as?: "div" | "section" | "li";
}) {
  const reduce = useReducedMotion();
  const M = motion[as];
  if (reduce) return <M className={className}>{children}</M>;
  return (
    <M className={className} initial={{ opacity: 0, ...dirs[dir] }} whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}>
      {children}
    </M>
  );
}

export const stagger: Variants = { show: { transition: { staggerChildren: 0.07 } } };
export const item: Variants = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: 0.45 } } };

export function Stagger({ children, className }: { children: React.ReactNode; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div className={className} variants={stagger} initial={reduce ? "show" : "hidden"} whileInView="show" viewport={{ once: true, margin: "-40px" }}>
      {children}
    </motion.div>
  );
}
export function StaggerItem({ children, className }: { children: React.ReactNode; className?: string }) {
  return <motion.div className={className} variants={item}>{children}</motion.div>;
}
