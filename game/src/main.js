// Lullock's bootstrap: the canvas, the frame loop, and the bridge between
// the puzzle, the input and the hum. In shot mode (?shot=start|mid|dim|
// breath) it stages one fixed scene and draws it once, so a screenshot
// is the same frame every time; in play mode it runs the live session.
import { VIEW } from './config.js';
import { chime, createHum, startHum, updateHum } from './audio.js';
import { createInput, readSteer } from './input.js';
import { begin, createPuzzle, restart, stepPuzzle, EVENT_BREATH, EVENT_SETTLED } from './puzzle.js';
import { render } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const context = canvas.getContext('2d');
const status = document.getElementById('status');

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') ?? '1') || 1;
const puzzle = createPuzzle(seed);
const hum = createHum();

function announce() {
  if (!status) return;
  if (puzzle.screen === 'title') status.textContent = 'Lullock. A slow puzzle for switching off. Press any key to begin.';
  else if (puzzle.screen === 'play') status.textContent = `Lullock. ${puzzle.settled} of 7 petals settled. Turn the ring to meet the wisp.`;
  else if (puzzle.screen === 'breath') status.textContent = 'Lullock. The puzzle is done. Breathe in, breathe out.';
  else status.textContent = 'Lullock. Good night, rest well.';
}

// In shot mode the scene is staged once and drawn once: no loop, no
// clock, so the same seed always renders the same pixels.
if (shotName) {
  stageShot(shotName, puzzle);
  announce();
  render(context, puzzle);
} else {
  const input = createInput(canvas, {
    puzzle: () => puzzle,
    begin: () => {
      begin(puzzle);
      announce();
    },
    restart: () => {
      restart(puzzle);
      announce();
    },
    toggleSound: () => {
      hum.on = !hum.on;
    },
    wakeAudio: () => startHum(hum),
    drag: (delta) => {
      puzzle.ringAngle += delta;
      puzzle.ringSpeed = 0;
    },
  });

  // Fit the fixed 1280x720 stage into the window without stretching it.
  function fitCanvas() {
    const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
    canvas.style.width = `${VIEW.width * scale}px`;
    canvas.style.height = `${VIEW.height * scale}px`;
  }
  window.addEventListener('resize', fitCanvas);
  fitCanvas();

  let last = performance.now();
  let lastScreen = puzzle.screen;
  function frame(now) {
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    const events = stepPuzzle(puzzle, dt, readSteer(input, puzzle));
    if (events & EVENT_SETTLED) chime(hum);
    if (events & EVENT_BREATH) announce();
    if (puzzle.screen !== lastScreen) {
      lastScreen = puzzle.screen;
      announce();
    }
    updateHum(hum, puzzle);
    render(context, puzzle);
    requestAnimationFrame(frame);
  }
  announce();
  requestAnimationFrame(frame);
}
