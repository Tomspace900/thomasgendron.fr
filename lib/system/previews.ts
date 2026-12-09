import { SECTION_IDS, scrollTopFor, type Anchor } from "./anchor";
import type { Skin } from "@/components/skins/meta";
import type { Locale } from "@/content/i18n";
import { STAGE_ID } from "./stage";

/**
 * Aperçus fidèles des skins NON actifs. Le site ne charge que le skin
 * actif ; pour les cartes du multitâche et la page voisine du glissement
 * latéral, on va chercher le vrai HTML du skin visé (route statique
 * /preview/[locale]/[skin]), on en retire les scripts et on l'injecte figé.
 * Le CSS des 4 skins est déjà chargé (feuille globale, règles scopées par
 * `data-skin`), les polices aussi (variables sur `html`).
 */
const cache = new Map<string, Promise<HTMLElement | null>>();

const key = (locale: Locale, skin: Skin) => `${locale}:${skin}`;

/** Nettoie l'arbre importé : ni scripts, ni ids (doublons), ni focus. */
function sanitize(root: HTMLElement) {
  root
    .querySelectorAll("script, link, noscript, template")
    .forEach((n) => n.remove());
  root.querySelectorAll<HTMLElement>("[id]").forEach((el) => {
    const id = el.id;
    if ((SECTION_IDS as readonly string[]).includes(id) && !el.closest(`[data-sec="${id}"]`)) {
      el.dataset.sec = id;
    }
    el.removeAttribute("id");
  });
  root
    .querySelectorAll("[autofocus]")
    .forEach((n) => n.removeAttribute("autofocus"));
  // Médias : rien ne doit se lancer dans un aperçu
  root.querySelectorAll("video, audio").forEach((m) => {
    m.removeAttribute("autoplay");
  });
}

export function loadPreview(
  locale: Locale,
  skin: Skin,
): Promise<HTMLElement | null> {
  const k = key(locale, skin);
  const hit = cache.get(k);
  if (hit) return hit;
  const job = fetch(`/preview/${locale}/${skin}`)
    .then((r) => (r.ok ? r.text() : null))
    .then((html) => {
      if (!html) return null;
      const doc = new DOMParser().parseFromString(html, "text/html");
      const root = doc.querySelector<HTMLElement>("[data-preview-root]");
      if (!root) return null;
      sanitize(root);
      return document.importNode(root, true) as HTMLElement;
    })
    .catch(() => null);
  cache.set(k, job);
  // Un échec ne doit pas bloquer la tentative suivante
  job.then((v) => {
    if (!v) cache.delete(k);
  });
  return job;
}

export function peekPreview(locale: Locale, skin: Skin): boolean {
  return cache.has(key(locale, skin));
}

/**
 * Une « vue » : la page d'un skin à la taille de l'écran, positionnée à
 * l'ancre de lecture. Le cadre porte un `transform` (échelle) : les
 * éléments `fixed` du skin (header, grain) se calent sur lui ; le contenu
 * défile par un décalage vertical.
 */
export type View = {
  frame: HTMLElement;
  content: HTMLElement;
  /** Replace le contenu à l'ancre `a` (mesures à l'échelle `scale`) */
  place: (a: Anchor, scale?: number) => void;
};

function buildView(
  skin: Skin,
  nodes: HTMLElement[],
  w: number,
  h: number,
): View {
  const frame = document.createElement("div");
  frame.dataset.skin = skin;
  frame.dataset.preview = "";
  frame.setAttribute("aria-hidden", "true");
  frame.inert = true;
  frame.style.cssText = `position:absolute;left:0;top:0;width:${w}px;height:${h}px;overflow:hidden;transform-origin:0 0;transform:translate3d(0,0,0)`;
  const content = document.createElement("div");
  content.className = "preview-content";
  for (const node of nodes) {
    if (node.tagName === "MAIN") content.append(node);
    else frame.append(node);
  }
  frame.prepend(content);
  return {
    frame,
    content,
    place(a, scale = 1) {
      content.style.transform = "";
      const y = scrollTopFor(content, a, scale);
      const max = Math.max(0, content.scrollHeight - h);
      content.style.transform = `translateY(${-Math.min(y, max)}px)`;
    },
  };
}

/** Vue d'un skin non actif, depuis l'aperçu chargé (cloné). */
export function previewView(
  template: HTMLElement,
  skin: Skin,
  w: number,
  h: number,
): View {
  const copy = template.cloneNode(true) as HTMLElement;
  return buildView(skin, [...copy.children] as HTMLElement[], w, h);
}

/**
 * Vue du skin ACTIF : un clone figé de la vraie page (header + contenu +
 * overlays), plus fidèle qu'un aperçu car il garde l'état courant (photos
 * dépliées, mode brut du .md…).
 */
export function liveView(skin: Skin, w: number, h: number): View | null {
  const stage = document.getElementById(STAGE_ID);
  if (!stage) return null;
  const copy = stage.cloneNode(true) as HTMLElement;
  sanitize(copy);
  const main = copy.querySelector("main");
  if (main) main.style.transform = "";
  return buildView(skin, [...copy.children] as HTMLElement[], w, h);
}
