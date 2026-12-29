import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";
import { skinMeta, type Skin } from "../meta";
import { INK_BLOB } from "@/lib/inkBlob";

/**
 * Une encre par style, calée comme les passages d'une même impression : le
 * rose en haut à gauche, le vert en haut à droite, le bleu en bas.
 */
const INK: Record<Skin, { text: string; offset: { x: number; y: number } }> = {
  riso: { text: "text-rose", offset: { x: -7, y: -4 } },
  clean: { text: "text-ink", offset: { x: 0, y: 0 } },
  word: { text: "text-blue", offset: { x: 7, y: 4 } },
  markdown: { text: "text-leaf", offset: { x: 5, y: -6 } },
};

/**
 * Le petit sceau posé à côté de l'accroche : la même forme imprimée quatre
 * fois en surimpression, comme le même contenu en quatre styles. Pur décor
 * (le choix du style vit dans la pilule du bas) : les passages d'encre
 * respirent lentement en CSS pur (compositeur GPU, mis en pause pendant le
 * gel FLIP et coupé si l'on réduit les animations).
 */
export function StylePress() {
  return (
    <span aria-hidden className="relative block size-[58px] shrink-0">
      {skinMeta.map(({ name }, i) => {
        const ink = INK[name];
        const style = {
          "--ix": `${ink.offset.x}px`,
          "--iy": `${ink.offset.y}px`,
          "--ix2": `${ink.offset.x * 1.5}px`,
          "--iy2": `${ink.offset.y * 1.5}px`,
          "--idur": `${5 + i * 1.3}s`,
        } as CSSProperties;
        return (
          <svg
            key={name}
            viewBox="-85 -85 170 170"
            className={cn(
              "style-press-ink absolute inset-0 size-full mix-blend-multiply",
              ink.text,
            )}
            style={style}
          >
            <path d={INK_BLOB} fill="currentColor" />
          </svg>
        );
      })}
    </span>
  );
}
