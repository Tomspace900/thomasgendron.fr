import { cookies } from "next/headers";
import {
  COLOR_SCHEME_COOKIE,
  isColorScheme,
  type ColorScheme,
} from "@/lib/colorScheme";

/** Côté serveur : thème forcé depuis le cookie, `undefined` = suit le système. */
export async function getColorScheme(): Promise<ColorScheme | undefined> {
  const store = await cookies();
  const value = store.get(COLOR_SCHEME_COOKIE)?.value;
  return isColorScheme(value) ? value : undefined;
}
