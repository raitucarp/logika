import { every, find, map, range, reduce, sortBy } from "lodash-es";

/**
 * Label stacking for narrow (portrait) canvases: labels on one row that
 * would overlap climb to a higher tier instead, so names stay large without
 * the row growing wide.
 */

/** Estimated world width of a text sprite of height `size` (generous: bold glyphs, pill padding). */
export const labelW = (text: string, size: number) => size * ([...text].length * 0.375 + 0.62);

export interface Span {
  x: number;
  w: number;
  /** Tiers the item fills (a name with a chip above it fills two). */
  h?: number;
}

/** Lowest tier for every item, left to right, so no two items sharing a tier overlap. */
export function tiersOf(items: Span[], gap: number): number[] {
  const order = sortBy(range(items.length), (i) => items[i].x);
  const done = reduce(
    order,
    (acc, i) => {
      const it = items[i];
      const h = it.h ?? 1;
      const left = it.x - it.w / 2;
      const free = (t: number) => every(range(t, t + h), (k) => (acc.ends[k] ?? -Infinity) + gap <= left);
      const t = find(range(0, acc.ends.length + 1), free) ?? acc.ends.length;
      const ends = map(range(Math.max(acc.ends.length, t + h)), (k) =>
        k >= t && k < t + h ? Math.max(acc.ends[k] ?? -Infinity, it.x + it.w / 2) : (acc.ends[k] ?? -Infinity)
      );
      return { ends, tiers: [...acc.tiers, [i, t] as const] };
    },
    { ends: [] as number[], tiers: [] as (readonly [number, number])[] }
  );
  const byItem = new Map(done.tiers);
  return map(range(items.length), (i) => byItem.get(i) ?? 0);
}

/** Smallest scale in [lo, hi] for which `ok` holds (ok is monotone: once true, true for larger scales). */
export const smallestScale = (lo: number, hi: number, ok: (s: number) => boolean) =>
  reduce(
    range(14),
    (b) => {
      const mid = (b.lo + b.hi) / 2;
      return ok(mid) ? { lo: b.lo, hi: mid } : { lo: mid, hi: b.hi };
    },
    { lo, hi }
  ).hi;
