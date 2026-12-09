"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Dictionary } from "@/content/i18n";
import type { Skin } from "@/components/skins/meta";
import type { ConciergeMessage } from "@/lib/concierge/types";
import { useConcierge } from "@/lib/concierge/ConciergeContext";
import { tick } from "@/lib/system/haptics";
import { bindWheelGesture } from "@/lib/system/wheelGesture";

/** Fermeture automatique, si la notification n'est ni dépliée ni survolée */
const AUTO_CLOSE_MS = 7000;
/** Durée de la sortie (glissement vers le haut) */
const HIDE_MS = 450;

const BLOB =
  "M44.6,-64.3C57.1,-55.9,66.1,-42.6,71.6,-27.9C77.2,-13.1,79.3,3.1,74.9,17.2C70.5,31.2,59.6,43.1,47,52.6C34.4,62.1,20.1,69.2,4.4,64.1C-11.3,59,-28.4,41.6,-41.5,32.5C-54.6,23.4,-63.6,12.6,-66.3,-0.5C-69,-13.5,-65.3,-27,-56.9,-36.6C-48.4,-46.2,-35.2,-51.9,-22.4,-60C-9.7,-68.1,2.7,-78.5,15.8,-77.8C28.9,-77,32.1,-72.7,44.6,-64.3Z";

/** L'icône : un clin d'œil au skin en cours. */
function Icon({ skin }: { skin: Skin }) {
  if (skin === "word") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="#5a5a5a"
        strokeWidth="1.9"
        strokeLinecap="round"
        style={{ transform: "rotate(18deg)" }}
      >
        <path d="M9 7v9a3 3 0 0 0 6 0V5.5a2 2 0 0 0-4 0V15a1 1 0 0 0 2 0V8" />
      </svg>
    );
  }
  if (skin === "riso") {
    return (
      <svg viewBox="-95 -95 190 190">
        <path
          d={BLOB}
          fill="#ff4fa3"
          transform="translate(-12,-7)"
          style={{ mixBlendMode: "multiply" }}
        />
        <path
          d={BLOB}
          fill="#0078bf"
          transform="translate(12,7)"
          style={{ mixBlendMode: "multiply" }}
        />
      </svg>
    );
  }
  if (skin === "clean") {
    return (
      <svg viewBox="0 0 24 24" style={{ width: 20, height: 20 }}>
        <path d="M12 4.5l8.5 15h-17z" fill="#fff" />
      </svg>
    );
  }
  return <>#</>;
}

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
}: {
  dict: Dictionary;
  skin: Skin;
  /** Multitâche ouvert : la réplique attend sa fermeture */
  suspended: boolean;
}) {
  const { message, dismiss, hold, mute } = useConcierge();
  const [shown, setShown] = useState<ConciergeMessage | null>(null);
  const [on, setOn] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const expandedRef = useRef(false);
  const hoverRef = useRef(false);
  const dragRef = useRef<{
    y: number;
    id: number;
    dy: number;
    v: number;
    t: number;
    moved: boolean;
    armed: boolean;
  } | null>(null);
  const armedAtRef = useRef(0);
  const shownIdRef = useRef<string | null>(null);

  useEffect(() => {
    expandedRef.current = expanded;
  }, [expanded]);

  const hide = useCallback(() => {
    setOn(false);
    setExpanded(false);
    const card = cardRef.current;
    if (card) {
      card.style.transition = "";
      card.style.transform = "";
    }
    window.setTimeout(() => {
      setShown(null);
      shownIdRef.current = null;
      dismiss();
      hold(false);
    }, HIDE_MS);
  }, [dismiss, hold]);

  /** (Re)lance le compte à rebours de fermeture automatique. */
  const arm = useCallback(() => {
    armedAtRef.current = Date.now();
  }, []);

  // Fermeture automatique : 7 s après le dernier geste, sauf si la
  // notification est dépliée, survolée ou tenue.
  useEffect(() => {
    if (!on) return;
    const id = window.setInterval(() => {
      if (expandedRef.current || hoverRef.current || dragRef.current) {
        armedAtRef.current = Date.now();
      } else if (Date.now() - armedAtRef.current > AUTO_CLOSE_MS) {
        hide();
      }
    }, 250);
    return () => window.clearInterval(id);
  }, [on, hide]);

  // Une réplique arrive : la présentation la retient (sa durée de vie est
  // gérée ici), et l'affiche dès que le multitâche est fermé.
  useEffect(() => {
    if (!message) return;
    hold(true);
    if (suspended || message.id === shownIdRef.current) return;
    const id = window.setTimeout(() => {
      shownIdRef.current = message.id;
      setShown(message);
      setExpanded(false);
      // Deux images : la carte se monte hors écran, puis descend.
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          setOn(true);
          tick(6);
          arm();
        }),
      );
    }, 600);
    return () => window.clearTimeout(id);
  }, [message, suspended, hold, arm]);

  // Échap ferme
  useEffect(() => {
    if (!on) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !suspended) hide();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [on, suspended, hide]);

  // Deux doigts : vers le haut ferme, vers le bas déplie
  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;
    let armed = false;
    return bindWheelGesture(card, {
      enabled: () => on && !suspended,
      accept: (axis) => {
        armed = false;
        if (axis !== "y") return false;
        card.style.transition = "none";
        return true;
      },
      move: (_dx, dy) => {
        card.style.transform = `translateY(${dy < 0 ? dy : dy * 0.3}px)`;
        if (!armed && (dy < -40 || (dy > 36 && !expandedRef.current))) {
          armed = true;
          tick();
          return true;
        }
      },
      end: (_dx, dy) => {
        card.style.transition = "";
        if (dy < -40) {
          hide();
          return;
        }
        card.style.transform = "";
        if (dy > 36) setExpanded(true);
        arm();
      },
    });
  }, [on, suspended, hide, arm]);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as Element).closest("button") || e.button > 0) return;
    dragRef.current = {
      y: e.clientY,
      id: e.pointerId,
      dy: 0,
      v: 0,
      t: 0,
      moved: false,
      armed: false,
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
    const now = performance.now();
    if (Math.abs(dy) > 6) nd.moved = true;
    if (nd.t) nd.v = (dy - nd.dy) / Math.max(1, now - nd.t);
    nd.t = now;
    nd.dy = dy;
    if (!nd.armed && (dy < -40 || (dy > 36 && !expandedRef.current))) {
      nd.armed = true;
      tick();
    }
    e.currentTarget.style.transform = `translateY(${dy < 0 ? dy : dy * 0.3}px)`;
  };

  const onPointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    const nd = dragRef.current;
    if (!nd || e.pointerId !== nd.id) return;
    dragRef.current = null;
    const el = e.currentTarget;
    el.style.transition = "";
    const cancelled = e.type === "pointercancel";
    if (!cancelled && nd.moved && (nd.dy < -40 || nd.v < -0.5)) {
      hide();
      return;
    }
    el.style.transform = "";
    if (!cancelled) {
      if (!nd.moved) setExpanded((x) => !x);
      else if (nd.dy > 36) setExpanded(true);
    }
    arm();
  };

  const year = dict.skinEras[skin].year;
  // Multitâche ouvert : la notification s'efface le temps qu'il se referme.
  const visible = on && !suspended;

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
            <Icon skin={skin} />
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
