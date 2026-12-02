import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt =
  "Thomas Gendron - Ingénieur full-stack. Un portfolio, quatre styles : Word 97, Graphic, Vercel et .md.";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

const SPLAT =
  "M57.2,-2.4C54.0,11.1 43.2,16.9 34.7,24.5C26.1,32.0 15.6,38.3 6.0,42.9C-3.7,47.5 -10.7,55.0 -23.3,52.0C-35.8,48.9 -65.9,35.5 -69.1,24.5C-72.3,13.5 -49.2,-3.3 -42.4,-13.9C-35.7,-24.6 -37.7,-31.0 -28.7,-39.4C-19.7,-47.7 -2.3,-61.3 11.4,-64.2C25.2,-67.1 46.4,-66.9 54.0,-56.6C61.6,-46.3 60.5,-15.9 57.2,-2.4Z";

const POOL =
  "M45.2,-1.0C46.8,12.7 49.6,29.0 41.0,41.8C32.3,54.6 7.3,74.6 -6.6,75.9C-20.5,77.2 -34.6,61.6 -42.4,49.5C-50.2,37.5 -53.3,17.4 -53.4,3.5C-53.4,-10.4 -50.5,-22.5 -42.6,-33.9C-34.7,-45.3 -18.4,-63.7 -6.0,-64.8C6.4,-65.9 23.4,-51.1 31.9,-40.5C40.4,-29.8 43.7,-14.7 45.2,-1.0Z";

