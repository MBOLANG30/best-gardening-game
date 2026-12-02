// audio.js — tiny WebAudio synth: no audio files, every sound is an oscillator blip.
let audioCtx = null;
let muted = false;

export function ensureAudio() {
  if (muted) return null;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') void audioCtx.resume();
    return audioCtx;
  } catch {
    return null;
  }
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

function blip(freq, duration, type, volume, when = 0) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const t0 = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  gain.gain.setValueAtTime(volume, t0);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + duration);
}

// One named sound per player action; each is two or three short blips.
export function playSound(name) {
  if (muted) return;
  switch (name) {
    case 'plant':
      blip(520, 0.12, 'triangle', 0.18);
      blip(660, 0.14, 'triangle', 0.15, 0.07);
      break;
    case 'water':
      blip(880, 0.08, 'sine', 0.12);
      blip(720, 0.08, 'sine', 0.12, 0.08);
      blip(580, 0.12, 'sine', 0.12, 0.16);
      break;
    case 'harvest':
      blip(523, 0.1, 'triangle', 0.18);
      blip(659, 0.1, 'triangle', 0.18, 0.08);
      blip(784, 0.18, 'triangle', 0.2, 0.16);
      break;
    case 'coin':
      blip(988, 0.09, 'square', 0.08);
      blip(1319, 0.16, 'square', 0.08, 0.07);
      break;
    case 'click':
      blip(440, 0.06, 'sine', 0.1);
      break;
    default:
      break;
  }
}
