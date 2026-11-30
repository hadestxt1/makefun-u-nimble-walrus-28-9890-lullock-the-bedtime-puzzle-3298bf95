// Lullock's sound, made, not loaded: two low sine voices through a soft
// filter, quiet enough to ignore, that fade with the scene. Nothing here
// plays until the player first touches the game — browsers ask for a
// gesture first — and M turns it off again at any time.
import { quietLevel } from './puzzle.js';

const HUM_BASE = 0.045;
const HUM_MIN = 0.006;

/** The hum, created on first use and kept for the session. */
export function createHum() {
  return { context: null, gain: null, on: true, started: false };
}

/** Start the hum after a player gesture. Safe to call more than once. */
export function startHum(hum) {
  if (hum.started) {
    if (hum.context && hum.context.state === 'suspended') hum.context.resume();
    return;
  }
  try {
    const AudioContext = window.AudioContext ?? window.webkitAudioContext;
    if (!AudioContext) return;
    const context = new AudioContext();
    const gain = context.createGain();
    gain.gain.value = 0;
    const filter = context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    filter.connect(gain);
    gain.connect(context.destination);
    for (const frequency of [110, 164.81]) {
      const voice = context.createOscillator();
      voice.type = 'sine';
      voice.frequency.value = frequency;
      voice.detune.value = frequency === 110 ? -4 : 3;
      voice.connect(filter);
      voice.start();
    }
    // A breath-slow swell, so the hum itself feels like it is breathing.
    const swell = context.createOscillator();
    swell.type = 'sine';
    swell.frequency.value = 0.1;
    const swellGain = context.createGain();
    swellGain.gain.value = 0.012;
    swell.connect(swellGain);
    swellGain.connect(gain.gain);
    swell.start();
    hum.context = context;
    hum.gain = gain;
    hum.started = true;
  } catch {
    // No audio device, or the browser refused: the game plays silently.
    hum.started = false;
  }
}

/** Ease the hum toward the scene's quiet level. Called every frame. */
export function updateHum(hum, puzzle) {
  if (!hum.started || !hum.context || !hum.gain) return;
  const target = hum.on
    ? HUM_MIN + (HUM_BASE - HUM_MIN) * quietLevel(puzzle)
    : 0;
  hum.gain.gain.setTargetAtTime(target, hum.context.currentTime, 0.8);
}

/** A single soft chime when a petal settles: one sine, fading away. */
export function chime(hum) {
  if (!hum.started || !hum.context || !hum.on) return;
  try {
    const context = hum.context;
    const voice = context.createOscillator();
    voice.type = 'sine';
    voice.frequency.value = 523.25;
    const gain = context.createGain();
    const now = context.currentTime;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.05, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);
    voice.connect(gain);
    gain.connect(context.destination);
    voice.start(now);
    voice.stop(now + 2.6);
  } catch {
    // A chime that cannot play is simply skipped.
  }
}
