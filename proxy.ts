import { NextResponse, type NextRequest } from "next/server";
import { isSkin } from "@/components/skins/meta";
import { SKIN_COOKIE } from "@/lib/skin";
import { SURFACE_HEADER, isLabPath } from "@/lib/surface";

/**
 * `?skin=<nom>` dans l'URL = lien partageable avec un skin forcé :
 * on pose le cookie puis on redirige vers l'URL propre.
 *
 * `/lab` : on marque la requête pour que le layout racine rende un shell nu
 * (pas de skin, pas de Concierge). Partout ailleurs, on retire ce header pour
 * qu'un client ne puisse pas le forger.
 */
export function proxy(request: NextRequest) {
  const headers = new Headers(request.headers);

  if (isLabPath(request.nextUrl.pathname)) {
    headers.set(SURFACE_HEADER, "lab");
    return NextResponse.next({ request: { headers } });
  }

  const skin = request.nextUrl.searchParams.get("skin");
  if (skin !== null && isSkin(skin)) {
    const url = request.nextUrl.clone();
    url.searchParams.delete("skin");
    const response = NextResponse.redirect(url);
    response.cookies.set(SKIN_COOKIE, skin, {
      path: "/",
      maxAge: 31_536_000,
      sameSite: "lax",
    });
    return response;
  }

  headers.delete(SURFACE_HEADER);
  return NextResponse.next({ request: { headers } });
}

export const config = {
  matcher: ["/", "/lab/:path*"],
};
