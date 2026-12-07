// Tiny WebAudio synth: every sound is generated, no audio files.

let ctx = null;
let muted = false;

function ac() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', vol = 0.16, when = 0, slide = 0) {
  const a = ac();
  if (!a || muted) return;
  const t0 = a.currentTime + when;
  const osc = a.createOscillator();
  const gain = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t0 + dur);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(a.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function setMuted(m) {
  muted = m;
}

export function sfx(name) {
  if (muted) return;
  switch (name) {
    case 'click': tone(660, 0.07, 'triangle', 0.10); break;
    case 'step': tone(220, 0.06, 'sine', 0.05); break;
    case 'talk': tone(440, 0.08, 'triangle', 0.09); tone(554, 0.08, 'triangle', 0.07, 0.07); break;
    case 'pickup': tone(784, 0.12, 'sine', 0.14); tone(1175, 0.16, 'sine', 0.12, 0.08); break;
    case 'cut': tone(1200, 0.1, 'sawtooth', 0.05, 0, -800); break;
    case 'pour': tone(300, 0.3, 'sine', 0.08, 0, 160); break;
    case 'fit': tone(520, 0.1, 'triangle', 0.1); break;
    case 'reveal': tone(392, 0.2, 'sine', 0.12); tone(587, 0.24, 'sine', 0.12, 0.12); break;
    case 'bell': tone(1568, 0.5, 'sine', 0.10); tone(2093, 0.4, 'sine', 0.06, 0.02); break;
    case 'win':
      [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.34, 'triangle', 0.13, i * 0.11));
      tone(1568, 0.6, 'sine', 0.08, 0.6);
      break;
    default: tone(520, 0.08, 'sine', 0.08);
  }
}
