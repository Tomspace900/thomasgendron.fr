"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useTransition,
  type ReactNode,
} from "react";
import { loadSkinView, type SkinView } from "./views";
import type { Skin } from "./meta";
import { scrollTopFor, type Anchor } from "@/lib/system/anchor";
import { isFrozen, unfreeze } from "@/lib/system/stage";
import { writePrefCookie } from "@/lib/prefCookie";

type SwitchOptions = {
  /** Position de lecture à retrouver dans le nouveau skin */
  anchor?: Anchor;
  /**
   * L'aperçu plein écran du skin visé, déjà en place (fin du zoom ou du
   * glissement latéral) : il masque le vrai changement, puis s'efface.
   */
  cover?: HTMLElement | null;
  /**
   * Appelé quand le nouveau skin est affiché et le cover retiré. `ok` est
   * faux si le changement a échoué : la page d'origine est rendue.
   */
  onDone?: (ok: boolean) => void;
};

type SwitchSkin = (target: Skin, options?: SwitchOptions) => void;

const SkinSwitchContext = createContext<{ switchSkin: SwitchSkin } | null>(
  null,
);

export function useSkinSwitch() {
  const ctx = useContext(SkinSwitchContext);
  if (!ctx) throw new Error("useSkinSwitch: SkinTransitionProvider manquant");
  return ctx;
}

/** Fondu de sortie du cover, une fois le vrai skin peint dessous. */
const COVER_FADE_MS = 150;
/** Code du skin toujours pas là (réseau) : on abandonne le changement */
const SWITCH_TIMEOUT_MS = 10_000;

type Pending = { target: Skin; watchdog: number } & SwitchOptions;

function fadeOut(cover: HTMLElement | null | undefined) {
  if (!cover) return;
  cover.style.transition = `opacity ${COVER_FADE_MS}ms ease`;
  cover.style.opacity = "0";
  window.setTimeout(() => cover.remove(), COVER_FADE_MS);
}

/**
 * Le vrai changement de skin, entièrement côté client (le code des autres
 * skins est préchargé en arrière-plan, cf. `preloadSkinViews`), masqué
 * derrière l'aperçu zoomé du multitâche : le cover montre le même contenu
 * à la même position de lecture, la jointure ne se voit pas.
 *
 * Monté dans `SiteShell`, il persiste d'un skin à l'autre.
 */
export function SkinTransitionProvider({
  skin,
  onSwitch,
  children,
}: {
  skin: Skin;
  /** Affiche la vue du nouveau skin (code déjà chargé) */
  onSwitch: (skin: Skin, View: SkinView) => void;
  children: ReactNode;
}) {
  const [isPending, startTransition] = useTransition();
  const pending = useRef<Pending | null>(null);

  /** Échec (réseau) : le cover s'efface sur la page d'origine. */
  const abort = useCallback((job: Pending) => {
    if (pending.current === job) pending.current = null;
    window.clearTimeout(job.watchdog);
    if (isFrozen()) unfreeze();
    fadeOut(job.cover);
    job.onDone?.(false);
  }, []);

  const switchSkin = useCallback<SwitchSkin>(
    (target, options = {}) => {
      if (pending.current || target === skin) {
        // Déjà en cours, ou rien à changer : on rend la main tout de suite
        if (isFrozen() && !pending.current) unfreeze();
        options.cover?.remove();
        options.onDone?.(target === skin);
        return;
      }
      const job: Pending = { target, watchdog: 0, ...options };
      pending.current = job;
      job.watchdog = window.setTimeout(() => abort(job), SWITCH_TIMEOUT_MS);
      loadSkinView(target).then(
        (View) => {
          if (pending.current !== job) return; // abandonné entre-temps
          writePrefCookie("skin", target);
          startTransition(() => onSwitch(target, View));
        },
        () => {
          if (pending.current === job) abort(job);
        },
      );
    },
    [onSwitch, skin, abort],
  );

  // Nouveau skin rendu : on retrouve la position de lecture, on attend les
  // polices (Geist n'est pas préchargée, la mise en page bouge encore), on
  // corrige, puis on retire le cover.
  useEffect(() => {
    const job = pending.current;
    if (!job || isPending || skin !== job.target) return;
    pending.current = null;
    window.clearTimeout(job.watchdog);

    const place = () => {
      if (!job.anchor) return;
      const y = scrollTopFor(document.documentElement, job.anchor);
      window.scrollTo({ top: y, behavior: "instant" });
    };

    (async () => {
      if (isFrozen()) unfreeze(0);
      place();
      try {
        await document.fonts.ready;
      } catch {
        /* pas d'API fonts : tant pis */
      }
      // Une image de plus pour laisser la mise en page se poser.
      await new Promise((r) => requestAnimationFrame(() => r(null)));
      place();
      fadeOut(job.cover);
      job.onDone?.(true);
    })();
  }, [skin, isPending]);

  return (
    <SkinSwitchContext.Provider value={{ switchSkin }}>
      {children}
    </SkinSwitchContext.Provider>
  );
}
