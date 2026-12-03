import type { Metadata, Viewport } from "next";
import "./lab.css";

export const metadata: Metadata = {
  title: "Lab - Thomas Gendron",
  description: "Prototypes de changement d'époque (bac à sable).",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#0d0d0f",
};

export default function LabLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
