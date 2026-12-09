import { redirect } from "next/navigation";

/**
 * Toute URL inconnue renvoie vers l'accueil. Le site tient en une page, et
 * avec deux layouts racines, (site) et (preview), une 404 n'aurait aucun
 * habillage. Les routes précises (aperçus, .vcf, API, fichiers de
 * métadonnées) passent toujours avant ce segment attrape-tout.
 */
export default function UnknownRoute(): never {
  redirect("/");
}
