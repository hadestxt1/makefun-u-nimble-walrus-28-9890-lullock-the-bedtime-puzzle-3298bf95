// A small seeded random source, so the same seed always builds the same
// night: the same stars, the same wisp path, the same frame in a
// screenshot. The game never reads Math.random or the wall clock.
export function mulberry32(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

/** A fixed angle on the ring, from a seed, so the wisp never starts on a petal. */
export function seededAngle(random, petals) {
  const step = (Math.PI * 2) / petals;
  return (random() * petals * step + step / 2) % (Math.PI * 2);
}
