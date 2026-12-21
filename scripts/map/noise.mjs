/** Seeded random numbers and 2-D gradient noise, so the same seed always draws the same world. */
import { range, sortBy, sumBy } from "lodash-es";

/** mulberry32's output step: scrambles one state into a number in [0, 1). */
const scrambleState = (state) => {
  const firstMix = Math.imul(state ^ (state >>> 15), state | 1);
  const secondMix = firstMix ^ (firstMix + Math.imul(firstMix ^ (firstMix >>> 7), firstMix | 61));
  return ((secondMix ^ (secondMix >>> 14)) >>> 0) / 4294967296;
};

/** mulberry32: a small, fast, deterministic PRNG returning numbers in [0, 1). The state lives in a ref-like cell. */
export const makeRandom = (seed) => {
  const state = { current: seed >>> 0 };
  return () => {
    state.current = (state.current + 0x6d2b79f5) >>> 0;
    return scrambleState(state.current);
  };
};

const fade = (progress) => progress * progress * progress * (progress * (progress * 6 - 15) + 10);
const interpolate = (first, second, progress) => first + (second - first) * progress;

const createGradientVector = (index) => [Math.cos((index / 16) * Math.PI * 2), Math.sin((index / 16) * Math.PI * 2)];

/** Classic Perlin gradient noise in roughly [-1, 1]. */
export const makeNoise = (seed) => {
  const nextRandom = makeRandom(seed);
  const readNextRandom = () => nextRandom();
  const permutation = sortBy(range(256), readNextRandom);
  const wrappedPermutation = [...permutation, ...permutation];
  const gradients = range(16).map(createGradientVector);
  const dot = (hash, x, y) => {
    const [gridX, gridY] = gradients[hash & 15];
    return gridX * x + gridY * y;
  };
  return (x, y) => {
    const cellX = Math.floor(x) & 255;
    const cellY = Math.floor(y) & 255;
    const offsetX = x - Math.floor(x);
    const offsetY = y - Math.floor(y);
    const blendX = fade(offsetX);
    const blendY = fade(offsetY);
    const topLeftHash = wrappedPermutation[wrappedPermutation[cellX] + cellY];
    const bottomLeftHash = wrappedPermutation[wrappedPermutation[cellX] + cellY + 1];
    const topRightHash = wrappedPermutation[wrappedPermutation[cellX + 1] + cellY];
    const bottomRightHash = wrappedPermutation[wrappedPermutation[cellX + 1] + cellY + 1];
    const top = interpolate(dot(topLeftHash, offsetX, offsetY), dot(topRightHash, offsetX - 1, offsetY), blendX);
    const bottom = interpolate(
      dot(bottomLeftHash, offsetX, offsetY - 1),
      dot(bottomRightHash, offsetX - 1, offsetY - 1),
      blendX
    );
    return interpolate(top, bottom, blendY) * 1.4;
  };
};

const createLayer = (octaveIndex) => ({ amplitude: 0.5 ** octaveIndex, frequency: 2 ** octaveIndex });

/** Fractal sum of octaves: big shapes plus finer wrinkles, normalised to about [-1, 1]. */
export const fractalNoise =
  (noise, octaves = 5) =>
  (x, y) => {
    const layers = range(octaves).map(createLayer);
    const total = sumBy(layers, "amplitude");
    const measureOctaveNoise = ({ amplitude, frequency }) =>
      amplitude * noise(x * frequency + octaveOffset(frequency), y * frequency - octaveOffset(frequency));
    return sumBy(layers, measureOctaveNoise) / total;
  };

/** Ridged noise: sharp crests for mountain chains, in [0, 1]. */
export const ridged =
  (noise, octaves = 4) =>
  (x, y) => {
    const layers = range(octaves).map(createLayer);
    const total = sumBy(layers, "amplitude");
    const measureRidgeNoise = ({ amplitude, frequency }) =>
      amplitude * (1 - Math.abs(noise(x * frequency + 31.7, y * frequency + 11.3)));
    return sumBy(layers, measureRidgeNoise) / total;
  };

// Offsets each octave so octaves do not line up on the lattice.
const octaveOffset = (frequency) => frequency * 7.31;

export const smoothstep = (first, second, x) => {
  const progress = Math.min(1, Math.max(0, (x - first) / (second - first)));
  return progress * progress * (3 - 2 * progress);
};
