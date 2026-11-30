// The screenshot scenes behind ?shot=start|mid|dim|breath. Each one plays
// the real rules forward from a fresh night for a fixed number of steps,
// steered by a simple autopilot that turns the lit petal toward the wisp
// at the ring's own capped speed and then holds it there — so the frame
// is what a short session really looks like, and the same seed always
// gives the same frame.
import { MEET_ANGLE } from './config.js';
import { angleDifference, litPetal, petalAngle, stepPuzzle } from './puzzle.js';

const STEP = 1 / 60;
const START_SECONDS = 2;
const MID_SETTLED = 3;
const DIM_SETTLED = 6;
const BREATH_SECONDS = 2;
const MAX_SECONDS = 600;

/** The way a calm player would steer: toward the wisp, then still. */
function autopilot(puzzle) {
  const lit = litPetal(puzzle);
  if (lit < 0) return 0;
  const gap = angleDifference(petalAngle(puzzle, lit), puzzle.wispAngle);
  if (Math.abs(gap) < MEET_ANGLE) return 0;
  return gap > 0 ? 1 : -1;
}

function advance(puzzle, seconds, untilSettled) {
  const steps = Math.min(MAX_SECONDS, seconds) / STEP;
  for (let index = 0; index < steps; index += 1) {
    stepPuzzle(puzzle, STEP, autopilot(puzzle));
    if (untilSettled !== undefined && puzzle.settled >= untilSettled) return;
  }
}

/**
 * Set `puzzle` to the named scene (start, mid, dim or breath; any other
 * name is start) and return the screen to draw over it.
 */
export function stageShot(name, puzzle) {
  if (name === 'mid') {
    puzzle.screen = 'play';
    advance(puzzle, MAX_SECONDS, MID_SETTLED);
    advance(puzzle, 1.5);
    return { screen: puzzle.screen };
  }
  if (name === 'dim') {
    puzzle.screen = 'play';
    advance(puzzle, MAX_SECONDS, DIM_SETTLED);
    advance(puzzle, 1.5);
    return { screen: puzzle.screen };
  }
  if (name === 'breath') {
    puzzle.screen = 'play';
    advance(puzzle, MAX_SECONDS, 7);
    advance(puzzle, BREATH_SECONDS);
    return { screen: puzzle.screen };
  }
  for (let index = 0; index < START_SECONDS / STEP; index += 1) {
    stepPuzzle(puzzle, STEP, 0);
  }
  return { screen: puzzle.screen };
}
