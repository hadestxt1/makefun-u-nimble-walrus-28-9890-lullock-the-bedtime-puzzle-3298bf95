// Lullock's session, as pure state and one step at a time: a title, one
// slow rotating puzzle, a short breathing cue, and rest. There is no
// score, no timer and no fail state anywhere in here — the only thing
// that ever changes is how many petals have settled, and how dim and
// quiet the night has become.
import {
  BREATH_COUNT,
  BREATH_IN,
  BREATH_OUT,
  DIM_MAX,
  DIM_PER_PETAL,
  MEET_ANGLE,
  PETALS,
  PETAL_ARC,
  SETTLE_HOLD,
  TURN_EASE,
  TURN_SPEED,
  VIEW,
  WISP_DRIFT,
} from './config.js';
import { mulberry32, seededAngle } from './random.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_BREATH = 'breath';
export const SCREEN_REST = 'rest';

export const EVENT_SETTLED = 1;
export const EVENT_BREATH = 2;

const TWO_PI = Math.PI * 2;

/** The smallest signed turn from one angle to another, in (-PI, PI]. */
export function angleDifference(from, to) {
  let diff = (to - from) % TWO_PI;
  if (diff > Math.PI) diff -= TWO_PI;
  if (diff <= -Math.PI) diff += TWO_PI;
  return diff;
}

function makeStars(random) {
  const stars = [];
  for (let index = 0; index < 90; index += 1) {
    stars.push({
      x: random() * VIEW.width,
      y: random() * VIEW.height * 0.62,
      radius: 0.6 + random() * 1.5,
      phase: random() * TWO_PI,
    });
  }
  return stars;
}

/** A fresh night. The wisp starts off a petal, so the first turn is the player's. */
export function createPuzzle(seed) {
  const random = mulberry32(seed);
  return {
    seed,
    screen: SCREEN_TITLE,
    time: 0,
    ringAngle: 0,
    ringSpeed: 0,
    wispAngle: seededAngle(random, PETALS),
    settled: 0,
    holdTime: 0,
    settleGlow: 0,
    breathIndex: 0,
    breathPhase: 'in',
    breathTime: 0,
    stars: makeStars(random),
  };
}

/** The angle of petal `index` on the ring right now. */
export function petalAngle(puzzle, index) {
  return puzzle.ringAngle + index * PETAL_ARC;
}

/** The petal the wisp is waiting for, or -1 once every petal has settled. */
export function litPetal(puzzle) {
  return puzzle.settled < PETALS ? puzzle.settled : -1;
}

/** How dim the scene is: one small step per settled petal, never a jump. */
export function dimLevel(puzzle) {
  return Math.min(DIM_MAX, puzzle.settled * DIM_PER_PETAL);
}

/** How quiet the hum is: full at the start, a whisper by the breathing cue. */
export function quietLevel(puzzle) {
  return 1 - dimLevel(puzzle) / DIM_MAX;
}

/** Begin the session from the title. */
export function begin(puzzle) {
  if (puzzle.screen === SCREEN_TITLE) puzzle.screen = SCREEN_PLAY;
}

/** Start a fresh night, keeping the same seed. */
export function restart(puzzle) {
  const fresh = createPuzzle(puzzle.seed);
  Object.assign(puzzle, fresh);
  puzzle.screen = SCREEN_PLAY;
}

/**
 * Move the session forward by `dt` seconds. `steer` is -1, 0 or 1: the
 * way the player is turning the ring, or 0 when they are letting it be.
 * Returns the events of this step (a settled petal, the breathing cue).
 */
export function stepPuzzle(puzzle, dt, steer) {
  let events = 0;
  puzzle.time += dt;
  if (puzzle.settleGlow > 0) puzzle.settleGlow = Math.max(0, puzzle.settleGlow - dt);

  if (puzzle.screen === SCREEN_PLAY) {
    // The ring eases toward the wanted turn instead of snapping to it.
    const wanted = steer * TURN_SPEED;
    puzzle.ringSpeed += (wanted - puzzle.ringSpeed) * Math.min(1, TURN_EASE * dt);
    puzzle.ringAngle = (puzzle.ringAngle + puzzle.ringSpeed * dt) % TWO_PI;
    puzzle.wispAngle = (puzzle.wispAngle + WISP_DRIFT * dt) % TWO_PI;

    const lit = litPetal(puzzle);
    if (lit >= 0) {
      const gap = Math.abs(angleDifference(petalAngle(puzzle, lit), puzzle.wispAngle));
      if (gap < MEET_ANGLE) {
        puzzle.holdTime += dt;
        if (puzzle.holdTime >= SETTLE_HOLD) {
          puzzle.settled += 1;
          puzzle.holdTime = 0;
          puzzle.settleGlow = 1.6;
          events |= EVENT_SETTLED;
          if (puzzle.settled >= PETALS) {
            puzzle.screen = SCREEN_BREATH;
            puzzle.breathIndex = 0;
            puzzle.breathPhase = 'in';
            puzzle.breathTime = 0;
            events |= EVENT_BREATH;
          }
        }
      } else {
        puzzle.holdTime = Math.max(0, puzzle.holdTime - dt * 2);
      }
    }
  } else if (puzzle.screen === SCREEN_BREATH) {
    puzzle.breathTime += dt;
    const phaseLength = puzzle.breathPhase === 'in' ? BREATH_IN : BREATH_OUT;
    if (puzzle.breathTime >= phaseLength) {
      puzzle.breathTime = 0;
      if (puzzle.breathPhase === 'in') {
        puzzle.breathPhase = 'out';
      } else {
        puzzle.breathPhase = 'in';
        puzzle.breathIndex += 1;
        if (puzzle.breathIndex >= BREATH_COUNT) puzzle.screen = SCREEN_REST;
      }
    }
  }
  return events;
}

/** How far through the current breath the circle has grown, 0 to 1. */
export function breathProgress(puzzle) {
  if (puzzle.screen !== SCREEN_BREATH && puzzle.screen !== SCREEN_REST) return 0;
  const phaseLength = puzzle.breathPhase === 'in' ? BREATH_IN : BREATH_OUT;
  const through = Math.min(1, puzzle.breathTime / phaseLength);
  // In: the circle grows; out: it shrinks back. Both ease, never snap.
  const eased = through * through * (3 - 2 * through);
  return puzzle.breathPhase === 'in' ? eased : 1 - eased;
}
