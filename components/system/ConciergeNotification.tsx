"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Dictionary } from "@/content/i18n";
import type { Skin } from "@/components/skins/meta";
import type { ConciergeMessage } from "@/lib/concierge/types";
import { useConcierge } from "@/lib/concierge/ConciergeContext";
import { haptic } from "@/lib/system/haptics";
import { velocityTracker } from "@/lib/system/velocity";
import { bindWheelGesture, onceLatch } from "@/lib/system/wheelGesture";
import { ConciergeIcon } from "./ConciergeIcon";

/** Fermeture automatique, si la notification n'est ni dépliée ni survolée */
const AUTO_CLOSE_MS = 7000;
/** L'invitation d'intro laisse un peu plus de temps pour cliquer */
const INTRO_AUTO_CLOSE_MS = 10000;
/** Durée de la sortie (glissement vers le haut) */
const HIDE_MS = 450;
/** Délai avant l'arrivée (et après la fermeture du multitâche) */
const SHOW_DELAY_MS = 600;
/** Vers le haut : ferme. Vers le bas : déplie le « pourquoi ». */
const CLOSE_PX = 40;
const EXPAND_PX = 36;

/** La carte suit le doigt : librement vers le haut, freinée vers le bas. */
const pull = (dy: number) => `translateY(${dy < 0 ? dy : dy * 0.3}px)`;

/** Le geste franchit le seuil : assez haut pour fermer, ou pour déplier. */
const hooks = (dy: number, expanded: boolean) =>
  dy < -CLOSE_PX || (dy > EXPAND_PX && !expanded);

type Drag = {
  y: number;
  id: number;
  dy: number;
  moved: boolean;
  vel: ReturnType<typeof velocityTracker>;
};

/**
 * Le concierge parle comme une notification du système : identique dans
 * les 4 skins (seule l'icône fait un clin d'œil au skin en cours).
 * Toucher ou tirer vers le bas : « Comment je sais ça ». Glisser vers le
 * haut ou Échap : fermer. Sur ordinateur, deux doigts font pareil.
 * La logique (quand parler, quoi dire) reste dans lib/concierge.
 */
