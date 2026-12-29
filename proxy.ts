import { NextResponse, type NextRequest } from "next/server";
import { defaultSkin, isSkin } from "@/components/skins/meta";
import { defaultLocale, isLocale } from "@/content/i18n";
import { LOCALE_COOKIE, PREF_MAX_AGE, SKIN_COOKIE } from "@/lib/prefCookie";

const skinCookie = {
  path: "/",
  maxAge: PREF_MAX_AGE.skin,
  sameSite: "lax",
} as const;

/**
 * `?skin=<nom>` dans l'URL = lien partageable avec un skin forcé :
 * on pose le cookie puis on redirige vers l'URL propre.
 * Sinon, `/` est réécrite vers la page statique de la langue et du skin
 * des cookies (`app/(site)/v/[locale]/[skin]`), sans changer l'URL.
 * Un skin déjà choisi est reposé pour 30 jours à chaque visite :
 * il n'expire qu'après un mois sans venir.
 */
export function proxy(request: NextRequest) {
  const skin = request.nextUrl.searchParams.get("skin");
  if (skin !== null && isSkin(skin)) {
    const url = request.nextUrl.clone();
    url.searchParams.delete("skin");
    const response = NextResponse.redirect(url);
    response.cookies.set(SKIN_COOKIE, skin, skinCookie);
    return response;
  }
  const current = request.cookies.get(SKIN_COOKIE)?.value;
  const locale = request.cookies.get(LOCALE_COOKIE)?.value;
  const url = request.nextUrl.clone();
  url.pathname = `/v/${isLocale(locale) ? locale : defaultLocale}/${isSkin(current) ? current : defaultSkin}`;
  const response = NextResponse.rewrite(url);
  if (isSkin(current)) response.cookies.set(SKIN_COOKIE, current, skinCookie);
  return response;
}

export const config = {
  matcher: "/",
};
