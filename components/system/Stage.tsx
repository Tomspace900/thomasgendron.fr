import type { ReactNode } from "react";
import { STAGE_ID } from "@/lib/system/stage";

/**
 * La vraie page, enveloppée pour pouvoir être gelée et transformée par la
 * couche système (lib/system/stage.ts). Aucun style ici : il est posé à la
 * main pendant les gestes, React ne doit pas le réconcilier.
 */
export function Stage({ children }: { children: ReactNode }) {
  return <div id={STAGE_ID}>{children}</div>;
}
