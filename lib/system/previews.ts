import {
  SECTION_IDS,
  measureSections,
  scrollTopFromMeasured,
  type Anchor,
  type MeasuredSection,
} from "./anchor";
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
/**
 * Vues déjà construites par (locale, skin, largeur, hauteur) : évite de
 * re-cloner 3 arbres DOM complets et de re-mesurer leurs sections à chaque
 * ouverture du multitâche ou glissement latéral.
 */
const viewCache = new Map<string, View>();
let viewCacheDims = "";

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
  // Médias : rien ne doit se lancer dans un aperçu ; images décodées en
  // asynchrone tout en conservant `loading="lazy"` hors fenêtre visible.
  root.querySelectorAll("video, audio").forEach((m) => {
    m.removeAttribute("autoplay");
  });
  root.querySelectorAll<HTMLImageElement>("img").forEach((img) => {
    img.decoding = "async";
  });
}

/** Retire les balises `<script>` avant `DOMParser` (payloads RSC Next.js). */
const SCRIPT_RE = /<script\b[^>]*>[\s\S]*?<\/script>/gi;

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
      const doc = new DOMParser().parseFromString(
        html.replace(SCRIPT_RE, ""),
        "text/html",
      );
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
  /** Remet le style de base du cadre (après un vol plein écran). */
  resetFrame: (scale: number) => void;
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
  const baseCss = `position:absolute;left:0;top:0;width:${w}px;height:${h}px;overflow:hidden;transform-origin:0 0;`;
  frame.style.cssText = `${baseCss}transform:translate3d(0,0,0)`;
  const content = document.createElement("div");
  content.className = "preview-content";
  for (const node of nodes) {
    if (node.tagName === "MAIN") content.append(node);
    else frame.append(node);
  }
  frame.prepend(content);

  let measured: MeasuredSection[] | null = null;
  let maxScroll = 0;
  let fontsHooked = false;

  return {
    frame,
    content,
    resetFrame(scale) {
      frame.classList.remove("sys-flyer");
      frame.style.cssText = `${baseCss}transform:translate3d(0,0,0) scale(${scale})`;
    },
    place(a, scale = 1) {
      if (!measured) {
        content.style.transform = "";
        // Échelle réelle (ex. flyer voisin déjà mis à l'échelle pendant un
        // glissement latéral) pour ne jamais fausser les mesures en cache.
        const actualScale =
          frame.getBoundingClientRect().width / Math.max(1, w) || scale;
        measured = measureSections(content, actualScale);
        maxScroll = Math.max(0, content.scrollHeight - h);
        // Si des polices chargent encore, on invalidera le cache une seule
        // fois à leur arrivée au lieu de re-mesurer à chaque ouverture.
        if (
          !fontsHooked &&
          "fonts" in document &&
          document.fonts.status !== "loaded"
        ) {
          fontsHooked = true;
          void document.fonts.ready.then(() => {
            if (!measured) return;
            for (const s of measured) {
              s.el.style.contentVisibility = "";
              s.el.style.containIntrinsicSize = "";
            }
            measured = null;
          });
        }
      }
      const clampedY = Math.min(scrollTopFromMeasured(measured, a), maxScroll);
      // 2D `translateY` (pas `translate3d`) : évite d'allouer une couche GPU
      // tuilée de 6000 px de haut ; seul le cadre `frame` (W x H) est promu.
      content.style.transform = `translateY(${-clampedY}px)`;

      // Culling des sections hors fenêtre visible : évite de rastériser et
      // décoder ~80% du DOM et des images invisibles dans chaque carte.
      const pad = 240;
      const viewTop = clampedY - pad;
      const viewBottom = clampedY + h + pad;
      for (const s of measured) {
        const visible = s.top + s.height >= viewTop && s.top <= viewBottom;
        if (visible) {
          if (s.el.style.contentVisibility) {
            s.el.style.contentVisibility = "";
            s.el.style.containIntrinsicSize = "";
          }
          if (!s.el.dataset.imgsWarmed) {
            s.el.dataset.imgsWarmed = "1";
            s.el.querySelectorAll<HTMLImageElement>('img[loading="lazy"]').forEach(
              (img) => img.removeAttribute("loading"),
            );
          }
        } else if (s.el.style.contentVisibility !== "hidden") {
          s.el.style.contentVisibility = "hidden";
          s.el.style.containIntrinsicSize = `auto ${Math.round(s.height)}px`;
        }
      }
    },
  };
}

/**
 * Vue d'un skin non actif, réutilisée en cache tant que la taille d'écran
 * ne change pas (évite le re-clonage DOM sur chaque ouverture/swipe).
 */
export function previewView(
  template: HTMLElement,
  locale: Locale,
  skin: Skin,
  w: number,
  h: number,
): View {
  const dims = `${w}x${h}`;
  if (dims !== viewCacheDims) {
    viewCache.clear();
    viewCacheDims = dims;
  }
  const k = key(locale, skin);
  const cached = viewCache.get(k);
  if (cached && !cached.frame.isConnected) {
    return cached;
  }
  const copy = template.cloneNode(true) as HTMLElement;
  const view = buildView(skin, [...copy.children] as HTMLElement[], w, h);
  if (!cached) viewCache.set(k, view);
  return view;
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
