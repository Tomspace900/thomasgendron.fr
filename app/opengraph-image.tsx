import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt =
  "Thomas Gendron - Ingénieur full-stack. Un portfolio, quatre styles : Graphic, Vercel, Word 97 et .md.";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

const BLOB =
  "M44.6,-64.3C57.1,-55.9,66.1,-42.6,71.6,-27.9C77.2,-13.1,79.3,3.1,74.9,17.2C70.5,31.2,59.6,43.1,47,52.6C34.4,62.1,20.1,69.2,4.4,64.1C-11.3,59,-28.4,41.6,-41.5,32.5C-54.6,23.4,-63.6,12.6,-66.3,-0.5C-69,-13.5,-65.3,-27,-56.9,-36.6C-48.4,-46.2,-35.2,-51.9,-22.4,-60C-9.7,-68.1,2.7,-78.5,15.8,-77.8C28.9,-77,32.1,-72.7,44.6,-64.3Z";

const SPLAT =
  "M57.2,-2.4C54.0,11.1 43.2,16.9 34.7,24.5C26.1,32.0 15.6,38.3 6.0,42.9C-3.7,47.5 -10.7,55.0 -23.3,52.0C-35.8,48.9 -65.9,35.5 -69.1,24.5C-72.3,13.5 -49.2,-3.3 -42.4,-13.9C-35.7,-24.6 -37.7,-31.0 -28.7,-39.4C-19.7,-47.7 -2.3,-61.3 11.4,-64.2C25.2,-67.1 46.4,-66.9 54.0,-56.6C61.6,-46.3 60.5,-15.9 57.2,-2.4Z";

const POOL =
  "M45.2,-1.0C46.8,12.7 49.6,29.0 41.0,41.8C32.3,54.6 7.3,74.6 -6.6,75.9C-20.5,77.2 -34.6,61.6 -42.4,49.5C-50.2,37.5 -53.3,17.4 -53.4,3.5C-53.4,-10.4 -50.5,-22.5 -42.6,-33.9C-34.7,-45.3 -18.4,-63.7 -6.0,-64.8C6.4,-65.9 23.4,-51.1 31.9,-40.5C40.4,-29.8 43.7,-14.7 45.2,-1.0Z";

function MisregisterWord({ text }: { text: string }) {
  const baseStyle = {
    fontFamily: "Archivo",
    fontWeight: 900,
    fontSize: 112,
    lineHeight: 0.9,
    letterSpacing: "-0.03em",
    textTransform: "uppercase" as const,
  };

  return (
    <div style={{ display: "flex", position: "relative" }}>
      <span
        style={{
          ...baseStyle,
          position: "absolute",
          left: -7,
          top: 5,
          color: "#0078bf",
          opacity: 0.85,
        }}
      >
        {text}
      </span>
      <span
        style={{
          ...baseStyle,
          position: "absolute",
          left: 7,
          top: -5,
          color: "#ffd500",
          opacity: 0.9,
        }}
      >
        {text}
      </span>
      <span style={{ ...baseStyle, position: "relative", color: "#161412" }}>
        {text}
      </span>
    </div>
  );
}

