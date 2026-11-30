// Lullock's one place for numbers: the palette, the geometry of the ring,
// and every pace in the session. Nothing here hurries: the ring turns at
// most fourteen degrees a second, a breath takes ten seconds, and the
// whole scene dims in seven small steps, never one jump.
export const VIEW = { width: 1280, height: 720 };
export const CENTRE = { x: 640, y: 360 };
export const RING_RADIUS = 205;
export const MOON_RADIUS = 118;

// Seven lantern petals, one for each settling of the session.
export const PETALS = 7;
export const PETAL_ARC = (Math.PI * 2) / PETALS;

// The ring turns gently: this is the fastest it ever moves, and it eases
// in and out of motion instead of starting or stopping dead.
export const TURN_SPEED = (14 * Math.PI) / 180; // radians per second
export const TURN_EASE = 3.2; // per second, toward the wanted speed

// A petal counts as met when it sits this close to the wisp, and stays
// there, unhurried, for this long before it settles.
export const MEET_ANGLE = (6 * Math.PI) / 180;
export const SETTLE_HOLD = 1.4; // seconds

// The wisp drifts on its own, slower than the ring can turn, so the
// player is never chasing it.
export const WISP_DRIFT = (2.2 * Math.PI) / 180; // radians per second

// Dimming: each settled petal darkens the scene by one step, and quiets
// the hum by the same step. The last step leaves the moon readable.
export const DIM_PER_PETAL = 0.075;
export const DIM_MAX = 0.55;

// The closing breath: in for four seconds, out for six, three breaths.
export const BREATH_IN = 4;
export const BREATH_OUT = 6;
export const BREATH_COUNT = 3;

// The palette stays low-contrast and warm as it darkens, so the scene
// never flashes or startles.
export const PALETTE = {
  skyTop: '#1b2340',
  skyBottom: '#0a0d1a',
  star: '#dfe6ff',
  moon: '#f5e9c8',
  moonHalo: '#f5e9c8',
  petalLit: '#ffd9a0',
  petalRest: '#8d97c4',
  petalSettled: '#c9b8e8',
  wisp: '#ffe9b8',
  ring: '#4a5578',
  text: '#e8e2d0',
  textDim: '#aab2cc',
  breath: '#c9d8ff',
};

export const STRINGS = {
  title: 'Lullock',
  subtitle: 'a slow puzzle for switching off',
  begin: 'press any key, or click, to begin',
  hint: 'turn the ring — arrow keys, drag, or click a petal',
  hintSettled: 'the lit petal meets the wisp · hold it there a moment',
  breathIn: 'breathe in',
  breathOut: 'breathe out',
  goodNight: 'good night',
  rest: 'rest well — press R to begin again, or simply close your eyes',
  soundOff: 'sound off · press M for a soft hum',
};
