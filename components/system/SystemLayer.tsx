"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Dictionary, Locale } from "@/content/i18n";
import { skinMeta, tintOf, type Skin } from "@/components/skins/meta";
import { useSkinSwitch } from "@/components/skins/SkinTransition";
import { bindScrollTopLinks } from "@/lib/system/scrollToTop";
import { ConciergeNotification } from "./ConciergeNotification";
import { MultitaskEngine, type EngineDeps } from "./engine";

declare global {
  interface Window {
    __tgSys?: boolean;
  }
}

/**
 * La couche système, neutre et identique dans les 4 skins : la pilule en
 * bas, le multitâche, la notification du concierge, la couleur du
 * navigateur. Les skins, eux, n'habillent que le contenu (dans `children`,
 * enveloppé par `Stage`).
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
  const barRef = useRef<HTMLButtonElement>(null);
  const swRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<MultitaskEngine | null>(null);
  const switchRef = useRef(switchSkin);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    switchRef.current = switchSkin;
  }, [switchSkin]);

  const strings = useMemo(
    () => ({
      pillLabel: dict.system.pillLabel,
      backToPage: dict.system.backToPage,
      openCard: dict.system.openCard,
      names: dict.skins,
      years: Object.fromEntries(
        skinMeta.map(({ name }) => [name, dict.skinEras[name].year]),
      ) as Record<Skin, string>,
    }),
    [dict],
  );

  const depsRef = useRef<EngineDeps | null>(null);
  useEffect(() => {
    depsRef.current = {
      skin,
      locale,
      strings,
      reduceMotion: false,
      switchSkin: (target, opts) => switchRef.current(target, opts),
      onOpenChange: setOpen,
    };
  }, [skin, locale, strings]);

  useEffect(() => {
    const bar = barRef.current;
    const sw = swRef.current;
    const rail = railRef.current;
    if (!bar || !sw || !rail || !depsRef.current) return;
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const engine = new MultitaskEngine(bar, sw, rail, {
      ...depsRef.current,
      reduceMotion,
    });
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

  useEffect(() => {
    const engine = engineRef.current;
    if (!engine || !depsRef.current) return;
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    engine.update({ ...depsRef.current, reduceMotion });
  }, [skin, locale, strings]);

  const year = dict.skinEras[skin].year;
  const current = skinMeta.findIndex((s) => s.name === skin);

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
        aria-label={dict.system.pillLabel
          .replace("{name}", dict.skins[skin])
          .replace("{year}", year)}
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
