"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { Dictionary, Locale } from "@/content/i18n";
import { skinMeta, tintOf, type Skin } from "@/components/skins/meta";
import { useSkinSwitch } from "@/components/skins/SkinTransition";
import { preloadSkinViews } from "@/components/skins/views";
import { useConcierge } from "@/lib/concierge/ConciergeContext";
import { bindScrollTopLinks } from "@/lib/system/scrollToTop";
import { ConciergeNotification } from "./ConciergeNotification";
import {
  MultitaskEngine,
  fillLabel,
  type CardStrings,
  type EngineDeps,
} from "./engine";

/** Styles déjà présentés par le concierge, le temps de la visite (onglet). */
const SKIN_NOTES_KEY = "tg-skin-notes";
/** Délai avant la 1ère invitation (ou déclenchement plus tôt au scroll). */
const INTRO_DELAY_MS = 3500;
const INTRO_SCROLL_MIN_MS = 900;
const INTRO_SCROLL_PX = 140;
/** Délais progressifs des rappels suivants (3 apparitions max au total). */
const INTRO_REPEAT_DELAYS_MS = [45_000, 90_000] as const;
/** Report court si une autre notif est affichée ou l'onglet inactif. */
const INTRO_RETRY_MS = 10_000;
/** Fenêtre d'activité récente pour ne pas relancer un onglet abandonné. */
const INTRO_ACTIVE_WINDOW_MS = 60_000;
/** Décalage entre l'arrivée de la notif (haut) et l'allumage de la pilule (bas). */
const GUIDE_DELAY_MS = 700;

type GuideMode = "pulse" | "calm" | null;

function hasSkinCookie(): boolean {
  return /(?:^|;\s*)skin=/.test(document.cookie);
}

