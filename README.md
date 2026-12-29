# thomasgendron.fr - v5 « Surimpression »

Site perso de Thomas Gendron. Un seul contenu, quatre styles interchangeables :
**Graphic** (direction artistique risographie), **Vercel** (sobre, palette
Geist), **Word 97** (pastiche Windows 95 / Office) et **.md** (lecteur Markdown
épuré avec bascule Brut / Rendu).

**Stack** : Next.js 16 (App Router) · React 19 · Tailwind CSS 4 · Motion · TypeScript

## Démarrer

```bash
pnpm install
pnpm dev        # http://localhost:3000
pnpm build      # build de production
```

## Variables d'environnement

Copier `.env.example` vers `.env.local` :

- `GEMINI_API_KEY` - clé Gemini pour le Concierge (`app/api/concierge/route.ts`).
  Jamais côté client. Sans clé, le site sert le pack de répliques écrit à la main.
- `GEMINI_MODEL` (optionnel) - défaut `gemini-3.5-flash-lite` (compatible aussi avec `gemini-3.8-flash` ou `gemini-4-hydrogen`).

Rate-limiting : fenêtre glissante en mémoire par IP dans `lib/rate-limit.ts`
(best-effort sur serverless).

## Le Concierge - IA ambiante

Une présence discrète observe la visite côté client (`lib/concierge/`) et
commente certains événements (provenance, heure, temps de lecture, changement
de style) puis rédige le « Mot de la fin » en bas de page.

- **Moteur déterministe** (`lib/concierge/triggers.ts`) : le code décide *quand*
  parler ; le modèle ne décide que *quoi* dire.
- **Faits, voix et repli hors-ligne** (`content/concierge.ts`) : un seul
  fichier versionné. Pas de pré-prompt caché en variable d'environnement.
- **Cache par signature** (`app/api/concierge/route.ts`) : réutilise et enrichit
  un vivier de variantes en tâche de fond (`after()`).

## Skins - « même contenu, quatre présentations »

Le design est découplé du contenu : chaque skin implémente le contrat
`components/skins/types.ts` (`Header` + `Page` + `Chrome`, mêmes props
partout) avec ses propres composants. Sélection par cookie `skin`
(défaut `riso`), lien partageable via `?skin=<nom>` (géré par `proxy.ts`).

Chaque couple (langue, skin) est une page statique (`app/(site)/v/[locale]/[skin]`)
servie par le CDN ; `proxy.ts` y réécrit `/` selon les cookies. Seul le code du
skin actif bloque l'affichage : les trois autres se préchargent en arrière-plan
(`components/skins/views.tsx`), et changer de skin se fait sans serveur.

Ajouter un skin : créer `components/skins/<nom>/` qui exporte un `SkinDef`,
puis l'enregistrer dans `meta.ts`, `index.ts` et `views.tsx` (`components/skins/`).

## Éditer le contenu

Tout le contenu vit dans `content/` :

| Fichier | Contenu |
|---|---|
| `content/i18n/fr.ts`, `en.ts` | tous les textes du site (typés par `types.ts`) |
| `content/projects.ts` | la sélection de projets (tags, liens, slugs typés) |
| `content/experience.ts` | la timeline parcours |
| `content/photos.ts` | les photos de voyage (`public/images/photos/`) |
| `content/concierge.ts` | faits, voix et répliques de repli du Concierge |
| `content/site.ts` | URL canonique, email, liens sociaux, chemin du CV |

Ajouter des photos : déposer les originaux dans `photos-src/` puis exécuter
`node scripts/process-photos.mjs` (conversion WebP + dimensions).

**Ajouter une langue** : créer `content/i18n/<locale>.ts` (le type `Dictionary`
guide toutes les clés) et l'ajouter au registre dans `content/i18n/index.ts`.

## Déployer (Vercel)

```bash
vercel
```

- Renseigner `GEMINI_API_KEY` dans les settings du projet Vercel.
- Activer **Web Analytics** dans le dashboard Vercel (`<Analytics />` est monté
  uniquement en production dans le layout du site).
