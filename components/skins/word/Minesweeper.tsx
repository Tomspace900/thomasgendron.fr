"use client";

import { useEffect, useState } from "react";
import type { Locale } from "@/content/i18n";
import { cn } from "@/lib/cn";
import { W95Button } from "./Win95UI";

const SIZE = 8;
const MINES = 8;

type Cell = {
  mine: boolean;
  revealed: boolean;
  flagged: boolean;
  adjacent: number;
};

type GameStatus = "idle" | "playing" | "won" | "lost";

const NUMBER_COLORS: Record<number, string> = {
  1: "#0000ff",
  2: "#008000",
  3: "#ff0000",
  4: "#000080",
  5: "#800000",
  6: "#008080",
  7: "#000000",
  8: "#808080",
};

function createEmptyBoard(): Cell[] {
  return Array.from({ length: SIZE * SIZE }, () => ({
    mine: false,
    revealed: false,
    flagged: false,
    adjacent: 0,
  }));
}

function neighbors(idx: number): number[] {
  const r = Math.floor(idx / SIZE);
  const c = idx % SIZE;
  const out: number[] = [];
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE) {
        out.push(nr * SIZE + nc);
      }
    }
  }
  return out;
}

function placeMines(safeIdx: number): Cell[] {
  const board = createEmptyBoard();
  let placed = 0;
  while (placed < MINES) {
    const idx = Math.floor(Math.random() * board.length);
    if (idx === safeIdx || board[idx].mine) continue;
    board[idx].mine = true;
    placed++;
  }
  for (let i = 0; i < board.length; i++) {
    if (board[i].mine) continue;
    board[i].adjacent = neighbors(i).filter((n) => board[n].mine).length;
  }
  return board;
}

function revealCascade(board: Cell[], startIdx: number): Cell[] {
  const next = board.map((c) => ({ ...c }));
  const queue = [startIdx];
  while (queue.length > 0) {
    const cur = queue.shift()!;
    if (next[cur].revealed || next[cur].flagged) continue;
    next[cur].revealed = true;
    if (next[cur].adjacent === 0 && !next[cur].mine) {
      for (const n of neighbors(cur)) {
        if (!next[n].revealed && !next[n].mine) queue.push(n);
      }
    }
  }
  return next;
}

function padLed(value: number): string {
  const clamped = Math.max(-99, Math.min(999, value));
  if (clamped < 0) return `-${String(Math.abs(clamped)).padStart(2, "0")}`;
  return String(clamped).padStart(3, "0");
}

/** Mini Démineur Windows 95 jouable (8x8, 8 mines), grand et tactile sur mobile. */
export function Minesweeper({ locale }: { locale: Locale }) {
  const [board, setBoard] = useState<Cell[]>(createEmptyBoard);
  const [status, setStatus] = useState<GameStatus>("idle");
  const [seconds, setSeconds] = useState(0);
  const [flagMode, setFlagMode] = useState(false);
  const fr = locale === "fr";

  useEffect(() => {
    if (status !== "playing") return;
    const id = window.setInterval(() => {
      setSeconds((s) => Math.min(999, s + 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [status]);

  function reset() {
    setBoard(createEmptyBoard());
    setStatus("idle");
    setSeconds(0);
  }

  function toggleFlag(idx: number) {
    if (status === "won" || status === "lost") return;
    setBoard((prev) => {
      if (prev[idx].revealed) return prev;
      const next = prev.map((c) => ({ ...c }));
      next[idx].flagged = !next[idx].flagged;
      return next;
    });
  }

  function clickCell(idx: number) {
    if (status === "won" || status === "lost") return;
    if (flagMode) {
      toggleFlag(idx);
      return;
    }

    if (board[idx].flagged || board[idx].revealed) return;

    const base =
      status === "idle"
        ? placeMines(idx).map((cell, i) => ({
            ...cell,
            flagged: board[i].flagged,
          }))
        : board;

    if (base[idx].mine) {
      const revealed = base.map((c) => (c.mine ? { ...c, revealed: true } : c));
      setBoard(revealed);
      setStatus("lost");
      return;
    }

    const next = revealCascade(base, idx);
    const unrevealedSafe = next.filter((c) => !c.mine && !c.revealed).length;
    setBoard(next);
    setStatus(unrevealedSafe === 0 ? "won" : "playing");
  }

  const flagsCount = board.filter((c) => c.flagged).length;
  const face = status === "lost" ? "😵" : status === "won" ? "😎" : "🙂";

  return (
    <div className="mx-auto flex w-full max-w-[330px] flex-col p-2.5 font-[Arial,Helvetica,sans-serif] select-none sm:w-auto sm:p-2">
      {/* Compteurs LED + smiley */}
      <div className="w95-sunken mb-2.5 flex items-center justify-between bg-[#c0c0c0] px-2.5 py-1.5">
        <span className="bg-black px-2 py-1 font-mono text-[17px] leading-none font-bold text-[#ff2020]">
          {padLed(MINES - flagsCount)}
        </span>
        <W95Button
          size="icon"
          onClick={reset}
          aria-label={fr ? "Nouvelle partie" : "New game"}
          className="size-9 text-[18px]"
        >
          {face}
        </W95Button>
        <span className="bg-black px-2 py-1 font-mono text-[17px] leading-none font-bold text-[#ff2020]">
          {padLed(seconds)}
        </span>
      </div>

      {/* Grille 8x8 strictement carrée (grid-rows-8 verrouille chaque ligne) */}
      <div className="w95-sunken grid aspect-square w-full grid-cols-8 grid-rows-8 bg-[#808080] sm:size-[256px]">
        {board.map((cell, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => clickCell(idx)}
            onContextMenu={(e) => {
              e.preventDefault();
              toggleFlag(idx);
            }}
            aria-label={fr ? `Case ${idx + 1}` : `Cell ${idx + 1}`}
            className={cn(
              "grid min-h-0 min-w-0 place-items-center overflow-hidden p-0 text-[14px] leading-none font-black sm:text-[13px]",
              cell.revealed
                ? "border border-[#808080] bg-[#c0c0c0]"
                : "border-2 border-[#ffffff_#404040_#404040_#ffffff] bg-[#c0c0c0] active:border-[#808080]",
              cell.revealed && cell.mine && status === "lost" && "bg-[#ff4040]",
            )}
            style={{
              color:
                cell.revealed && cell.adjacent > 0
                  ? NUMBER_COLORS[cell.adjacent]
                  : "#000000",
            }}
          >
            {cell.revealed
              ? cell.mine
                ? "✹"
                : cell.adjacent > 0
                  ? cell.adjacent
                  : ""
              : cell.flagged
                ? "⚑"
                : ""}
          </button>
        ))}
      </div>

      {/* Mode drapeau + statut */}
      <div className="mt-2.5 flex items-center justify-between gap-2 text-[12px]">
        <W95Button active={flagMode} onClick={() => setFlagMode((f) => !f)}>
          ⚑ {fr ? "Drapeau" : "Flag"}
        </W95Button>
        <span className="text-[#404040]">
          {status === "won"
            ? fr
              ? "Gagné !"
              : "You win!"
            : status === "lost"
              ? fr
                ? "Perdu."
                : "Boom."
              : fr
                ? "Clic droit : drapeau"
                : "Right-click: flag"}
        </span>
      </div>
    </div>
  );
}
