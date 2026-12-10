"use client";

import { useEffect, useRef, useState } from "react";
import type { Locale } from "@/content/i18n";
import { cn } from "@/lib/cn";
import { W95Button } from "./Win95UI";

const WIN95_PALETTE = [
  "#000000",
  "#808080",
  "#800000",
  "#808000",
  "#008000",
  "#008080",
  "#000080",
  "#800080",
  "#ffffff",
  "#c0c0c0",
  "#ff0000",
  "#ffff00",
  "#00ff00",
  "#00ffff",
  "#0000ff",
  "#ff00ff",
] as const;

const WIDTH = 380;
const HEIGHT = 260;

/** Mini Paint Windows 95 : crayon, gomme, 3 tailles et palette 16 couleurs. */
export function Paint95({ locale }: { locale: Locale }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);
  const lastRef = useRef<{ x: number; y: number } | null>(null);
  const [tool, setTool] = useState<"pencil" | "eraser">("pencil");
  const [color, setColor] = useState<string>("#000000");
  const [brushSize, setBrushSize] = useState<number>(4);
  const fr = locale === "fr";

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
  }, []);

  function coords(e: React.PointerEvent<HTMLCanvasElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * WIDTH,
      y: ((e.clientY - rect.top) / rect.height) * HEIGHT,
    };
  }

  function stroke(from: { x: number; y: number }, to: { x: number; y: number }) {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    ctx.strokeStyle = tool === "eraser" ? "#ffffff" : color;
    ctx.lineWidth = tool === "eraser" ? brushSize * 3 : brushSize;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();
  }

  function onPointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    e.stopPropagation();
    const p = coords(e);
    drawingRef.current = true;
    lastRef.current = p;
    stroke(p, { x: p.x + 0.1, y: p.y + 0.1 });
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* capture indisponible */
    }
  }

  function onPointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!drawingRef.current || !lastRef.current) return;
    const p = coords(e);
    stroke(lastRef.current, p);
    lastRef.current = p;
  }

  function onPointerUp() {
    drawingRef.current = false;
    lastRef.current = null;
  }

  function clearCanvas() {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
  }

  return (
    <div className="flex h-full flex-col bg-[#c0c0c0] p-2 font-[Arial,Helvetica,sans-serif] text-[12px] select-none">
      {/* Barre d'outils Paint homogène */}
      <div className="mb-2 flex flex-wrap items-center gap-1.5">
        <W95Button
          active={tool === "pencil"}
          onClick={() => setTool("pencil")}
          title={fr ? "Crayon" : "Pencil"}
        >
          ✏️ {fr ? "Crayon" : "Pencil"}
        </W95Button>
        <W95Button
          active={tool === "eraser"}
          onClick={() => setTool("eraser")}
          title={fr ? "Gomme" : "Eraser"}
          className="inline-flex items-center gap-1.5"
        >
          <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
            <path
              d="M2.5 10.5 L8.5 4.5 L13.5 9.5 L8.5 14 L4.5 14 Z"
              fill="#f472b6"
              stroke="#000000"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            <path
              d="M6.2 6.8 L11.2 11.8 L8.5 14 L4.5 14 L2.5 10.5 Z"
              fill="#60a5fa"
              stroke="#000000"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
          </svg>
          <span>{fr ? "Gomme" : "Eraser"}</span>
        </W95Button>

        <div className="w95-sunken flex items-center gap-1 bg-[#dfdfdf] px-1.5 py-1">
          {[2, 4, 8].map((sz) => (
            <button
              key={sz}
              type="button"
              onClick={() => setBrushSize(sz)}
              aria-label={`${fr ? "Taille" : "Size"} ${sz}`}
              className={cn(
                "flex size-6 items-center justify-center",
                brushSize === sz && "bg-[#000080]",
              )}
            >
              <span
                style={{ width: sz + 4, height: sz + 4 }}
                className={cn(
                  "rounded-full",
                  brushSize === sz ? "bg-white" : "bg-black",
                )}
              />
            </button>
          ))}
        </div>

        <W95Button onClick={clearCanvas} className="ml-auto">
          {fr ? "Effacer" : "Clear"}
        </W95Button>
      </div>

      {/* Toile blanche généreuse */}
      <div className="w95-sunken overflow-hidden bg-white">
        <canvas
          ref={canvasRef}
          width={WIDTH}
          height={HEIGHT}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          className="block h-[210px] w-full cursor-crosshair touch-none sm:h-[260px] sm:w-[380px]"
        />
      </div>

      {/* Palette culte 16 couleurs Win95 */}
      <div className="mt-2 flex items-center gap-2.5 border-t border-[#808080] pt-2">
        <div
          role="img"
          aria-label={fr ? "Couleur active" : "Active color"}
          style={{ background: tool === "eraser" ? "#ffffff" : color }}
          className="w95-sunken size-9 shrink-0 sm:size-8"
        />
        <div className="grid grid-cols-8 gap-1">
          {WIN95_PALETTE.map((hex) => (
            <button
              key={hex}
              type="button"
              aria-label={hex}
              onClick={() => {
                setColor(hex);
                setTool("pencil");
              }}
              style={{ background: hex }}
              className={cn(
                "size-6 border border-[#808080] p-0 sm:size-5",
                color === hex && tool === "pencil" && "outline-2 outline-black",
              )}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
