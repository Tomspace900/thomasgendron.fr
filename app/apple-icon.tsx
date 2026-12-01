import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const size = {
  width: 180,
  height: 180,
};
export const contentType = "image/png";

export default async function AppleIcon() {
  const archivoBlack = await readFile(
    join(process.cwd(), "app", "_og", "archivo-900.ttf"),
  );

  const letterStyle = {
    fontFamily: "Archivo",
    fontWeight: 900,
    fontSize: 136,
    lineHeight: 1,
  };

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#ff4fa3",
          position: "relative",
        }}
      >
        <div style={{ display: "flex", position: "relative" }}>
          <span
            style={{
              ...letterStyle,
              position: "absolute",
              left: -8,
              top: 6,
              color: "#0078bf",
              opacity: 0.85,
            }}
          >
            T
          </span>
          <span
            style={{
              ...letterStyle,
              position: "absolute",
              left: 8,
              top: -6,
              color: "#ffd500",
              opacity: 0.9,
            }}
          >
            T
          </span>
          <span
            style={{ ...letterStyle, position: "relative", color: "#161412" }}
          >
            T
          </span>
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
