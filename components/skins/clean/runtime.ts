"use client";

import { useSyncExternalStore } from "react";

export type CleanLogEntry = {
  id: number;
  time: string;
  tag: string;
  message: string;
  tone: "info" | "ok" | "accent";
};

const MAX_LOGS = 40;
let seq = 0;
let booted = false;
let logs: CleanLogEntry[] = [];
const listeners = new Set<() => void>();

function formatNow(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

function emit() {
  for (const fn of listeners) fn();
}

/** Ajoute une ligne dans les Edge Runtime Logs du skin clean. */
export function pushCleanLog(
  tag: string,
  message: string,
  tone: CleanLogEntry["tone"] = "info",
) {
  if (typeof window === "undefined") return;
  seq += 1;
  logs = [{ id: seq, time: formatNow(), tag, message, tone }, ...logs].slice(
    0,
    MAX_LOGS,
  );
  emit();
}

/** Enregistre le log d'arrivée initial une seule fois par session d'onglet. */
export function markCleanBooted(domMs: number) {
  if (booted) return;
  booted = true;
  pushCleanLog("EDGE", `GET / 200 · ${domMs}ms [cdg1]`, "ok");
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  return () => {
    listeners.delete(onChange);
  };
}

const EMPTY_LOGS: CleanLogEntry[] = [];

export function useCleanLogs(): CleanLogEntry[] {
  return useSyncExternalStore(
    subscribe,
    () => logs,
    () => EMPTY_LOGS,
  );
}

/** Met à jour --mx / --my sur chaque `.c-spot-card` enfant sans re-render React (souris uniquement). */
export function updateSpotlightGroup(
  container: HTMLElement | null,
  e: { pointerType: string; clientX: number; clientY: number },
) {
  if (!container || e.pointerType !== "mouse") return;
  const cards = container.querySelectorAll<HTMLElement>(".c-spot-card");
  for (const card of cards) {
    const r = card.getBoundingClientRect();
    card.style.setProperty("--mx", `${e.clientX - r.left}px`);
    card.style.setProperty("--my", `${e.clientY - r.top}px`);
  }
}