function formatYearList(years: string[], conj: string): string {
  if (years.length <= 1) return years[0] ?? "";
  return `${years.slice(0, -1).join(", ")} ${conj} ${years[years.length - 1]}`;
}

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
  const { announce, dismiss, message, muted } = useConcierge();
  const barRef = useRef<HTMLButtonElement>(null);
  const swRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<MultitaskEngine | null>(null);
  const depsRef = useRef<EngineDeps | null>(null);
  const cancelIntroRef = useRef<(() => void) | null>(null);
  const guideTimerRef = useRef(0);
  const introAttemptRef = useRef(0);
  const discoveredRef = useRef(false);
  const messageTriggerRef = useRef<string | null>(null);
  const hasMessageRef = useRef(false);
  const mutedRef = useRef(false);
  const openRef = useRef(false);
  const introCtxRef = useRef({ skin, locale, dict, announce });
  const [open, setOpen] = useState(false);
  const [guideMode, setGuideMode] = useState<GuideMode>(null);

  const stopGuide = useCallback(() => {
    window.clearTimeout(guideTimerRef.current);
    guideTimerRef.current = 0;
    setGuideMode(null);
  }, []);

  useEffect(() => () => window.clearTimeout(guideTimerRef.current), []);

  useEffect(() => {
    introCtxRef.current = { skin, locale, dict, announce };
  }, [skin, locale, dict, announce]);

  useEffect(() => {
    hasMessageRef.current = Boolean(message);
    messageTriggerRef.current = message?.trigger ?? null;
  }, [message]);

  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  useEffect(() => {
    openRef.current = open;
  }, [open]);

  // Signale à `html` quand le guidage de la pilule est actif (pour effacer
  // proprement l'indice de scroll du hero Riso sans chevauchement).
  useEffect(() => {
    if (guideMode && !open) {
      document.documentElement.dataset.pillGuide = "";
    } else {
      delete document.documentElement.dataset.pillGuide;
    }
    return () => {
      delete document.documentElement.dataset.pillGuide;
    };
  }, [guideMode, open]);
  // L'époque de la pilule devance le vrai skin pendant un changement (le
  // cover montre déjà la cible) ; elle se recale sur `skin` à chaque
  // changement effectif.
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
      onDiscover: () => {
        discoveredRef.current = true;
        stopGuide();
        cancelIntroRef.current?.();
        if (messageTriggerRef.current === "intro") {
          dismiss();
        }
      },
    };
    depsRef.current = deps;
    engineRef.current?.update(deps);
  }, [skin, locale, strings, switchSkin, stopGuide, dismiss]);

  // Tant que le visiteur n'a pas encore choisi de skin (pas de cookie `skin`)
  // et n'a pas ouvert le multitâche dans cet onglet : le concierge glisse une
  // invitation après quelques secondes (ou un début de scroll), puis revient
  // régulièrement s'il reste actif sans avoir essayé (3 apparitions max,
  // indépendantes des changements de langue FR/EN).
  useEffect(() => {
    if (hasSkinCookie() || discoveredRef.current) return;
    let cancelled = false;
    let timer = 0;
    let scrollAccelerated = false;
    const startedAt = Date.now();
    let lastActivityAt = startedAt;

    const cleanup = () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointerdown", onActivity);
      window.removeEventListener("keydown", onActivity);
      document.removeEventListener("visibilitychange", onVisibility);
      cancelIntroRef.current = null;
    };

    const scheduleNext = (delayMs: number) => {
      window.clearTimeout(timer);
      if (cancelled) return;
      timer = window.setTimeout(tryFire, delayMs);
    };

    const tryFire = () => {
      if (cancelled) return;
      if (hasSkinCookie() || discoveredRef.current) {
        cancelled = true;
        cleanup();
        return;
      }
      if (mutedRef.current) {
        scheduleNext(INTRO_REPEAT_DELAYS_MS[0]);
        return;
      }
      if (document.hidden || openRef.current || hasMessageRef.current) {
        scheduleNext(INTRO_RETRY_MS);
        return;
      }
      const attempt = introAttemptRef.current;
      // Pour les rappels suivants, on vérifie que le visiteur est actif
      if (
        attempt > 0 &&
        Date.now() - lastActivityAt > INTRO_ACTIVE_WINDOW_MS
      ) {
        scheduleNext(INTRO_RETRY_MS);
        return;
      }

      const { skin: curSkin, locale: curLocale, dict: curDict, announce: say } =
        introCtxRef.current;
      const notes = curDict.concierge.introNotes;
      const otherYears = skinMeta
        .filter((s) => s.name !== curSkin)
        .map((s) => curDict.skinEras[s.name].year);
      const othersOr = formatYearList(
        otherYears,
        curLocale === "fr" ? "ou" : "or",
      );
      const text = fillLabel(
        notes[Math.min(attempt, notes.length - 1)],
        curDict.skins[curSkin],
        curDict.skinEras[curSkin].year,
      ).replace("{othersOr}", othersOr);
      const nextDelay = INTRO_REPEAT_DELAYS_MS[attempt];
      introAttemptRef.current = attempt + 1;
      engineRef.current?.prefetchAll();
      say("intro", text);
      if (nextDelay !== undefined) {
        scheduleNext(nextDelay);
      } else {
        cancelled = true;
        cleanup();
      }
    };

    const onActivity = () => {
      lastActivityAt = Date.now();
    };

    const onScroll = () => {
      lastActivityAt = Date.now();
      if (
        scrollAccelerated ||
        introAttemptRef.current > 0 ||
        mutedRef.current ||
        hasMessageRef.current ||
        openRef.current
      ) {
        return;
      }
      if (
        window.scrollY >= INTRO_SCROLL_PX &&
        Date.now() - startedAt >= INTRO_SCROLL_MIN_MS
      ) {
        scrollAccelerated = true;
        tryFire();
      }
    };

    const onVisibility = () => {
      if (!document.hidden) {
        lastActivityAt = Date.now();
        if (
          introAttemptRef.current === 0 &&
          Date.now() - startedAt >= INTRO_DELAY_MS
        ) {
          scheduleNext(800);
        }
      }
    };

    cancelIntroRef.current = () => {
      cancelled = true;
      cleanup();
    };

    scheduleNext(INTRO_DELAY_MS);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointerdown", onActivity, { passive: true });
    window.addEventListener("keydown", onActivity);
    document.addEventListener("visibilitychange", onVisibility);
    return cleanup;
  }, []);

  const handleIntroVisibleChange = useCallback(
    (visible: boolean) => {
      if (!visible || discoveredRef.current) {
        stopGuide();
        return;
      }
      window.clearTimeout(guideTimerRef.current);
      const mode: GuideMode = introAttemptRef.current <= 1 ? "pulse" : "calm";
      guideTimerRef.current = window.setTimeout(() => {
        guideTimerRef.current = 0;
        if (!discoveredRef.current && !openRef.current) {
          setGuideMode(mode);
        }
      }, GUIDE_DELAY_MS);
    },
    [stopGuide],
  );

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
    const unbind = bindScrollTopLinks();
    return () => {
      unbind();
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  // Page chargée puis navigateur au repos : on précharge les 3 autres skins,
  // aperçus figés (multitâche) et code (changement réel), pour que tout soit
  // prêt au premier geste. Déclaré après le moteur, qui doit exister.
  useEffect(() => {
    const { connection } = navigator as Navigator & {
      connection?: { saveData?: boolean };
    };
    if (connection?.saveData) return;
    let idle = 0;
    let timer = 0;
    const run = () => {
      engineRef.current?.prefetchAll();
      preloadSkinViews();
    };
    const schedule = () => {
      if ("requestIdleCallback" in window) {
        idle = window.requestIdleCallback(run, { timeout: 2000 });
      } else {
        timer = setTimeout(run, 500) as unknown as number;
      }
    };
    if (document.readyState === "complete") schedule();
    else window.addEventListener("load", schedule, { once: true });
    return () => {
      window.removeEventListener("load", schedule);
      if (idle) window.cancelIdleCallback(idle);
      clearTimeout(timer);
    };
  }, [locale]);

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
      >
        <div className="sys-bg" aria-hidden="true">
          {skinMeta.map(({ name }) => (
            <span
              key={name}
              className="sys-bgl"
              data-s={name}
              style={{ backgroundColor: tintOf(name) }}
            />
          ))}
        </div>
        <div ref={railRef} className="sys-rail" />
      </div>
      <button
        ref={barRef}
        type="button"
        className="sys-bar"
        data-guide={guideMode && !open ? guideMode : undefined}
        aria-label={
          open
            ? dict.system.backToPage
            : fillLabel(dict.system.pillLabel, dict.skins[era], year)
        }
      >
        <span className="sys-tip" aria-hidden>
          {guideMode && !open ? dict.system.pillCue : dict.system.pillTip}
        </span>
        <span className="sys-fan" aria-hidden>
          {skinMeta.map(({ name }, j) => (
            <span
              key={name}
              className={`sys-fcard${j === current ? " on" : ""}`}
              data-s={name}
              style={{ "--i": j } as React.CSSProperties}
            >
              <i />
            </span>
          ))}
        </span>
        <span className="sys-pill">
          <span className="sys-prog" />
          <span className="sys-lbl" aria-hidden>
            <i className="sys-swatch" data-s={era} />
            <span className="sys-name">{dict.skins[era]}</span>
            <span className="sys-yr">{year}</span>
          </span>
        </span>
      </button>
      <ConciergeNotification
        dict={dict}
        skin={skin}
        suspended={open}
        onIntroVisibleChange={handleIntroVisibleChange}
      />
    </>
  );
}
