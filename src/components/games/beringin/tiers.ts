import { every, find, map, range, reduce, sortBy } from "lodash-es";

/**
 * Label stacking for narrow (portrait) canvases: labels on one row that
 * would overlap climb to a higher tier instead, so names stay large without
 * the row growing wide.
 */

/** Estimated world width of a text sprite of height `size` (generous: bold glyphs, pill padding). */
export const labelW = (text: string, size: number) => size * ([...text].length * 0.375 + 0.62);

export interface Span {
  readonly x: number;
  readonly w: number;
  /** Tiers the item fills (a name with a chip above it fills two). */
  readonly h?: number;
}

/** Lowest tier for every item, left to right, so no two items sharing a tier overlap. */
export function tiersOf(items: Span[], gap: number): number[] {
  const order = sortBy(range(items.length), (index) => items[index].x);
  const done = reduce(
    order,
    (acc: { readonly ends: number[]; readonly tiers: (readonly [number, number])[] }, index) => {
      const item = items[index];
      const height = item.h ?? 1;
      const left = item.x - item.w / 2;
      const free = (t: number) => every(range(t, t + height), (step) => (acc.ends[step] ?? -Infinity) + gap <= left);
      const t = find(range(0, acc.ends.length + 1), free) ?? acc.ends.length;
      const ends = map(range(Math.max(acc.ends.length, t + height)), (step) =>
        step >= t && step < t + height ? Math.max(acc.ends[step] ?? -Infinity, item.x + item.w / 2) : (acc.ends[step] ?? -Infinity)
      );
      return { ends, tiers: [...acc.tiers, [index, t] as const] };
    },
    { ends: [], tiers: [] }
  );
  const byItem = new Map(done.tiers);
  return map(range(items.length), (index) => byItem.get(index) ?? 0);
}

/** Smallest scale in [lo, hi] for which `ok` holds (ok is monotone: once true, true for larger scales). */
export const smallestScale = (lo: number, hi: number, ok: (s: number) => boolean) =>
  reduce(
    range(14),
    ({ lo, hi }) => {
      const mid = (lo + hi) / 2;
      return ok(mid) ? { lo, hi: mid } : { lo: mid, hi };
    },
    { lo, hi }
  ).hi;
