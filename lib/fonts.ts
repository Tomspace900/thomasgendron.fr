import { Archivo, Geist, Geist_Mono, Space_Mono } from "next/font/google";

/** Polices des 4 skins, partagées par le site et les aperçus (/preview). */
const archivo = Archivo({
  subsets: ["latin"],
  variable: "--font-archivo",
  axes: ["wdth"],
});

const spaceMono = Space_Mono({
  weight: ["400", "700"],
  subsets: ["latin"],
  variable: "--font-space-mono",
});

// Fontes du skin clean - pas de preload : elles ne se chargent
// que quand le skin est actif (font-family scopée par data-skin).
const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans",
  preload: false,
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono-v",
  preload: false,
});

export const fontClassName = [
  archivo.variable,
  spaceMono.variable,
  geist.variable,
  geistMono.variable,
].join(" ");
