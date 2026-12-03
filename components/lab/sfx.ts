"use client";

/**
 * Bruitages synthétisés (aucun fichier audio) : un « clac » de store, un
 * grattement. Joués uniquement en réponse à un geste, à faible volume.
 */
let ctx: AudioContext | null = null;

function audio(): AudioContext | null {
  if (typeof window === "undefined") return null;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function noiseBurst(duration: number, gain: number, freq: number, q = 1) {
  const ac = audio();
  if (!ac) return;
  const length = Math.max(1, Math.floor(ac.sampleRate * duration));
  const buffer = ac.createBuffer(1, length, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 2;
  }
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = freq;
  filter.Q.value = q;
  const g = ac.createGain();
  g.gain.value = gain;
  src.connect(filter).connect(g).connect(ac.destination);
  src.start();
}

/** Le déclic d'un interrupteur / d'un store qui se verrouille. */
export function playClick() {
  noiseBurst(0.035, 0.5, 2400, 2);
  setTimeout(() => noiseBurst(0.05, 0.35, 900, 1.5), 45);
}

/** Un grain de grattage (appelé au fil du geste, throttlé par l'appelant). */
export function playScratch() {
  noiseBurst(0.06, 0.12, 3200 + Math.random() * 1600, 0.8);
}

/** Petite vibration Android (iOS l'ignore). */
export function buzz(ms = 12) {
  try {
    navigator.vibrate?.(ms);
  } catch {
    /* non supporté */
  }
}
