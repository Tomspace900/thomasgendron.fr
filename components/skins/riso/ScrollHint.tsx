"use client";

import { useState } from "react";
import { useMotionValueEvent, useScroll } from "motion/react";
import { cn } from "@/lib/cn";

/** Défilement au-delà duquel l'indice n'a plus rien à dire */
const GONE_AT_PX = 40;

/**
 * « ↓ Faites défiler ↓ » en bas du hero, posé AU-DESSUS de la pilule (qui
 * occupe le bas de l'écran), assez haut pour rester visible quand elle est
 * dépliée ou qu'elle rebondit. Il s'efface dès que la page a défilé, et
 * ne revient pas : il a fait son travail.
 */
export function ScrollHint({ label }: { label: string }) {
  const { scrollY } = useScroll();
  const [gone, setGone] = useState(false);
  useMotionValueEvent(scrollY, "change", (y) => {
    if (y > GONE_AT_PX) setGone(true);
  });

  return (
    <p
      aria-hidden
      className={cn(
        "riso-scroll-hint absolute bottom-[calc(env(safe-area-inset-bottom)+var(--system-bottom)+112px)] left-1/2 -translate-x-1/2 font-mono text-xs tracking-widest whitespace-nowrap uppercase transition-opacity duration-300",
        gone && "opacity-0",
      )}
    >
      <span className="block animate-bounce">↓ {label} ↓</span>
    </p>
  );
}
