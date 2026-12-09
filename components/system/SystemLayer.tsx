"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Dictionary, Locale } from "@/content/i18n";
import { skinMeta, tintOf, type Skin } from "@/components/skins/meta";
import { useSkinSwitch } from "@/components/skins/SkinTransition";
import { useConcierge } from "@/lib/concierge/ConciergeContext";
import { bindScrollTopLinks } from "@/lib/system/scrollToTop";
import { ConciergeNotification } from "./ConciergeNotification";
import {
  MultitaskEngine,
  fillLabel,
  type CardStrings,
  type EngineDeps,
} from "./engine";

declare global {
  interface Window {
    __tgSys?: boolean;
  }
}

/** Styles déjà présentés par le concierge, le temps de la visite (onglet). */
const SKIN_NOTES_KEY = "tg-skin-notes";

/** true la première fois que ce style est présenté dans cette visite. */
function firstVisitOf(skin: Skin): boolean {
  try {
    const seen: string[] = JSON.parse(
      sessionStorage.getItem(SKIN_NOTES_KEY) ?? "[]",
    );
    if (seen.includes(skin)) return false;
    sessionStorage.setItem(SKIN_NOTES_KEY, JSON.stringify([...seen, skin]));
    return true;
  } catch {
    return true; // stockage bloqué : une note de plus, sans gravité
  }
}

/**
 * La couche système, neutre et identique dans les 4 skins : la pilule en
 * bas, le multitâche, la notification du concierge, la couleur du
 * navigateur. Les skins, eux, n'habillent que le contenu (dans `children`,
 * enveloppé par `Stage`). Les gestes et animations vivent dans le moteur
 * (`engine.ts`), hors React.
 */
export function SystemLayer({
  dict,
  locale,
  skin,
  children,
}: {
  dict: Dictionary;
  locale: Locale;
  skin: Skin;
  children: ReactNode;
}) {
  const { switchSkin } = useSkinSwitch();
  const { announce } = useConcierge();
  const barRef = useRef<HTMLButtonElement>(null);
  const swRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<MultitaskEngine | null>(null);
  const depsRef = useRef<EngineDeps | null>(null);
  const [open, setOpen] = useState(false);
  // L'époque de la pilule devance le vrai skin pendant un changement (le
  // cover montre déjà la cible) ; elle se recale sur `skin` à chaque rendu
  // serveur.
  const [era, setEra] = useState(skin);
  const [eraFor, setEraFor] = useState(skin);
  if (eraFor !== skin) {
    setEraFor(skin);
    setEra(skin);
  }

  const strings = useMemo<CardStrings>(
    () => ({
      openCard: dict.system.openCard,
      names: dict.skins,
      years: Object.fromEntries(
        skinMeta.map(({ name }) => [name, dict.skinEras[name].year]),
      ) as Record<Skin, string>,
    }),
    [dict],
  );

  // Déclaré avant le moteur : ses dépendances sont prêtes à sa création
  useEffect(() => {
    const deps: EngineDeps = {
      skin,
      locale,
      strings,
      switchSkin,
      onOpenChange: setOpen,
      onEraChange: setEra,
      // La pilule rebondit : le concierge dit où l'on est tombé, et où
      // trouver les autres époques.
      onIntroDone: () =>
        announce(
          "intro",
          fillLabel(
            dict.concierge.introNote,
            dict.skins[skin],
            dict.skinEras[skin].year,
          ),
        ),
    };
    depsRef.current = deps;
    engineRef.current?.update(deps);
  }, [skin, locale, strings, switchSkin, announce, dict]);

  // Arrivée sur un autre style (multitâche, glissement, gestes) : une
  // réplique propre à ce style, une seule fois par visite.
  const lastSkin = useRef(skin);
  useEffect(() => {
    if (lastSkin.current === skin) return;
    lastSkin.current = skin;
    if (firstVisitOf(skin)) announce("skin", dict.concierge.skinNotes[skin]);
  }, [skin, announce, dict]);

  useEffect(() => {
    const bar = barRef.current;
    const sw = swRef.current;
    const rail = railRef.current;
    if (!bar || !sw || !rail || !depsRef.current) return;
    const engine = new MultitaskEngine(bar, sw, rail, depsRef.current);
    engineRef.current = engine;
    window.__tgSys = true;
    if (document.documentElement.dataset.onboarding !== undefined) {
      void engine.onboard();
    }
    const unbind = bindScrollTopLinks();
    return () => {
      unbind();
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  const year = dict.skinEras[era].year;
  const current = skinMeta.findIndex((s) => s.name === era);

  return (
    <>
      {children}
      <div
        ref={swRef}
        className="sys-switcher"
        role="dialog"
        aria-modal="true"
        aria-label={dict.system.switcherLabel}
        aria-hidden={!open}
        style={{ "--tint": tintOf(skin) } as React.CSSProperties}
      >
        <div ref={railRef} className="sys-rail" />
      </div>
      <button
        ref={barRef}
        type="button"
        className="sys-bar"
        aria-label={
          open
            ? dict.system.backToPage
            : fillLabel(dict.system.pillLabel, dict.skins[era], year)
        }
      >
        <span className="sys-pill">
          <span className="sys-prog" />
          <span className="sys-lbl" aria-hidden>
            <span className="sys-yr">{year}</span>
            <span className="sys-dots">
              {skinMeta.map(({ name }, j) => (
                <i key={name} className={j === current ? "on" : undefined} />
              ))}
            </span>
          </span>
        </span>
      </button>
      <ConciergeNotification dict={dict} skin={skin} suspended={open} />
      <div className="sys-blocker" aria-hidden />
    </>
  );
}
