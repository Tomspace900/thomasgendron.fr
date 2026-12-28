import type { SkinDef } from "./types";
import type { Skin } from "./meta";
import { riso } from "./riso";
import { clean } from "./clean";
import { word } from "./word";
import { markdown } from "./markdown";

/**
 * Registre complet des skins, réservé aux aperçus statiques (/preview), dont
 * les scripts ne sont jamais exécutés. NE PAS l'importer depuis le site : il
 * embarque le JS des 4 skins. Le site passe par `views.tsx`, qui le découpe.
 *
 * Ajouter un skin = créer son dossier (contrat `SkinDef`), l'ajouter ici,
 * dans `views.tsx` et dans `meta.ts`.
 */
export const skins: Record<Skin, SkinDef> = { riso, clean, word, markdown };

export type { Skin, SkinDef };
export { defaultSkin, isSkin, skinMeta } from "./meta";
