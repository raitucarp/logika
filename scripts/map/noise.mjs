/** Seeded random numbers and 2-D gradient noise, so the same seed always draws the same world. */
import { range, sortBy, sumBy } from "lodash-es";

/** mulberry32: a small, fast, deterministic PRNG returning numbers in [0, 1). */
export const makeRng = (seed) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10);
const lerp = (a, b, t) => a + (b - a) * t;

/** Classic Perlin gradient noise in roughly [-1, 1]. */
export const makeNoise = (seed) => {
  const rng = makeRng(seed);
  const perm = sortBy(range(256), () => rng());
  const p = [...perm, ...perm];
  const grads = range(16).map((i) => [Math.cos((i / 16) * Math.PI * 2), Math.sin((i / 16) * Math.PI * 2)]);
  const dot = (hash, x, y) => {
    const [gx, gy] = grads[hash & 15];
    return gx * x + gy * y;
  };
  return (x, y) => {
    const xi = Math.floor(x) & 255;
    const yi = Math.floor(y) & 255;
    const xf = x - Math.floor(x);
    const yf = y - Math.floor(y);
    const u = fade(xf);
    const v = fade(yf);
    const aa = p[p[xi] + yi];
    const ab = p[p[xi] + yi + 1];
    const ba = p[p[xi + 1] + yi];
    const bb = p[p[xi + 1] + yi + 1];
    const top = lerp(dot(aa, xf, yf), dot(ba, xf - 1, yf), u);
    const bottom = lerp(dot(ab, xf, yf - 1), dot(bb, xf - 1, yf - 1), u);
    return lerp(top, bottom, v) * 1.4;
  };
};

/** Fractal sum of octaves: big shapes plus finer wrinkles, normalised to about [-1, 1]. */
export const fbm = (noise, octaves = 5) => (x, y) => {
  const layers = range(octaves).map((o) => ({ amp: 0.5 ** o, freq: 2 ** o }));
  const total = sumBy(layers, "amp");
  return sumBy(layers, ({ amp, freq }) => amp * noise(x * freq + o7(freq), y * freq - o7(freq))) / total;
};

/** Ridged noise: sharp crests for mountain chains, in [0, 1]. */
export const ridged = (noise, octaves = 4) => (x, y) => {
  const layers = range(octaves).map((o) => ({ amp: 0.5 ** o, freq: 2 ** o }));
  const total = sumBy(layers, "amp");
  return sumBy(layers, ({ amp, freq }) => amp * (1 - Math.abs(noise(x * freq + 31.7, y * freq + 11.3)))) / total;
};

// Offsets each octave so octaves do not line up on the lattice.
const o7 = (freq) => freq * 7.31;

export const smoothstep = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
