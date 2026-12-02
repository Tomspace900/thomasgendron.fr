"use client";

import { useCallback, useEffect, useRef, useState, type TouchEvent } from "react";
import type { Project } from "@/content/projects";

/**
 * Logique partagée des fiches projet en `<dialog>` natif.
 * Gère `showModal()`, la fermeture (Esc, bouton, clic extérieur via
 * `closedby="any"` + repli Safari) et le geste glisser-vers-le-bas sur
 * l'en-tête mobile.
 */
export function useProjectDialog() {
  const [selected, setSelected] = useState<Project | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const swipeStartY = useRef<number | null>(null);

  const open = useCallback((project: Project) => {
    setSelected(project);
  }, []);

  const close = useCallback(() => {
    const dialog = dialogRef.current;
    if (dialog?.open) dialog.close();
    else setSelected(null);
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (selected && !dialog.open) {
      dialog.showModal();
    } else if (!selected && dialog.open) {
      dialog.close();
    }
  }, [selected]);

  // Repli clic extérieur pour les navigateurs sans `closedby="any"` (Safari)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || "closedBy" in HTMLDialogElement.prototype) return;

    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };

    let pressedOutside = false;
    const isFromChildDialog = (e: PointerEvent) => {
      const nearest = (e.target as Element | null)?.closest?.("dialog");
      return nearest !== null && nearest !== dialog;
    };
    const onPointerDown = (e: PointerEvent) => {
      pressedOutside = !isFromChildDialog(e) && isOutside(e);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (
        pressedOutside &&
        !isFromChildDialog(e) &&
        isOutside(e) &&
        dialog.open
      ) {
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener("pointerdown", onPointerDown);
    dialog.addEventListener("pointerup", onPointerUp);
    return () => {
      dialog.removeEventListener("pointerdown", onPointerDown);
      dialog.removeEventListener("pointerup", onPointerUp);
    };
  }, []);

  const handleClose = useCallback(() => {
    setSelected(null);
  }, []);

  /** Props tactiles à poser sur la barre d'en-tête mobile pour fermer au swipe bas. */
  const swipeCloseProps = {
    onTouchStart: (e: TouchEvent) => {
      swipeStartY.current = e.touches[0]?.clientY ?? null;
    },
    onTouchEnd: (e: TouchEvent) => {
      if (swipeStartY.current === null) return;
      const deltaY =
        (e.changedTouches[0]?.clientY ?? swipeStartY.current) -
        swipeStartY.current;
      swipeStartY.current = null;
      if (deltaY > 60) close();
    },
  };

  return { selected, open, close, dialogRef, handleClose, swipeCloseProps };
}
