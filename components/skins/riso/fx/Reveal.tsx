"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

type Props = {
  children: ReactNode;
  delay?: number;
  y?: number;
  /** Révèle immédiatement sans attendre un événement d'intersection (ex. liste dépliée). */
  immediate?: boolean;
  className?: string;
};

/** Apparition douce au scroll (une seule fois), neutralisée en reduced-motion. */
export function Reveal({
  children,
  delay = 0,
  y = 28,
  immediate = false,
  className,
}: Props) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={reduceMotion ? false : { opacity: 0, y }}
      animate={immediate ? { opacity: 1, y: 0 } : undefined}
      whileInView={immediate ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.05 }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
