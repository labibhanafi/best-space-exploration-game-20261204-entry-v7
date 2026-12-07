// sound.js — three tiny WebAudio voices (scan ping, discovery chime, coin
// tick) made from raw oscillators. No audio files, no network. The context
// is created lazily on the first user gesture; in headless capture it simply
// never sounds, and every call is guarded so audio can never break the game.

let ctx = null;

function ac() {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    return ctx;
  } catch {
    return null;
  }
}

function tone(freq, dur, type = 'sine', gain = 0.05, when = 0) {
  const a = ac();
  if (!a) return;
  try {
    const t = a.currentTime + when;
    const osc = a.createOscillator();
    const g = a.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(a.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  } catch {
    // audio is decoration only
  }
}

export const sfx = {
  unlock() { ac(); },
  scan() { tone(880, 0.12, 'sine', 0.04); tone(1320, 0.1, 'sine', 0.03, 0.07); },
  survey() { tone(660, 0.14, 'triangle', 0.05); tone(990, 0.16, 'triangle', 0.04, 0.09); },
  coin() { tone(1560, 0.07, 'square', 0.025); tone(2090, 0.09, 'square', 0.02, 0.05); },
  bad() { tone(196, 0.22, 'sawtooth', 0.04); },
  dock() { tone(520, 0.12, 'triangle', 0.04); tone(780, 0.14, 'triangle', 0.04, 0.08); },
  win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.24, 'triangle', 0.05, i * 0.11)); },
};
