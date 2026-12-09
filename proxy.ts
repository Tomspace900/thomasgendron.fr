import { NextResponse, type NextRequest } from "next/server";
import { isSkin } from "@/components/skins/meta";
import { PREF_MAX_AGE } from "@/lib/prefCookie";
import { SKIN_COOKIE } from "@/lib/skin";

const skinCookie = {
  path: "/",
  maxAge: PREF_MAX_AGE.skin,
  sameSite: "lax",
} as const;

/**
 * `?skin=<nom>` dans l'URL = lien partageable avec un skin forcé :
 * on pose le cookie puis on redirige vers l'URL propre.
 * Sinon, un skin déjà choisi est reposé pour 30 jours à chaque visite :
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
  const response = NextResponse.next();
  const current = request.cookies.get(SKIN_COOKIE)?.value;
  if (isSkin(current)) response.cookies.set(SKIN_COOKIE, current, skinCookie);
  return response;
}

export const config = {
  matcher: "/",
};
