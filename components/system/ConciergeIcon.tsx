import type { Skin } from "@/components/skins/meta";
import { INK_BLOB } from "@/lib/inkBlob";

/**
 * L'icône de la notification : un clin d'œil au skin en cours (trombone,
 * taches d'encre, triangle, dièse). Le fond est posé en CSS (`.sys-nti`).
 */
export function ConciergeIcon({ skin }: { skin: Skin }) {
  if (skin === "word") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="#5a5a5a"
        strokeWidth="1.9"
        strokeLinecap="round"
        style={{ transform: "rotate(18deg)" }}
      >
        <path d="M9 7v9a3 3 0 0 0 6 0V5.5a2 2 0 0 0-4 0V15a1 1 0 0 0 2 0V8" />
      </svg>
    );
  }
  if (skin === "riso") {
    return (
      <svg viewBox="-95 -95 190 190">
        <path
          d={INK_BLOB}
          fill="#ff4fa3"
          transform="translate(-12,-7)"
          style={{ mixBlendMode: "multiply" }}
        />
        <path
          d={INK_BLOB}
          fill="#0078bf"
          transform="translate(12,7)"
          style={{ mixBlendMode: "multiply" }}
        />
      </svg>
    );
  }
  if (skin === "clean") {
    return (
      <svg viewBox="0 0 24 24" style={{ width: 20, height: 20 }}>
        <path d="M12 4.5l8.5 15h-17z" fill="#fff" />
      </svg>
    );
  }
  return <>#</>;
}
