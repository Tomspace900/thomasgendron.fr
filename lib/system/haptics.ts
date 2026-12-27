/**
 * Retours haptiques minimaux (1 ms), réservés aux 3 moments clés :
 * arrivée d'une notification, ouverture du multitâche et changement d'époque.
 */
export type HapticKind = "open" | "confirm" | "notify";

const PATTERNS: Record<HapticKind, number> = {
  /** Arrivée d'une notification du concierge */
  notify: 1,
  /** Ouverture du multitâche */
  open: 1,
  /** Changement de fenêtre / époque */
  confirm: 1,
};

let label: HTMLLabelElement | null = null;
let reducedMotion: MediaQueryList | null = null;

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || !("matchMedia" in window)) return false;
  reducedMotion ??= window.matchMedia("(prefers-reduced-motion: reduce)");
  return reducedMotion.matches;
}

function switchLabel(): HTMLLabelElement {
  if (label && label.isConnected) return label;
  label = document.createElement("label");
  const input = document.createElement("input");
  input.type = "checkbox";
  input.setAttribute("switch", "");
  input.tabIndex = -1;
  label.append(input);
  label.setAttribute("aria-hidden", "true");
  // Visuellement masqué plutôt que `display: none` : un élément non rendu
  // risque de ne plus déclencher le tic sur certaines versions d'iOS.
  label.style.cssText =
    "position:fixed;left:-9999px;top:0;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none";
  document.body.append(label);
  return label;
}

export function haptic(kind: HapticKind) {
  try {
    if (prefersReducedMotion()) return;
    if (navigator.userActivation && !navigator.userActivation.hasBeenActive) {
      return;
    }
    if (typeof navigator.vibrate === "function") {
      navigator.vibrate(PATTERNS[kind]);
    } else {
      switchLabel().click();
    }
  } catch {
    /* pas d'haptique disponible : silence */
  }
}
