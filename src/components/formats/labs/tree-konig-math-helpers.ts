import { reduce, sum, times } from "lodash-es";

/** Murmur's final mix, so neighbouring strings give unrelated low bits. */
const mix = (seed: number) => {
  const first = Math.imul(seed ^ (seed >>> 16), 0x85ebca6b);
  const second = Math.imul(first ^ (first >>> 13), 0xc2b2ae35);
  return (second ^ (second >>> 16)) >>> 0;
};

const mixCharacter = (total: number, character: string) => Math.imul(total ^ character.charCodeAt(0), 16777619) >>> 0;

/** FNV-1a + mix: a stable pseudo-random number from a string, so the banyan looks the same on every visit. */
export const hash = (text: string) => mix(reduce(text, mixCharacter, 2166136261));

/** An infinite knot has two or three children; exactly one of them (0-based index) is infinite again. */
export const infiniteSpecification = (address: string) => {
  const count = 2 + (hash(`${address}k`) % 2);
  return { count, infinite: hash(`${address}i`) % count };
};

/** Address of the i-th child (0-based i): children are numbered 1, 2, 3 in birth order. */
export const kid = (address: string, index: number) => `${address}${index + 1}`;

/** A finite knot of height h > 0 has one or two children, each of height h − 1. */
export const finiteKids = (address: string, height: number) => (height === 0 ? 0 : 1 + (hash(`${address}f`) % 2));

export const finiteCount = (address: string, height: number): number => {
  const countKidKnots = (index: number) => 1 + finiteCount(kid(address, index), height - 1);
  return sum(times(finiteKids(address, height), countKidKnots));
};
