"use client";

import { useSyncExternalStore } from "react";

export type MarkdownMode = "raw" | "rendered";

let mode: MarkdownMode = "raw";
const listeners = new Set<() => void>();

export function setMarkdownMode(next: MarkdownMode) {
  if (mode === next) return;
  mode = next;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useMarkdownMode(): MarkdownMode {
  return useSyncExternalStore(
    subscribe,
    () => mode,
    () => "raw",
  );
}
