"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import type { Locale } from "@/content/i18n";
import { fallbackDebrief, fallbackFor } from "@/content/concierge";
import {
  explain,
  focusForSnapshot,
  selectTrigger,
  type EngineState,
} from "./triggers";
import {
  detectDevice,
  detectSource,
  isSectionId,
  readAndBumpVisitCount,
  scrolledPct,
} from "./signals";
import type {
  ConciergeEvent,
  ConciergeMessage,
  NoteId,
  SectionId,
  TriggerId,
  VisitSnapshot,
} from "./types";

/**
 * À quoi ressemblera la visite quand ce déclencheur tombera : on écrit la
 * réplique à l'avance, donc on la commande sur l'état projeté, pas sur
 * l'état courant.
 */
function projectSnapshot(
  trigger: TriggerId,
  base: VisitSnapshot,
): VisitSnapshot {
  switch (trigger) {
    case "dwellProject":
      return { ...base, section: "projects", dwellSeconds: 35 };
    case "slowBio":
      return { ...base, section: "about", dwellSeconds: 45 };
    case "themeLoyal":
      return {
        ...base,
        themeSwitches: Math.max(1, base.themeSwitches),
        themeSeconds: 90,
      };
    case "speedRun":
      return { ...base, scrolledPct: 95 };
    case "gallery":
      return { ...base, section: "photos" };
    default:
      return base;
  }
}

/** Le prochain déclencheur le plus probable, vu d'où en est la visite. */
function predictNext(state: EngineState): TriggerId | null {
  const { section, themeSwitches } = state.snapshot;
  const order: TriggerId[] = [];
  if (section === "projects") order.push("dwellProject");
  if (section === "about") order.push("slowBio");
  if (themeSwitches >= 1) order.push("themeLoyal");
  order.push("dwellProject", "gallery");
  return order.find((t) => !state.fired.includes(t)) ?? null;
}

/** « Ne plus me déranger » : mémorisé d'une visite à l'autre. */
const MUTE_KEY = "tg-concierge-muted";
const MESSAGE_LIFETIME_MS = 14_000;
const TICK_MS = 2_000;
const IDLE_AFTER_MS = 60_000;

const muteListeners = new Set<() => void>();

function subscribeMute(onChange: () => void) {
  muteListeners.add(onChange);
  return () => {
    muteListeners.delete(onChange);
  };
}

function readMuted(): boolean {
  try {
    return localStorage.getItem(MUTE_KEY) === "1";
  } catch {
    return false;
  }
}

function writeMuted(next: boolean) {
  try {
    if (next) localStorage.setItem(MUTE_KEY, "1");
    else localStorage.removeItem(MUTE_KEY);
  } catch {
    /* stockage bloqué */
  }
  for (const listener of muteListeners) listener();
}

type ConciergeValue = {
  message: ConciergeMessage | null;
  dismiss: () => void;
  /**
   * La présentation retient la réplique (dépliée, survolée, en plein geste,
   * ou en attente pendant que le multitâche est ouvert) : sa durée de vie
   * est suspendue jusqu'à `hold(false)`.
   */
  hold: (on: boolean) => void;
  /**
   * Une note écrite d'avance, jouée tout de suite (sauf « Ne plus me
   * déranger ») ; elle compte comme une réplique pour le délai entre deux.
   */
  announce: (id: NoteId, text: string) => void;
  muted: boolean;
  mute: () => void;
  unmute: () => void;
  /** Debrief de fin de visite, généré à la demande de la section */
  debrief: { text: string; status: "idle" | "loading" | "done" };
  requestDebrief: () => void;
  snapshot: () => VisitSnapshot;
};

const ConciergeContext = createContext<ConciergeValue | null>(null);

export function useConcierge(): ConciergeValue {
  const ctx = useContext(ConciergeContext);
  if (!ctx) throw new Error("useConcierge : ConciergeProvider manquant");
  return ctx;
}

