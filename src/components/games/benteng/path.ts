import { clamp, findLast, flatMap, last, map, range, sumBy, take, uniqBy, zip } from "lodash-es";
import type { TileCoord } from "../engine/types";

/** The winding stone path as an arc-length parametrised polyline (pure). */

export interface Segment {
  from: TileCoord;
  to: TileCoord;
  length: number;
  /** Arc length where this segment starts. */
  offset: number;
}

export interface PathGeo {
  segments: Segment[];
  length: number;
  at: (s: number) => TileCoord;
  /** Integer tiles covered by the path (for scenery placement). */
  tiles: TileCoord[];
}

const dist = (a: TileCoord, b: TileCoord) => Math.hypot(a.x - b.x, a.z - b.z);

export function buildPath(points: [number, number][]): PathGeo {
  const coords = map(points, ([x, z]) => ({ x, z }));
  const pairs = zip(coords.slice(0, -1), coords.slice(1)) as [TileCoord, TileCoord][];
  const lengths = map(pairs, ([a, b]) => dist(a, b));
  const segments = map(pairs, ([from, to], i) => ({ from, to, length: lengths[i], offset: sumBy(take(lengths, i)) }));
  const length = sumBy(lengths);

  const at = (s: number): TileCoord => {
    const t = clamp(s, 0, length);
    const seg = findLast(segments, (g) => g.offset <= t) ?? segments[0];
    const k = seg.length === 0 ? 0 : clamp((t - seg.offset) / seg.length, 0, 1);
    return { x: seg.from.x + (seg.to.x - seg.from.x) * k, z: seg.from.z + (seg.to.z - seg.from.z) * k };
  };

  const tiles = uniqBy(
    flatMap(segments, (g) =>
      map(range(0, Math.round(g.length) + 1), (i) => at(g.offset + i)).map((p) => ({ x: Math.round(p.x), z: Math.round(p.z) }))
    ),
    (p) => `${p.x},${p.z}`
  );

  return { segments, length, at, tiles };
}

export const endOf = (geo: PathGeo) => last(geo.segments)?.to ?? { x: 0, z: 0 };
export const distance = dist;
