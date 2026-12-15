// Synthesized WebAudio cues: no audio assets, created on first input
// so the browser's autoplay rules are satisfied.
let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensure() {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, start, dur, type = "sine", gain = 0.12) {
  if (muted || !ensure()) return;
  const t = ctx.currentTime + start;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

export const sfx = {
  found(streak) {
    const base = 660 + Math.min(streak, 6) * 60;
    tone(base, 0, 0.16, "sine", 0.14);
    tone(base * 1.5, 0.07, 0.22, "sine", 0.12);
  },
  miss() { tone(160, 0, 0.2, "triangle", 0.1); },
  hint() { tone(880, 0, 0.14, "sine", 0.08); tone(1174, 0.1, 0.2, "sine", 0.08); },
  complete() { [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.11, 0.3, "sine", 0.12)); },
  timeup() { [392, 330, 262].forEach((f, i) => tone(f, i * 0.14, 0.3, "triangle", 0.1)); },
  click() { tone(440, 0, 0.06, "sine", 0.05); },
};