export function ConciergeNotification({
  dict,
  skin,
  suspended,
  onIntroVisibleChange,
}: {
  dict: Dictionary;
  skin: Skin;
  /** Multitâche ouvert : la réplique attend sa fermeture */
  suspended: boolean;
  /** Signale quand la notif d'intro est visible à l'écran (pour synchroniser la pilule) */
  onIntroVisibleChange?: (visible: boolean) => void;
}) {
  const { message, dismiss, hold, mute } = useConcierge();
  const [shown, setShown] = useState<ConciergeMessage | null>(null);
  const [on, setOn] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const onRef = useRef(false);
  const suspendedRef = useRef(false);
  const expandedRef = useRef(false);
  const hoverRef = useRef(false);
  const dragRef = useRef<Drag | null>(null);
  const armedAtRef = useRef(0);
  const shownIdRef = useRef<string | null>(null);
  const messageRef = useRef(message);
  const hideTimer = useRef(0);

  useEffect(() => {
    onRef.current = on;
  }, [on]);

  useEffect(() => {
    suspendedRef.current = suspended;
  }, [suspended]);

  useEffect(() => {
    expandedRef.current = expanded;
  }, [expanded]);

  useEffect(() => {
    messageRef.current = message;
  }, [message]);

  useEffect(() => () => window.clearTimeout(hideTimer.current), []);

  const hide = useCallback(() => {
    if (hideTimer.current) return; // déjà en train de partir
    dragRef.current = null;
    setOn(false);
    setExpanded(false);
    const card = cardRef.current;
    if (card) {
      card.style.transition = "";
      card.style.transform = "";
    }
    const id = shownIdRef.current;
    hideTimer.current = window.setTimeout(() => {
      hideTimer.current = 0;
      setShown(null);
      shownIdRef.current = null;
      // Une nouvelle réplique est peut-être arrivée entre-temps : on ne
      // congédie que celle qu'on vient de fermer.
      const current = messageRef.current;
      if (!current || current.id === id) {
        dismiss();
        hold(false);
      }
    }, HIDE_MS);
  }, [dismiss, hold]);

  /** (Re)lance le compte à rebours de fermeture automatique. */
  const arm = useCallback(() => {
    armedAtRef.current = Date.now();
  }, []);

  /** Fin d'un glissement : fermer, déplier, ou revenir en place. */
  const release = useCallback(
    (card: HTMLElement, dy: number, flungUp = false) => {
      card.style.transition = "";
      if (dy < -CLOSE_PX || flungUp) {
        hide();
        return;
      }
      card.style.transform = "";
      if (dy > EXPAND_PX) setExpanded(true);
      arm();
    },
    [hide, arm],
  );

  // Fermeture automatique : 7 s après le dernier geste (10 s pour l'intro),
  // sauf si la notification est dépliée, survolée ou tenue.
  useEffect(() => {
    if (!on) return;
    const ttl =
      shown?.trigger === "intro" ? INTRO_AUTO_CLOSE_MS : AUTO_CLOSE_MS;
    const id = window.setInterval(() => {
      if (expandedRef.current || hoverRef.current || dragRef.current) {
        armedAtRef.current = Date.now();
      } else if (Date.now() - armedAtRef.current > ttl) {
        hide();
      }
    }, 250);
    return () => window.clearInterval(id);
  }, [on, shown?.trigger, hide]);

  // Une réplique arrive : la présentation la retient (sa durée de vie est
  // gérée ici), et l'affiche dès que le multitâche est fermé. Si elle est
  // congédiée de l'extérieur (ex. découverte de la pilule ou changement de
  // langue), on ferme proprement la carte en cours.
  useEffect(() => {
    if (!message) {
      if (shownIdRef.current) hide();
      else hold(false);
      return;
    }
    hold(true);
    if (suspended || message.id === shownIdRef.current) return;
    let raf1 = 0;
    let raf2 = 0;
    const id = window.setTimeout(() => {
      shownIdRef.current = message.id;
      setShown(message);
      setExpanded(false);
      // Deux images : la carte se monte hors écran, puis descend.
      raf1 = requestAnimationFrame(() => {
        raf1 = 0;
        raf2 = requestAnimationFrame(() => {
          raf2 = 0;
          setOn(true);
          haptic("notify");
          arm();
        });
      });
    }, SHOW_DELAY_MS);
    return () => {
      window.clearTimeout(id);
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, [message, suspended, hold, arm, hide]);

  // Échap ferme
  useEffect(() => {
    if (!on) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !suspended) hide();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [on, suspended, hide]);

  // Deux doigts : vers le haut ferme, vers le bas déplie (branché une seule
  // fois sur la carte, sans démonter/remonter à chaque ouverture du multitâche).
  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;
    let latch = onceLatch();
    return bindWheelGesture(card, {
      enabled: () => onRef.current && !suspendedRef.current,
      accept: (axis) => {
        if (axis !== "y") return false;
        latch = onceLatch();
        card.style.transition = "none";
        return true;
      },
      move: (_dx, dy) => {
        card.style.transform = pull(dy);
        // Seuil franchi : le geste se termine aussitôt
        return latch(hooks(dy, expandedRef.current));
      },
      end: (_dx, dy) => release(card, dy),
    });
  }, [shown, release]);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as Element).closest("button") || e.button > 0) return;
    dragRef.current = {
      y: e.clientY,
      id: e.pointerId,
      dy: 0,
      moved: false,
      vel: velocityTracker(),
    };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* rien */
    }
    e.currentTarget.style.transition = "none";
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const nd = dragRef.current;
    if (!nd || e.pointerId !== nd.id) return;
    const dy = e.clientY - nd.y;
    if (Math.abs(dy) > 6) nd.moved = true;
    nd.vel.push(dy);
    nd.dy = dy;
    e.currentTarget.style.transform = pull(dy);
  };

  /** pointerup, ou geste interrompu (pointercancel, capture perdue). */
  const onPointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    const nd = dragRef.current;
    if (!nd || e.pointerId !== nd.id) return;
    dragRef.current = null;
    const el = e.currentTarget;
    if (e.type === "pointerup" && nd.moved) {
      release(el, nd.dy, nd.vel.v < -0.5);
      return;
    }
    // Simple toucher : déplie ou replie. Interrompu : tout revient.
    el.style.transition = "";
    el.style.transform = "";
    if (e.type === "pointerup") setExpanded((x) => !x);
    arm();
  };

  const year = dict.skinEras[skin].year;
  // Multitâche ouvert : la notification s'efface le temps qu'il se referme.
  const visible = on && !suspended;
  const introVisible = visible && shown?.trigger === "intro";

  useEffect(() => {
    onIntroVisibleChange?.(introVisible);
  }, [introVisible, onIntroVisibleChange]);

  useEffect(
    () => () => onIntroVisibleChange?.(false),
    [onIntroVisibleChange],
  );

  return (
    <div
      className={`sys-nt${visible ? " on" : ""}${expanded ? " x" : ""}`}
      role="status"
      aria-live="polite"
      inert={!visible}
    >
      {shown && (
        <div
          ref={cardRef}
          className="sys-ntc"
          tabIndex={0}
          aria-expanded={expanded}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerEnd}
          onPointerCancel={onPointerEnd}
          onLostPointerCapture={onPointerEnd}
          onMouseEnter={() => {
            hoverRef.current = true;
          }}
          onMouseLeave={() => {
            hoverRef.current = false;
          }}
          onKeyDown={(e) => {
            if (e.target !== e.currentTarget) return;
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setExpanded((x) => !x);
              arm();
            }
          }}
        >
          {/* Comme une notification macOS : la croix n'apparaît qu'au survol
              (ou au focus clavier), et seulement avec une souris. */}
          <button
            type="button"
            className="sys-ntclose"
            aria-label={dict.system.closeNotification}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              hide();
            }}
          >
            <svg viewBox="0 0 10 10" aria-hidden>
              <path d="M2 2l6 6M8 2L2 8" />
            </svg>
          </button>
          <span className="sys-nti" data-ic={skin} aria-hidden title={year}>
            <ConciergeIcon skin={skin} />
          </span>
          <div>
            <p className="sys-nth">
              <b>{dict.system.conciergeTitle}</b>
              <span>{dict.system.now}</span>
            </p>
            <p>{shown.text}</p>
            <div className="sys-ntx">
              <div>
                <ul className="sys-ntw">
                  <li>{dict.concierge.why}</li>
                  {shown.why.map((w) => (
                    <li key={w}>· {w}</li>
                  ))}
                  {shown.offline && <li>· {dict.concierge.offline}</li>}
                </ul>
                <div className="sys-nta">
                  <button
                    type="button"
                    tabIndex={expanded ? 0 : -1}
                    onClick={() => {
                      mute();
                      hide();
                    }}
                  >
                    {dict.concierge.mute}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
