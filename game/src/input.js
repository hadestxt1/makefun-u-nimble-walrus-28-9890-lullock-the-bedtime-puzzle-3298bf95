// Lullock's input: arrow keys, a slow drag, or a click on a petal —
// every way of turning the ring is gentle by construction. A drag moves
// the ring at half the pointer's turn, and a clicked petal is approached
// at the ring's own capped speed, never jumped to.
import { CENTRE, MEET_ANGLE, PETALS, RING_RADIUS } from './config.js';
import { angleDifference, petalAngle } from './puzzle.js';

function pointerAngle(event, canvas) {
  const rect = canvas.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * canvas.width;
  const y = ((event.clientY - rect.top) / rect.height) * canvas.height;
  return Math.atan2(y - CENTRE.y, x - CENTRE.x);
}

function pointerPoint(event, canvas) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * canvas.width,
    y: ((event.clientY - rect.top) / rect.height) * canvas.height,
  };
}

/**
 * Wire the canvas and keyboard up. `actions` is what the game does with
 * the gestures: begin from the title, restart from rest, toggle the hum.
 * Returns the live input state the frame loop reads each frame.
 */
export function createInput(canvas, actions) {
  const input = {
    keys: new Set(),
    dragging: false,
    lastAngle: 0,
    seekPetal: -1,
  };

  function beginOrAct() {
    actions.begin();
  }

  canvas.addEventListener('pointerdown', (event) => {
    actions.wakeAudio();
    const point = pointerPoint(event, canvas);
    const distance = Math.hypot(point.x - CENTRE.x, point.y - CENTRE.y);
    // A click near a petal asks the ring to drift toward it, slowly.
    if (Math.abs(distance - RING_RADIUS) < 46) {
      const angle = pointerAngle(event, canvas);
      let best = -1;
      let bestGap = Infinity;
      // The ring's current petal positions come from the puzzle via actions.
      const puzzle = actions.puzzle();
      for (let index = 0; index < PETALS; index += 1) {
        const gap = Math.abs(angleDifference(petalAngle(puzzle, index), angle));
        if (gap < bestGap) {
          bestGap = gap;
          best = index;
        }
      }
      if (best >= 0 && bestGap < 0.5) {
        input.seekPetal = best;
        return;
      }
    }
    input.dragging = true;
    input.lastAngle = pointerAngle(event, canvas);
    input.seekPetal = -1;
  });

  canvas.addEventListener('pointermove', (event) => {
    if (!input.dragging) return;
    const angle = pointerAngle(event, canvas);
    const delta = angleDifference(input.lastAngle, angle);
    input.lastAngle = angle;
    // Half the pointer's turn: a drag can never whip the ring around.
    actions.drag(delta * 0.5);
  });

  const endDrag = () => {
    input.dragging = false;
  };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);
  canvas.addEventListener('pointerleave', endDrag);

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    actions.wakeAudio();
    const key = event.key.toLowerCase();
    if (key === 'm') {
      actions.toggleSound();
      return;
    }
    if (key === 'r') {
      actions.restart();
      return;
    }
    if (key === 'arrowleft' || key === 'arrowright' || key === 'a' || key === 'd') {
      input.keys.add(key);
      input.seekPetal = -1;
      event.preventDefault();
      return;
    }
    beginOrAct();
  });
  window.addEventListener('keyup', (event) => {
    input.keys.delete(event.key.toLowerCase());
  });

  return input;
}

/** Which way the ring should turn this frame: -1, 0 or 1. */
export function readSteer(input, puzzle) {
  if (input.keys.has('arrowleft') || input.keys.has('a')) return -1;
  if (input.keys.has('arrowright') || input.keys.has('d')) return 1;
  if (input.seekPetal >= 0) {
    const gap = angleDifference(petalAngle(puzzle, input.seekPetal), puzzle.wispAngle);
    if (Math.abs(gap) < MEET_ANGLE) {
      input.seekPetal = -1;
      return 0;
    }
    return gap > 0 ? 1 : -1;
  }
  return 0;
}
