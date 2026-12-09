import { InkCursor } from "./fx/InkCursor";

/** Overlays globaux du skin riso : grain, curseur encreur. */
export function Chrome() {
  return (
    <>
      <div className="grain-overlay" aria-hidden />
      <InkCursor />
    </>
  );
}
