"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import type { PageProps, SkinDef } from "./types";
import { skinMeta, type Skin } from "./meta";

export type SkinView = ComponentType<PageProps & { skin: Skin }>;

/** Assemble un skin : barre, contenu, overlays. */
function toView(S: SkinDef): SkinView {
  return function View({ skin, ...page }) {
    return (
      <>
        <S.Header dict={page.dict} locale={page.locale} skin={skin} />
        <main id="content">
          <S.Page {...page} />
        </main>
        <S.Chrome dict={page.dict} />
      </>
    );
  };
}

/** Un chunk JS par skin : c'est ici, et seulement ici, que se fait le découpage. */
const loaders: Record<Skin, () => Promise<SkinView>> = {
  riso: () => import("./riso").then((m) => toView(m.riso)),
  clean: () => import("./clean").then((m) => toView(m.clean)),
  word: () => import("./word").then((m) => toView(m.word)),
  markdown: () => import("./markdown").then((m) => toView(m.markdown)),
};

/**
 * Vue du premier affichage : rendue dans le HTML statique, son chunk est
 * annoncé par Next dès le `<head>`. Les `import()` doivent rester littéraux.
 */
export const initialViews: Record<Skin, SkinView> = {
  riso: dynamic(() => import("./riso").then((m) => toView(m.riso))),
  clean: dynamic(() => import("./clean").then((m) => toView(m.clean))),
  word: dynamic(() => import("./word").then((m) => toView(m.word))),
  markdown: dynamic(() => import("./markdown").then((m) => toView(m.markdown))),
};

const cache = new Map<Skin, Promise<SkinView>>();

/**
 * Vue d'un skin, code chargé. Pas de `dynamic` ici : sa frontière Suspense
 * afficherait une page vide le temps d'une image au changement.
 */
export function loadSkinView(skin: Skin): Promise<SkinView> {
  const hit = cache.get(skin);
  if (hit) return hit;
  const job = loaders[skin]();
  cache.set(skin, job);
  // Un échec ne doit pas bloquer la tentative suivante
  job.catch(() => cache.delete(skin));
  return job;
}

/** Précharge le code de tous les skins (à appeler hors chemin critique). */
export function preloadSkinViews() {
  for (const { name } of skinMeta) loadSkinView(name).catch(() => {});
}
