/**
 * Tiny WebAudio kit. No audio files, no external requests.
 * Silent until the host presses M, which also satisfies the
 * browser's "must be a user gesture" rule.
 */

let ctx: AudioContext | null = null;
let enabled = false;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

export function setAudioEnabled(value: boolean) {
  enabled = value;
  if (value) getCtx();
}

export function isAudioEnabled() {
  return enabled;
}

/** Short mechanical tick while the name spinner is running. */
export function tick(progress = 0) {
  if (!enabled) return;
  const c = getCtx();
  if (!c) return;

  const t = c.currentTime;
  const osc = c.createOscillator();
  const gain = c.createGain();

  osc.type = "square";
  osc.frequency.setValueAtTime(1500 - progress * 500, t);
  osc.frequency.exponentialRampToValueAtTime(620, t + 0.028);

  const level = 0.02 + progress * 0.03;
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(level, t + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.055);

  osc.connect(gain).connect(c.destination);
  osc.start(t);
  osc.stop(t + 0.06);
}

/** Warm four-note chime when the name lands / the santa is revealed. */
export function land() {
  if (!enabled) return;
  const c = getCtx();
  if (!c) return;

  const t0 = c.currentTime;
  const notes = [523.25, 659.25, 783.99, 1046.5];

  notes.forEach((freq, i) => {
    const t = t0 + i * 0.075;
    const osc = c.createOscillator();
    const gain = c.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, t);

    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.085, t + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.85);

    osc.connect(gain).connect(c.destination);
    osc.start(t);
    osc.stop(t + 0.9);
  });
}
