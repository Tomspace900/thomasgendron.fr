"use client";

import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/cn";
import { skinMeta, type Skin } from "../meta";
import type { Dictionary } from "@/content/i18n";

const BLOB =
  "M44.6,-64.3C57.1,-55.9,66.1,-42.6,71.6,-27.9C77.2,-13.1,79.3,3.1,74.9,17.2C70.5,31.2,59.6,43.1,47,52.6C34.4,62.1,20.1,69.2,4.4,64.1C-11.3,59,-28.4,41.6,-41.5,32.5C-54.6,23.4,-63.6,12.6,-66.3,-0.5C-69,-13.5,-65.3,-27,-56.9,-36.6C-48.4,-46.2,-35.2,-51.9,-22.4,-60C-9.7,-68.1,2.7,-78.5,15.8,-77.8C28.9,-77,32.1,-72.7,44.6,-64.3Z";

/**
 * Une encre par style, calée comme les passages d'une même impression : le
 * rose en haut à gauche, le vert en haut à droite, le bleu en bas.
 */
const INK: Record<Skin, { text: string; offset: { x: number; y: number } }> = {
  riso: { text: "text-rose", offset: { x: -14, y: -8 } },
  clean: { text: "text-ink", offset: { x: 0, y: 0 } },
  word: { text: "text-blue", offset: { x: 14, y: 8 } },
  markdown: { text: "text-leaf", offset: { x: 10, y: -12 } },
};

/**
 * Le tampon du hero : la même forme imprimée quatre fois en surimpression,
 * comme le même contenu en quatre styles. Pur décor (le choix du style vit
 * dans la pilule du bas) : les passages d'encre respirent lentement, chacun
 * à son rythme, et restent immobiles si l'on réduit les animations.
 */
export function StylePress({ dict }: { dict: Dictionary }) {
  const reduceMotion = useReducedMotion();

  // Le rembourrage horizontal de mobile compense ce que l'inclinaison et la
  // surlargeur sortent de l'écran : ce sont les coins qui débordent, jamais le
  // contenu.
  return (
    <div className="relative border-3 border-ink bg-paper px-4 py-5 shadow-[6px_6px_0_var(--color-ink)] md:rotate-2 md:px-7 md:py-6 md:shadow-[10px_10px_0_var(--color-ink)]">
      <div className="relative mx-auto aspect-square w-24 md:w-28" aria-hidden>
        {skinMeta.map(({ name }, i) => {
          const ink = INK[name];
          return (
            <motion.svg
              key={name}
              viewBox="-85 -85 170 170"
              className={cn(
                "absolute inset-0 size-full mix-blend-multiply",
                ink.text,
              )}
              initial={false}
              animate={
                reduceMotion
                  ? { x: ink.offset.x, y: ink.offset.y }
                  : {
                      x: [ink.offset.x, ink.offset.x * 1.5, ink.offset.x],
                      y: [ink.offset.y, ink.offset.y * 1.5, ink.offset.y],
                    }
              }
              transition={
                reduceMotion
                  ? { duration: 0 }
                  : {
                      duration: 5 + i * 1.3,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }
              }
            >
              <path d={BLOB} fill="currentColor" />
            </motion.svg>
          );
        })}
      </div>

      <p className="mt-5 display-title text-2xl md:text-3xl">
        {dict.manifesto.punch}
      </p>
      <p className="mt-2 text-[13px] leading-relaxed font-medium">
        {dict.manifesto.body}
      </p>
    </div>
  );
}
