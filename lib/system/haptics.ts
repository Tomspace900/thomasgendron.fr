/**
 * Retour haptique : UN seul tic par geste, au moment où il « accroche »
 * (seuil franchi), jamais à la validation.
 *
 * - Android : `navigator.vibrate`.
 * - iPhone (iOS 18 et plus) : Safari n'expose pas l'API de vibration, mais
 *   basculer un `<input type="checkbox" switch>` produit le tic système ; on
 *   clique un `<label>` caché qui l'enveloppe.
 *
 * Limite : ces API exigent une action récente de l'utilisateur. Pendant un
 * geste, c'est garanti ; hors geste (arrivée d'une notification), Chrome
 * Android vibre seulement si l'on a déjà touché la page, et iOS ne produit
 * probablement aucun tic. C'est donc un bonus, jamais une information.
 */
let label: HTMLLabelElement | null = null;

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

export function tick(ms = 10) {
  try {
    if (typeof navigator.vibrate === "function") {
      navigator.vibrate(ms);
    } else {
      switchLabel().click();
    }
  } catch {
    /* pas d'haptique disponible : silence */
  }
}

/**
 * Le tic d'un geste : à créer au début du geste, puis à appeler à chaque
 * mouvement avec la condition d'accroche. Il vibre la première fois qu'elle
 * est vraie (et renvoie `true` à ce moment-là), plus jamais ensuite.
 */
export function tickOnce(): (hooked: boolean) => boolean {
  let done = false;
  return (hooked) => {
    if (done || !hooked) return false;
    done = true;
    tick();
    return true;
  };
}