/** Le hall d'entrée : il observe la visite et décide quand ouvrir la bouche. */
export function ConciergeProvider({
  locale,
  children,
}: {
  locale: Locale;
  children: ReactNode;
}) {
  const [message, setMessage] = useState<
    (ConciergeMessage & { locale: Locale }) | null
  >(null);
  const muted = useSyncExternalStore(subscribeMute, readMuted, () => false);
  const [held, setHeld] = useState(false);
  const [debrief, setDebrief] = useState<
    ConciergeValue["debrief"] & { locale: Locale }
  >({
    text: "",
    status: "idle",
    locale,
  });

  const activeMessage = message?.locale === locale ? message : null;
  const activeDebrief: ConciergeValue["debrief"] =
    debrief.locale === locale
      ? { text: debrief.text, status: debrief.status }
      : { text: "", status: "idle" };

  // Tout l'état d'observation vit dans des refs : il change en permanence
  // sans qu'aucun rendu n'en dépende.
  const engine = useRef<EngineState>({
    snapshot: {
      source: "direct",
      hour: 12,
      isWeekend: false,
      visitCount: 1,
      section: "hero",
      dwellSeconds: 0,
      elapsedSeconds: 0,
      scrolledPct: 0,
      themeSwitches: 0,
      theme: "riso",
      themeSeconds: 0,
      sectionsSeen: [],
      device: "desktop",
      locale,
    },
    fired: [],
    lastAt: 0,
    startedAt: 0,
    muted: false,
    flags: {},
  });
  const sectionSince = useRef(0);
  const themeSince = useRef(0);
  const hiddenAt = useRef(0);
  const lastActivity = useRef(0);
  const busy = useRef(false);
  /** Répliques déjà écrites, prêtes à tomber à l'instant du déclenchement. */
  const prefetched = useRef(new Map<TriggerId, string>());
  const prefetching = useRef(new Set<TriggerId>());

  // --- Mise en place des capteurs ---
  useEffect(() => {
    const now = Date.now();
    const state = engine.current;
    state.startedAt = now;
    sectionSince.current = now;
    themeSince.current = now;
    lastActivity.current = now;

    const d = new Date();
    state.snapshot = {
      ...state.snapshot,
      source: detectSource(document.referrer, window.location.search),
      hour: d.getHours(),
      isWeekend: d.getDay() === 0 || d.getDay() === 6,
      visitCount: readAndBumpVisitCount(),
      device: detectDevice(),
      theme: document.documentElement.dataset.skin ?? "riso",
    };

    state.muted = readMuted();

    // Section courante : la dernière entrée dans le viewport
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const raw = entry.target.id === "top" ? "hero" : entry.target.id;
          if (!isSectionId(raw)) continue;
          const previous = state.snapshot.section;
          if (previous === raw) continue;

          const dwell = (Date.now() - sectionSince.current) / 1000;
          // Bio expédiée : le signal se capte au moment où l'on en sort
          if (previous === "about" && dwell < 5) state.flags.skimmedAbout = true;

          state.snapshot.section = raw as SectionId;
          sectionSince.current = Date.now();
          if (!state.snapshot.sectionsSeen.includes(raw as SectionId)) {
            state.snapshot.sectionsSeen.push(raw as SectionId);
          }
        }
      },
      { threshold: 0.35 },
    );
    for (const id of ["top", "about", "projects", "experience", "photos", "debrief", "contact"]) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }

    // Changement de thème : lu sur l'attribut, sans coupler au SkinTransition
    const skinObserver = new MutationObserver(() => {
      const next = document.documentElement.dataset.skin ?? state.snapshot.theme;
      if (next === state.snapshot.theme) return;
      state.snapshot.themeSwitches += 1;
      state.snapshot.theme = next;
      themeSince.current = Date.now();
    });
    skinObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-skin"],
    });

    const onActivity = () => {
      lastActivity.current = Date.now();
      state.flags.idle = false;
    };
    const onVisibility = () => {
      if (document.hidden) {
        hiddenAt.current = Date.now();
      } else if (hiddenAt.current > 0) {
        state.flags.cameBackAfterMs = Date.now() - hiddenAt.current;
        hiddenAt.current = 0;
      }
    };
    const onGallery = () => {
      state.flags.galleryExpanded = true;
    };
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element | null)?.closest?.("a");
      if (!link) return;
      try {
        const url = new URL(link.getAttribute("href") ?? "", location.href);
        if (url.hostname && url.hostname !== location.hostname) {
          state.flags.outboundHost = url.hostname.replace(/^www\./, "");
        }
      } catch {
        /* href non parsable : on ignore */
      }
    };

    window.addEventListener("scroll", onActivity, { passive: true });
    window.addEventListener("pointermove", onActivity, { passive: true });
    window.addEventListener("keydown", onActivity);
    window.addEventListener("tg:gallery-expanded", onGallery);
    document.addEventListener("visibilitychange", onVisibility);
    document.addEventListener("click", onClick, true);

    return () => {
      observer.disconnect();
      skinObserver.disconnect();
      window.removeEventListener("scroll", onActivity);
      window.removeEventListener("pointermove", onActivity);
      window.removeEventListener("keydown", onActivity);
      window.removeEventListener("tg:gallery-expanded", onGallery);
      document.removeEventListener("visibilitychange", onVisibility);
      document.removeEventListener("click", onClick, true);
    };
  }, []);

  // Changement de langue : on met à jour la locale et on vide le cache de
  // répliques pré-écrites pour ne jamais servir l'ancienne langue.
  useEffect(() => {
    engine.current.snapshot.locale = locale;
    prefetched.current.clear();
    prefetching.current.clear();
  }, [locale]);

  const snapshot = useCallback((): VisitSnapshot => {
    const state = engine.current;
    const now = Date.now();
    return {
      ...state.snapshot,
      dwellSeconds: (now - sectionSince.current) / 1000,
      elapsedSeconds: (now - state.startedAt) / 1000,
      themeSeconds: (now - themeSince.current) / 1000,
      scrolledPct: scrolledPct(),
      locale,
    };
  }, [locale]);

  /**
   * Le modèle met plusieurs secondes à écrire : on anticipe. Dès qu'un
   * déclencheur devient probable, sa réplique part en écriture pour être
   * déjà là au moment voulu. C'est la différence entre une remarque qui
   * tombe juste et une remarque qui tombe dix secondes trop tard.
   */
  const prefetch = useCallback(
    async (trigger: TriggerId) => {
      if (prefetched.current.has(trigger) || prefetching.current.has(trigger)) {
        return;
      }
      prefetching.current.add(trigger);
      try {
        const projected = projectSnapshot(trigger, snapshot());
        const res = await fetch("/api/concierge", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            kind: "line",
            locale,
            event: {
              trigger,
              snapshot: projected,
              focus: focusForSnapshot(trigger, projected),
            },
          }),
        });
        if (res.ok) {
          const data = (await res.json()) as { text: string };
          if (data.text && engine.current.snapshot.locale === locale) {
            prefetched.current.set(trigger, data.text);
          }
        }
      } catch {
        /* le pack écrit prendra le relais */
      } finally {
        prefetching.current.delete(trigger);
      }
    },
    [locale, snapshot],
  );

  /** Une réplique : le serveur écrit, le pack local prend le relais s'il se tait. */
  const speak = useCallback(
    async (event: ConciergeEvent, at: number) => {
      const why = explain(event, locale);

      // Déjà écrite pendant qu'on regardait ailleurs : elle tombe tout de suite.
      let text = prefetched.current.get(event.trigger) ?? "";
      let offline = false;
      if (text) {
        prefetched.current.delete(event.trigger);
      } else {
        try {
          const res = await fetch("/api/concierge", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ kind: "line", event, locale }),
          });
          if (res.ok) text = ((await res.json()) as { text: string }).text;
        } catch {
          /* hors-ligne : le pack écrit prend le relais */
        }
      }

      if (!text) {
        text = fallbackFor(event, locale === "en" ? "en" : "fr");
        offline = true;
      }

      // Une note écrite d'avance est passée pendant l'écriture : elle garde
      // la parole, et ce déclencheur pourra resservir plus tard.
      const state = engine.current;
      if (state.lastAt !== at) {
        state.fired = state.fired.filter((t) => t !== event.trigger);
        return;
      }

      setMessage({
        id: `${event.trigger}-${Date.now()}`,
        trigger: event.trigger,
        text,
        why,
        offline,
        locale,
      });
    },
    [locale],
  );

  // --- La boucle : elle regarde, elle ne parle presque jamais ---
  useEffect(() => {
    const id = setInterval(() => {
      const state = engine.current;
      if (state.muted || busy.current) return;
      // Onglet en arrière-plan : personne ne regarde. On ne brûle pas une
      // réplique dans le vide - elle attendra le retour du visiteur.
      if (document.hidden) return;
      // Onboarding en cours : il se conclut par sa propre note.
      const html = document.documentElement.dataset;
      if (html.onboarding !== undefined || html.intro !== undefined) return;

      state.snapshot = { ...snapshot() };
      if (Date.now() - lastActivity.current > IDLE_AFTER_MS) {
        state.flags.idle = true;
      }

      const event = selectTrigger(state, Date.now());
      if (!event) return;

      busy.current = true;
      const at = Date.now();
      state.fired.push(event.trigger);
      state.lastAt = at;
      // Signaux ponctuels consommés
      state.flags = { ...state.flags, skimmedAbout: false, cameBackAfterMs: 0, galleryExpanded: false, outboundHost: undefined, idle: false };

      void speak(event, at).finally(() => {
        busy.current = false;
        // Pendant que celle-ci s'affiche, on écrit déjà la suivante.
        const next = predictNext(state);
        if (next) void prefetch(next);
      });
    }, TICK_MS);
    return () => clearInterval(id);
  }, [snapshot, speak, prefetch]);

  // La toute première réplique est la plus importante : on la commande dès
  // l'arrivée pour qu'elle soit prête à la fin du silence initial.
  useEffect(() => {
    const id = setTimeout(() => {
      const initial =
        engine.current.snapshot.visitCount > 1 ? "returning" : "arrival";
      if (!engine.current.fired.includes(initial)) {
        void prefetch(initial);
      }
    }, 600);
    return () => clearTimeout(id);
  }, [prefetch]);

  // La réplique s'efface toute seule : elle passe, elle ne s'installe pas.
  // Sauf quand la présentation la retient : le compte repart au relâchement.
  useEffect(() => {
    if (!message || held) return;
    const id = setTimeout(() => setMessage(null), MESSAGE_LIFETIME_MS);
    return () => clearTimeout(id);
  }, [message, held]);

  const requestDebrief = useCallback(() => {
    if (activeDebrief.status !== "idle") return;
    setDebrief({ text: "", status: "loading", locale });
    const event: ConciergeEvent = {
      trigger: "arrival",
      snapshot: snapshot(),
      focus: "",
    };
    void (async () => {
      let text = "";
      try {
        const res = await fetch("/api/concierge", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ kind: "debrief", event, locale }),
        });
        if (res.ok) text = ((await res.json()) as { text: string }).text;
      } catch {
        /* repli local */
      }
      if (!text) {
        text = fallbackDebrief(event.snapshot, locale === "en" ? "en" : "fr");
      }
      setDebrief((prev) =>
        prev.locale === locale ? { text, status: "done", locale } : prev,
      );
    })();
  }, [activeDebrief.status, locale, snapshot]);

  const announce = useCallback(
    (id: NoteId, text: string) => {
      const state = engine.current;
      if (state.muted) return;
      // Le moteur se tait ensuite le temps habituel : pas de réplique qui
      // tombe juste derrière (l'arrivée, 8 s après le chargement). Toujours
      // une nouvelle valeur : une réplique en cours d'écriture saura qu'elle
      // a été devancée.
      state.lastAt = Math.max(Date.now(), state.lastAt + 1);
      const fr = locale === "fr";
      setMessage({
        id: `${id}-${Date.now()}`,
        trigger: id,
        text,
        why: [
          `${fr ? "déclencheur" : "trigger"}: ${id}`,
          `style: ${state.snapshot.theme}`,
        ],
        offline: false,
        locale,
      });
    },
    [locale],
  );

  const mute = useCallback(() => {
    engine.current.muted = true;
    setMessage(null);
    writeMuted(true);
  }, []);

  const unmute = useCallback(() => {
    engine.current.muted = false;
    writeMuted(false);
  }, []);

  return (
    <ConciergeContext.Provider
      value={{
        message: activeMessage,
        dismiss: () => setMessage(null),
        hold: setHeld,
        announce,
        muted,
        mute,
        unmute,
        debrief: activeDebrief,
        requestDebrief,
        snapshot,
      }}
    >
      {children}
    </ConciergeContext.Provider>
  );
}

/**
 * Pour les aperçus des skins (route /preview) : le même contrat, sans
 * capteurs, sans appel à l'API, sans compter de visite.
 */
const inertValue: ConciergeValue = {
  message: null,
  dismiss: () => {},
  hold: () => {},
  announce: () => {},
  muted: true,
  mute: () => {},
  unmute: () => {},
  debrief: { text: "", status: "idle" },
  requestDebrief: () => {},
  snapshot: () => ({
    source: "direct",
    hour: 12,
    isWeekend: false,
    visitCount: 1,
    section: "hero",
    dwellSeconds: 0,
    elapsedSeconds: 0,
    scrolledPct: 0,
    themeSwitches: 0,
    theme: "riso",
    themeSeconds: 0,
    sectionsSeen: [],
    device: "desktop",
    locale: "fr",
  }),
};

export function ConciergePreviewProvider({ children }: { children: ReactNode }) {
  return (
    <ConciergeContext.Provider value={inertValue}>
      {children}
    </ConciergeContext.Provider>
  );
}
