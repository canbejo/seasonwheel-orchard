/**
 * Deterministic seeded PRNG (Mulberry32) for Seasonwheel Orchard.
 * Zero Math.random or Date.now usage.
 */

export function parseSeed(raw) {
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    const n = Math.trunc(raw) >>> 0;
    return n === 0 ? 1 : n;
  }
  if (typeof raw === 'string' && raw.trim() !== '') {
    const trimmed = raw.trim();
    const parsed = Number(trimmed);
    if (Number.isFinite(parsed)) {
      const n = Math.trunc(parsed) >>> 0;
      return n === 0 ? 1 : n;
    }
    // Hash non-numeric seed strings deterministically via FNV-1a
    let hash = 2166136261;
    for (let i = 0; i < trimmed.length; i++) {
      hash ^= trimmed.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return (hash >>> 0) || 1;
  }
  return 1;
}

export function createRng(seedValue) {
  let state = parseSeed(seedValue);

  function nextUint32() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return (t ^ (t >>> 14)) >>> 0;
  }

  function next() {
    return nextUint32() / 4294967296;
  }

  function int(minInclusive, maxInclusive) {
    if (maxInclusive <= minInclusive) return minInclusive;
    const span = maxInclusive - minInclusive + 1;
    return minInclusive + (nextUint32() % span);
  }

  function pick(items) {
    if (!items || items.length === 0) return undefined;
    return items[nextUint32() % items.length];
  }

  function shuffle(items) {
    const copy = items.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = nextUint32() % (i + 1);
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function fork(salt = 0) {
    const mixed = (state ^ Math.imul((salt >>> 0) + 1, 0x9e3779b1)) >>> 0;
    return createRng(mixed || 1);
  }

  function getState() {
    return state;
  }

  return {
    next,
    int,
    pick,
    shuffle,
    fork,
    getState,
  };
}