function MisregisterWord({ text }: { text: string }) {
  const baseStyle = {
    fontFamily: "Archivo",
    fontWeight: 900,
    fontSize: 108,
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
  const archivoBlack = await readFile(
    join(process.cwd(), "app", "_og", "archivo-900.ttf"),
  );

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          position: "relative",
          overflow: "hidden",
          backgroundColor: "#ff4fa3",
          fontFamily: "Archivo",
          color: "#161412",
        }}
      >
        {/* Deux taches d'encre discrètes pour le relief riso */}
        <svg
          width="340"
          height="340"
          viewBox="-85 -85 170 170"
          style={{
            position: "absolute",
            top: -120,
            left: -100,
            opacity: 0.52,
          }}
        >
          <path d={SPLAT} fill="#ffd500" />
        </svg>
        <svg
          width="290"
          height="290"
          viewBox="-85 -85 170 170"
          style={{
            position: "absolute",
            bottom: -130,
            left: 430,
            opacity: 0.42,
          }}
        >
          <path d={POOL} fill="#0078bf" />
        </svg>

        {/* Éventail abstrait des 3 autres styles à droite (légèrement resserré) */}
        <div
          style={{
            display: "flex",
            position: "absolute",
            right: 54,
            top: 72,
            width: 472,
            height: 486,
          }}
        >
          {/* 1. Word 97 : fenêtre A4 verticale */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              position: "absolute",
              left: 0,
              top: 20,
              width: 208,
              height: 282,
              backgroundColor: "#c0c0c0",
              borderTop: "2px solid #ffffff",
              borderLeft: "2px solid #ffffff",
              borderRight: "2px solid #404040",
              borderBottom: "2px solid #404040",
              transform: "rotate(-8deg)",
              boxShadow: "0 20px 40px rgba(0,0,0,0.28)",
            }}
          >
            <div
              style={{
                display: "flex",
                height: 26,
                width: "100%",
                backgroundImage:
                  "linear-gradient(90deg, #000080 0%, #1084d0 100%)",
              }}
            />
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                flex: 1,
                margin: 6,
                backgroundColor: "#ffffff",
                border: "1px solid #808080",
                padding: "22px 18px",
              }}
            >
              {/* W WordArt en SVG dégradé */}
              <svg width="62" height="54" viewBox="0 0 64 56">
                <defs>
                  <linearGradient id="wa" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ff3300" />
                    <stop offset="48%" stopColor="#ffcc00" />
                    <stop offset="100%" stopColor="#009933" />
                  </linearGradient>
                </defs>
                <path
                  d="M4 8 L16 8 L22 36 L29 12 L37 12 L44 36 L50 8 L62 8 L50 50 L39 50 L33 27 L27 50 L16 50 Z"
                  fill="#9a9a9a"
                  transform="translate(3, 3) skewY(-4)"
                />
                <path
                  d="M4 8 L16 8 L22 36 L29 12 L37 12 L44 36 L50 8 L62 8 L50 50 L39 50 L33 27 L27 50 L16 50 Z"
                  fill="url(#wa)"
                  transform="skewY(-4)"
                />
              </svg>

              {/* Lignes abstraites + soulignement rouge ondulé */}
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 10,
                }}
              >
                <div
                  style={{
                    width: "100%",
                    height: 5,
                    backgroundColor: "#d4d4d4",
                  }}
                />
                <div
                  style={{
                    width: "78%",
                    height: 5,
                    backgroundColor: "#d4d4d4",
                  }}
                />
                <svg width="136" height="8" viewBox="0 0 136 8">
                  <path
                    d="M0 5 Q 4 1, 8 5 T 16 5 T 24 5 T 32 5 T 40 5 T 48 5 T 56 5 T 64 5 T 72 5 T 80 5 T 88 5 T 96 5 T 104 5 T 112 5 T 120 5 T 128 5 T 136 5"
                    fill="none"
                    stroke="#ff0000"
                    strokeWidth="2.2"
                  />
                </svg>
                <div
                  style={{
                    width: "65%",
                    height: 5,
                    backgroundColor: "#d4d4d4",
                  }}
                />
              </div>
            </div>
          </div>

          {/* 2. Vercel : carte bancaire sombre */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              position: "absolute",
              left: 118,
              top: 110,
              width: 282,
              height: 186,
              backgroundColor: "#0a0a0a",
              borderRadius: 18,
              border: "1px solid rgba(255,255,255,0.22)",
              transform: "rotate(-1deg)",
              padding: 24,
              boxShadow: "0 24px 48px rgba(0,0,0,0.42)",
              overflow: "hidden",
            }}
          >
            {/* Halo bleu radial Satori-compatible */}
            <svg
              width="210"
              height="210"
              viewBox="0 0 210 210"
              style={{ position: "absolute", top: -55, right: -55 }}
            >
              <defs>
                <radialGradient id="vglow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#0070f3" stopOpacity="0.55" />
                  <stop offset="100%" stopColor="#0070f3" stopOpacity="0" />
                </radialGradient>
              </defs>
              <circle cx="105" cy="105" r="105" fill="url(#vglow)" />
            </svg>

            {/* Triangle Vercel */}
            <svg
              width="42"
              height="36"
              viewBox="0 0 42 36"
              style={{ position: "relative" }}
            >
              <polygon points="21,0 42,36 0,36" fill="#ffffff" />
            </svg>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                position: "relative",
              }}
            >
              <div
                style={{
                  width: 12,
                  height: 12,
                  borderRadius: 999,
                  backgroundColor: "#0070f3",
                }}
              />
              <div
                style={{
                  width: 118,
                  height: 9,
                  borderRadius: 4,
                  backgroundColor: "rgba(255,255,255,0.28)",
                }}
              />
            </div>
          </div>

          {/* 3. .md : feuille papier à onglet + # vert */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              position: "absolute",
              right: 0,
              top: 218,
              width: 240,
              height: 214,
              transform: "rotate(7deg)",
            }}
          >
            <div
              style={{
                display: "flex",
                width: 98,
                height: 20,
                backgroundColor: "#f3f0e8",
                borderTop: "1px solid #cfc9bc",
                borderLeft: "1px solid #cfc9bc",
                borderRight: "1px solid #cfc9bc",
                borderTopLeftRadius: 6,
                borderTopRightRadius: 6,
              }}
            />
            <div
              style={{
                display: "flex",
                flex: 1,
                backgroundColor: "#faf9f6",
                border: "1px solid #cfc9bc",
                borderTopRightRadius: 10,
                borderBottomRightRadius: 10,
                borderBottomLeftRadius: 10,
                boxShadow: "0 18px 34px rgba(0,0,0,0.24)",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  display: "flex",
                  width: 28,
                  height: "100%",
                  backgroundColor: "#f3f0e8",
                  borderRight: "1px solid #e6e2d8",
                }}
              />
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  flex: 1,
                  padding: 18,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    fontFamily: "Archivo",
                    fontWeight: 900,
                    fontSize: 54,
                    lineHeight: 1,
                    color: "#00875a",
                  }}
                >
                  #
                </div>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 9,
                  }}
                >
                  <div
                    style={{
                      width: "100%",
                      height: 5,
                      backgroundColor: "#1c1b18",
                      borderRadius: 2,
                    }}
                  />
                  <div
                    style={{
                      width: "72%",
                      height: 5,
                      backgroundColor: "#00875a",
                      borderRadius: 2,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* THOMAS GENDRON aligné à gauche, au premier plan */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            position: "relative",
            paddingLeft: 66,
          }}
        >
          <MisregisterWord text="Thomas" />
          <div style={{ display: "flex", marginTop: 6 }}>
            <MisregisterWord text="Gendron" />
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
      ],
    },
  );
}
