// Deterministic PRNG (Mulberry32) and seeded helpers.

export function normalizeSeed(raw) {
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    const n = Math.trunc(raw) >>> 0;
    return n === 0 ? 1 : n;
  }
  if (typeof raw === 'string' && raw.trim().length > 0) {
    const trimmed = raw.trim();
    if (/^-?\d+$/.test(trimmed)) {
      const parsed = Number.parseInt(trimmed, 10) >>> 0;
      return parsed === 0 ? 1 : parsed;
    }
    let h = 2166136261 >>> 0;
    for (let i = 0; i < trimmed.length; i++) {
      h ^= trimmed.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h === 0 ? 1 : h;
  }
  return 1;
}

export class SeededRNG {
  constructor(seed = 1) {
    this.initialSeed = normalizeSeed(seed);
    this.state = this.initialSeed >>> 0;
    this.calls = 0;
  }

  next() {
    this.calls += 1;
    let t = (this.state = (this.state + 0x6d2b79f5) >>> 0);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  int(min, max) {
    if (max <= min) return min;
    return min + Math.floor(this.next() * (max - min + 1));
  }

  range(min, max) {
    return min + this.next() * (max - min);
  }

  shuffle(list) {
    const out = list.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(this.next() * (i + 1));
      const tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  }

  pick(list) {
    if (list.length === 0) return undefined;
    return list[Math.floor(this.next() * list.length)];
  }

  sample(list, k) {
    if (k <= 0 || list.length === 0) return [];
    const shuffled = this.shuffle(list);
    return shuffled.slice(0, Math.min(k, shuffled.length));
  }

  clone() {
    const copy = new SeededRNG(this.initialSeed);
    copy.state = this.state;
    copy.calls = this.calls;
    return copy;
  }

  signature() {
    return `${this.initialSeed}:${this.state >>> 0}:${this.calls}`;
  }
}

export function hash2D(a, b) {
  let h = Math.imul((a | 0) ^ 0x9e3779b1, 0x85ebca77);
  h = Math.imul(h ^ ((b | 0) + 0xc2b2ae3d), 0x27d4eb2f);
  h ^= h >>> 15;
  return (h >>> 0) / 4294967296;
}
