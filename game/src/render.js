// Lullock's drawing: one canvas, one night. The scene is a deep indigo
// sky, a soft moon, a ring of lantern petals, and a drifting wisp —
// nothing bright, nothing sharp, and the whole frame darkens a little
// with every petal that settles, so the screenshots read the session's
// arc at a glance: bright start, dim middle, the breathing cue at the end.
import {
  CENTRE,
  MOON_RADIUS,
  PALETTE,
  PETALS,
  RING_RADIUS,
  STRINGS,
  VIEW,
} from './config.js';
import {
  SCREEN_BREATH,
  SCREEN_PLAY,
  SCREEN_REST,
  SCREEN_TITLE,
  breathProgress,
  dimLevel,
  litPetal,
  petalAngle,
} from './puzzle.js';

const TWO_PI = Math.PI * 2;

function hexToRgb(hex) {
  const value = Number.parseInt(hex.slice(1), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

function rgba(hex, alpha) {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function drawSky(context, puzzle) {
  const dim = dimLevel(puzzle);
  const gradient = context.createLinearGradient(0, 0, 0, VIEW.height);
  gradient.addColorStop(0, PALETTE.skyTop);
  gradient.addColorStop(1, PALETTE.skyBottom);
  context.fillStyle = gradient;
  context.fillRect(0, 0, VIEW.width, VIEW.height);
  // Stars fade with the dimming, the way a sky does when your eyes close.
  const starAlpha = 0.9 * (1 - dim * 0.8);
  for (const star of puzzle.stars) {
    const twinkle = 0.55 + 0.45 * Math.sin(puzzle.time * 0.7 + star.phase);
    context.globalAlpha = starAlpha * twinkle;
    context.fillStyle = PALETTE.star;
    context.beginPath();
    context.arc(star.x, star.y, star.radius, 0, TWO_PI);
    context.fill();
  }
  context.globalAlpha = 1;
}

function drawMoon(context, puzzle) {
  const dim = dimLevel(puzzle);
  const halo = context.createRadialGradient(
    CENTRE.x, CENTRE.y, MOON_RADIUS * 0.4,
    CENTRE.x, CENTRE.y, MOON_RADIUS * 2.1,
  );
  halo.addColorStop(0, rgba(PALETTE.moonHalo, 0.22 * (1 - dim * 0.5)));
  halo.addColorStop(1, rgba(PALETTE.moonHalo, 0));
  context.fillStyle = halo;
  context.fillRect(0, 0, VIEW.width, VIEW.height);
  context.globalAlpha = 1 - dim * 0.45;
  context.fillStyle = PALETTE.moon;
  context.beginPath();
  context.arc(CENTRE.x, CENTRE.y, MOON_RADIUS, 0, TWO_PI);
  context.fill();
  // Two quiet craters, so the moon is a moon and not a flat disc.
  context.globalAlpha = (1 - dim * 0.45) * 0.16;
  context.fillStyle = '#b8a888';
  context.beginPath();
  context.arc(CENTRE.x - 34, CENTRE.y - 22, 18, 0, TWO_PI);
  context.arc(CENTRE.x + 28, CENTRE.y + 30, 13, 0, TWO_PI);
  context.fill();
  context.globalAlpha = 1;
}

function drawRing(context, puzzle) {
  const dim = dimLevel(puzzle);
  context.strokeStyle = rgba(PALETTE.ring, 0.55 * (1 - dim * 0.4));
  context.lineWidth = 2;
  context.beginPath();
  context.arc(CENTRE.x, CENTRE.y, RING_RADIUS, 0, TWO_PI);
  context.stroke();
}

function drawPetal(context, puzzle, index) {
  const angle = petalAngle(puzzle, index);
  const x = CENTRE.x + Math.cos(angle) * RING_RADIUS;
  const y = CENTRE.y + Math.sin(angle) * RING_RADIUS;
  const dim = dimLevel(puzzle);
  const isLit = litPetal(puzzle) === index;
  const isSettled = index < puzzle.settled;
  const glow = puzzle.settleGlow > 0 && isSettled && index === puzzle.settled - 1
    ? puzzle.settleGlow / 1.6
    : 0;
  const pulse = isLit ? 0.75 + 0.25 * Math.sin(puzzle.time * 1.4) : 1;
  const colour = isSettled ? PALETTE.petalSettled : isLit ? PALETTE.petalLit : PALETTE.petalRest;
  const alpha = (isSettled ? 0.95 : isLit ? 0.95 : 0.6) * (1 - dim * 0.35) * pulse;

  // A soft glow behind the lit petal, so the eye finds it without a flash.
  if (isLit || glow > 0) {
    const halo = context.createRadialGradient(x, y, 4, x, y, 58 + glow * 26);
    halo.addColorStop(0, rgba(colour, 0.5 * alpha + glow * 0.3));
    halo.addColorStop(1, rgba(colour, 0));
    context.fillStyle = halo;
    context.beginPath();
    context.arc(x, y, 58 + glow * 26, 0, TWO_PI);
    context.fill();
  }
  // The petal itself: a small lantern, drawn as a soft ellipse turned to
  // face the moon, with a warm heart.
  context.save();
  context.translate(x, y);
  context.rotate(angle + Math.PI / 2);
  context.globalAlpha = alpha;
  context.fillStyle = colour;
  context.beginPath();
  context.ellipse(0, 0, 15, 24, 0, 0, TWO_PI);
  context.fill();
  context.globalAlpha = alpha * 0.85;
  context.fillStyle = '#fff6dd';
  context.beginPath();
  context.ellipse(0, 0, 6, 11, 0, 0, TWO_PI);
  context.fill();
  context.restore();
  context.globalAlpha = 1;
}

function drawWisp(context, puzzle) {
  const dim = dimLevel(puzzle);
  const x = CENTRE.x + Math.cos(puzzle.wispAngle) * RING_RADIUS;
  const y = CENTRE.y + Math.sin(puzzle.wispAngle) * RING_RADIUS;
  const halo = context.createRadialGradient(x, y, 2, x, y, 34);
  halo.addColorStop(0, rgba(PALETTE.wisp, 0.85 * (1 - dim * 0.3)));
  halo.addColorStop(1, rgba(PALETTE.wisp, 0));
  context.fillStyle = halo;
  context.beginPath();
  context.arc(x, y, 34, 0, TWO_PI);
  context.fill();
  context.fillStyle = PALETTE.wisp;
  context.beginPath();
  context.arc(x, y, 5.5, 0, TWO_PI);
  context.fill();
  // Two faint trailing motes, so the wisp reads as drifting, not parked.
  for (let step = 1; step <= 2; step += 1) {
    const trail = puzzle.wispAngle - step * 0.045;
    const tx = CENTRE.x + Math.cos(trail) * RING_RADIUS;
    const ty = CENTRE.y + Math.sin(trail) * RING_RADIUS;
    context.globalAlpha = 0.35 / step;
    context.beginPath();
    context.arc(tx, ty, 3, 0, TWO_PI);
    context.fill();
  }
  context.globalAlpha = 1;
}

function drawSettledDots(context, puzzle) {
  const dim = dimLevel(puzzle);
  const y = VIEW.height - 46;
  const gap = 26;
  const startX = CENTRE.x - ((PETALS - 1) * gap) / 2;
  for (let index = 0; index < PETALS; index += 1) {
    context.globalAlpha = 1 - dim * 0.3;
    context.fillStyle = index < puzzle.settled ? PALETTE.petalSettled : rgba(PALETTE.textDim, 0.5);
    context.beginPath();
    context.arc(startX + index * gap, y, index < puzzle.settled ? 5 : 3.5, 0, TWO_PI);
    context.fill();
  }
  context.globalAlpha = 1;
}

function drawText(context, text, y, size, colour, weight = 400) {
  context.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillStyle = colour;
  context.fillText(text, CENTRE.x, y);
}

function drawTitle(context, puzzle) {
  drawText(context, STRINGS.title, 96, 64, PALETTE.text, 400);
  drawText(context, STRINGS.subtitle, 142, 24, PALETTE.textDim);
  drawText(context, STRINGS.begin, VIEW.height - 96, 22, PALETTE.textDim);
  drawText(context, 'seven petals · one slow ring · no hurry', VIEW.height - 62, 18, rgba(PALETTE.textDim, 0.8));
}

function drawHints(context, puzzle) {
  const dim = dimLevel(puzzle);
  const colour = rgba(PALETTE.textDim, 1 - dim * 0.35);
  drawText(context, STRINGS.hint, 72, 21, colour);
  if (puzzle.holdTime > 0.15) {
    drawText(context, 'hold it there…', 102, 19, rgba(PALETTE.petalLit, 0.9));
  } else if (puzzle.settled > 0) {
    drawText(context, STRINGS.hintSettled, 102, 19, colour);
  }
}

function drawBreath(context, puzzle) {
  const progress = breathProgress(puzzle);
  const radius = 70 + progress * 110;
  const dim = dimLevel(puzzle);
  const halo = context.createRadialGradient(CENTRE.x, CENTRE.y, radius * 0.3, CENTRE.x, CENTRE.y, radius * 1.5);
  halo.addColorStop(0, rgba(PALETTE.breath, 0.16));
  halo.addColorStop(1, rgba(PALETTE.breath, 0));
  context.fillStyle = halo;
  context.fillRect(0, 0, VIEW.width, VIEW.height);
  context.strokeStyle = rgba(PALETTE.breath, 0.75 * (1 - dim * 0.2));
  context.lineWidth = 2;
  context.beginPath();
  context.arc(CENTRE.x, CENTRE.y, radius, 0, TWO_PI);
  context.stroke();
  const word = puzzle.breathPhase === 'in' ? STRINGS.breathIn : STRINGS.breathOut;
  drawText(context, word, CENTRE.y - 4, 40, PALETTE.text);
  drawText(context, `breath ${Math.min(puzzle.breathIndex + 1, 3)} of 3`, CENTRE.y + 52, 19, PALETTE.textDim);
}

function drawRest(context) {
  drawText(context, STRINGS.goodNight, CENTRE.y - 8, 52, PALETTE.text);
  drawText(context, STRINGS.rest, CENTRE.y + 52, 20, PALETTE.textDim);
}

/** Draw the whole frame. The dimming overlay comes last, over everything. */
export function render(context, puzzle) {
  context.clearRect(0, 0, VIEW.width, VIEW.height);
  drawSky(context, puzzle);
  // Once the puzzle is done, the moon sets with it: the breathing cue
  // stands alone against the dark sky, so its words stay readable.
  if (puzzle.screen === SCREEN_TITLE || puzzle.screen === SCREEN_PLAY) {
    drawMoon(context, puzzle);
  }
  if (puzzle.screen !== SCREEN_BREATH && puzzle.screen !== SCREEN_REST) {
    drawRing(context, puzzle);
    for (let index = 0; index < PETALS; index += 1) drawPetal(context, puzzle, index);
    drawWisp(context, puzzle);
  }
  if (puzzle.screen === SCREEN_TITLE) drawTitle(context, puzzle);
  if (puzzle.screen === SCREEN_PLAY) {
    drawHints(context, puzzle);
    drawSettledDots(context, puzzle);
  }
  if (puzzle.screen === SCREEN_BREATH) drawBreath(context, puzzle);
  if (puzzle.screen === SCREEN_REST) drawRest(context);
  // The dimming: a single slow veil over the whole frame, so light and
  // sound fade together and nothing ever jumps darker.
  const dim = dimLevel(puzzle);
  if (dim > 0) {
    context.fillStyle = `rgba(4, 6, 14, ${dim})`;
    context.fillRect(0, 0, VIEW.width, VIEW.height);
  }
}
