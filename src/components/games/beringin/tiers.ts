import { every, find, map, range, reduce, sortBy } from "lodash-es";

interface HalveScaleRangeInput {
  low: number;
  high: number;
}

/**
 * Label stacking for narrow (portrait) canvases: labels on one row that
 * would overlap climb to a higher tier instead, so names stay large without
 * the row growing wide.
 */

/** Estimated world width of a text sprite of height `size` (generous: bold glyphs, pill padding). */
export const labelWidth = (text: string, size: number) => size * ([...text].length * 0.375 + 0.62);

export interface Span {
  readonly x: number;
  readonly width: number;
  /** Tiers the item fills (a name with a chip above it fills two). */
  readonly height?: number;
}

interface Accumulator {
  readonly ends: number[];
  readonly tiers: (readonly [number, number])[];
}

/** Lowest tier for every item, left to right, so no two items sharing a tier overlap. */
export function tiersOf(items: Span[], gap: number): number[] {
  const readIndexX = (index: number) => items[index].x;
  const order = sortBy(range(items.length), readIndexX);
  const assignLowestTier = (accumulator: Accumulator, index: number) => {
    const item = items[index];
    const height = item.height ?? 1;
    const left = item.x - item.width / 2;
    const free = (tier: number) => {
      const isTierStepFree = (step: number) => (accumulator.ends[step] ?? -Infinity) + gap <= left;
      return every(range(tier, tier + height), isTierStepFree);
    };
    const lowestTier = find(range(0, accumulator.ends.length + 1), free) ?? accumulator.ends.length;
    const extendTierEnd = (step: number) =>
      step >= lowestTier && step < lowestTier + height
        ? Math.max(accumulator.ends[step] ?? -Infinity, item.x + item.width / 2)
        : (accumulator.ends[step] ?? -Infinity);
    const ends = map(range(Math.max(accumulator.ends.length, lowestTier + height)), extendTierEnd);
    return { ends, tiers: [...accumulator.tiers, [index, lowestTier] as const] };
  };
  const done = reduce(order, assignLowestTier, { ends: [], tiers: [] });
  const byItem = new Map(done.tiers);
  const createTier = (index: number) => byItem.get(index) ?? 0;
  return map(range(items.length), createTier);
}

type OkFunction = (scale: number) => boolean;

/** Smallest scale in [lo, hi] for which `ok` holds (ok is monotone: once true, true for larger scales). */
export const smallestScale = (low: number, high: number, ok: OkFunction) => {
  const halveScaleRange = ({ low, high }: HalveScaleRangeInput) => {
    const mid = (low + high) / 2;
    return ok(mid) ? { low, high: mid } : { low: mid, high };
  };
  return reduce(range(14), halveScaleRange, { low, high }).high;
};
