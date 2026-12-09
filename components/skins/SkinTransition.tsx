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
import { useRouter } from "next/navigation";
import type { Skin } from "./meta";
import { scrollTopFor, type Anchor } from "@/lib/system/anchor";
import { isFrozen, unfreeze } from "@/lib/system/stage";

type SwitchOptions = {
  /** Position de lecture à retrouver dans le nouveau skin */
  anchor?: Anchor;
  /**
   * L'aperçu plein écran du skin visé, déjà en place (fin du zoom ou du
   * glissement latéral) : il masque le vrai changement, puis s'efface.
   */
  cover?: HTMLElement | null;
  /** Appelé quand le nouveau skin est affiché et le cover retiré */
  onDone?: () => void;
};

type SkinSwitchContextValue = {
  current: Skin;
  switchSkin: (target: Skin, options?: SwitchOptions) => void;
  isPending: boolean;
};

const SkinSwitchContext = createContext<SkinSwitchContextValue | null>(null);

export function useSkinSwitch() {
  const ctx = useContext(SkinSwitchContext);
  if (!ctx) throw new Error("useSkinSwitch: SkinTransitionProvider manquant");
  return ctx;
}

function setSkinCookie(skin: Skin) {
  document.cookie = `skin=${skin};path=/;max-age=31536000;samesite=lax`;
}

/** Fondu de sortie du cover, une fois le vrai skin peint dessous. */
const COVER_FADE_MS = 150;

type Pending = { target: Skin } & SwitchOptions;

/**
 * Le vrai changement de skin (cookie + rafraîchissement serveur), masqué
 * derrière l'aperçu zoomé du multitâche : le cover montre le même contenu
 * à la même position de lecture, la jointure ne se voit pas.
 *
 * Monté dans le layout, il persiste au `router.refresh`. Les anciennes
 * transitions costumées (rideau d'encre, sablier…) sont archivées dans
 * `components/skins/archive/CostumeOverlays.tsx`.
 */
export function SkinTransitionProvider({
  skin,
  children,
}: {
  skin: Skin;
  children: ReactNode;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const pending = useRef<Pending | null>(null);

  const switchSkin = useCallback(
    (target: Skin, options: SwitchOptions = {}) => {
      if (pending.current) return;
      if (target === skin) {
        options.cover?.remove();
        options.onDone?.();
        return;
      }
      pending.current = { target, ...options };
      setSkinCookie(target);
      startTransition(() => router.refresh());
    },
    [router, skin],
  );

  // Nouveau skin rendu : on retrouve la position de lecture, on attend les
  // polices (Geist n'est pas préchargée, la mise en page bouge encore), on
  // corrige, puis on retire le cover.
  useEffect(() => {
    const job = pending.current;
    if (!job || isPending || skin !== job.target) return;
    pending.current = null;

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
      const cover = job.cover;
      if (cover) {
        cover.style.transition = `opacity ${COVER_FADE_MS}ms ease`;
        cover.style.opacity = "0";
        window.setTimeout(() => cover.remove(), COVER_FADE_MS);
      }
      job.onDone?.();
    })();
  }, [skin, isPending]);

  return (
    <SkinSwitchContext.Provider value={{ current: skin, switchSkin, isPending }}>
      {children}
    </SkinSwitchContext.Provider>
  );
}