export default async function OpenGraphImage() {
  const fontsDir = join(process.cwd(), "app", "_og");
  const [archivoBlack, archivoMedium] = await Promise.all([
    readFile(join(fontsDir, "archivo-900.ttf")),
    readFile(join(fontsDir, "archivo-500.ttf")),
  ]);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          overflow: "hidden",
          backgroundColor: "#ff4fa3",
          padding: "56px 72px",
          fontFamily: "Archivo",
          color: "#161412",
        }}
      >
        {/* Deux taches d'encre discrètes pour le relief riso */}
        <svg
          width="320"
          height="320"
          viewBox="-85 -85 170 170"
          style={{
            position: "absolute",
            top: -110,
            left: -95,
            opacity: 0.5,
          }}
        >
          <path d={SPLAT} fill="#ffd500" />
        </svg>
        <svg
          width="280"
          height="280"
          viewBox="-85 -85 170 170"
          style={{
            position: "absolute",
            bottom: -125,
            left: 470,
            opacity: 0.42,
          }}
        >
          <path d={POOL} fill="#0078bf" />
        </svg>

        {/* Contenu principal : nom à gauche, carte pastille à droite */}
        <div
          style={{
            display: "flex",
            width: "100%",
            height: "100%",
            alignItems: "center",
            justifyContent: "space-between",
            position: "relative",
          }}
        >
          {/* Colonne gauche */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              width: 650,
            }}
          >
            <MisregisterWord text="Thomas" />
            <div style={{ display: "flex", marginTop: 6 }}>
              <MisregisterWord text="Gendron" />
            </div>
            <div
              style={{
                display: "flex",
                marginTop: 34,
                fontFamily: "Archivo",
                fontWeight: 500,
                fontSize: 34,
                lineHeight: 1.25,
                color: "#161412",
              }}
            >
              Ingénieur full-stack · Paris / Bordeaux
            </div>
          </div>

          {/* Colonne droite : carte StylePress épurée */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              width: 416,
              backgroundColor: "#f3ecdd",
              border: "4px solid #161412",
              boxShadow: "12px 12px 0 #161412",
              transform: "rotate(3deg)",
              padding: "34px 24px 28px",
            }}
          >
            {/* Presse 4 passages d'encre */}
            <svg width="215" height="190" viewBox="-106 -98 212 196">
              <g transform="translate(-20, -10)">
                <path d={BLOB} fill="#ff4fa3" opacity="0.92" />
              </g>
              <g transform="translate(14, -14)">
                <path d={BLOB} fill="#00a874" opacity="0.82" />
              </g>
              <g transform="translate(20, 10)">
                <path d={BLOB} fill="#0078bf" opacity="0.88" />
              </g>
              <path d={BLOB} fill="#161412" opacity="0.92" />
            </svg>

            <div
              style={{
                display: "flex",
                marginTop: 22,
                fontFamily: "Archivo",
                fontWeight: 900,
                fontSize: 25,
                lineHeight: 1,
                letterSpacing: "-0.02em",
                textTransform: "uppercase",
                whiteSpace: "nowrap",
              }}
            >
              Choisissez le style
            </div>

            {/* Quatre boutons fidèles à chaque skin */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                width: "100%",
                gap: 6,
                marginTop: 24,
                paddingTop: 20,
                borderTop: "3px solid #161412",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  height: 38,
                  backgroundColor: "#ff4fa3",
                  border: "3px solid #161412",
                  boxShadow: "3px 3px 0 #161412",
                  padding: "0 11px",
                  fontFamily: "Archivo",
                  fontWeight: 900,
                  fontSize: 14,
                  textTransform: "uppercase",
                  color: "#161412",
                }}
              >
                Graphic
              </div>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  height: 38,
                  backgroundColor: "#171717",
                  borderRadius: 6,
                  padding: "0 13px",
                  fontFamily: "Archivo",
                  fontWeight: 500,
                  fontSize: 14,
                  color: "#ffffff",
                }}
              >
                Vercel
              </div>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  height: 38,
                  backgroundColor: "#c0c0c0",
                  borderTop: "2px solid #ffffff",
                  borderLeft: "2px solid #ffffff",
                  borderRight: "2px solid #404040",
                  borderBottom: "2px solid #404040",
                  padding: "0 11px",
                  fontFamily: "Archivo",
                  fontWeight: 900,
                  fontSize: 14,
                  color: "#000000",
                }}
              >
                Word 97
              </div>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  height: 38,
                  backgroundColor: "#faf9f6",
                  border: "2px solid #c9c3b6",
                  borderRadius: 5,
                  padding: "0 12px",
                  fontFamily: "Archivo",
                  fontWeight: 500,
                  fontSize: 14,
                  color: "#1c1b18",
                }}
              >
                .md
              </div>
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        {
          name: "Archivo",
          data: archivoBlack,
          style: "normal",
          weight: 900,
        },
        {
          name: "Archivo",
          data: archivoMedium,
          style: "normal",
          weight: 500,
        },
      ],
    },
  );
}
