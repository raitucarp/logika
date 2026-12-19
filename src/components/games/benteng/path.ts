import { clamp, findLast, flatMap, last, map, range, sumBy, take, uniqBy } from "lodash-es";
import type { TileCoord } from "../engine/types";

/** The winding stone path as an arc-length parametrised polyline (pure). */

export interface Segment {
  readonly from: TileCoord;
  readonly to: TileCoord;
  readonly length: number;
  /** Arc length where this segment starts. */
  readonly offset: number;
}

export interface PathGeo {
  readonly segments: Segment[];
  readonly length: number;
  readonly at: (s: number) => TileCoord;
  /** Integer tiles covered by the path (for scenery placement). */
  readonly tiles: TileCoord[];
}

const dist = ({ x, z }: TileCoord, otherTile: TileCoord) => Math.hypot(x - otherTile.x, z - otherTile.z);

export function buildPath(points: [number, number][]): PathGeo {
  const coords = map(points, ([x, z]) => ({ x, z }));
  const pairs = map(coords.slice(1), (to, index): [TileCoord, TileCoord] => [coords[index], to]);
  const lengths = map(pairs, ([a, b]) => dist(a, b));
  const segments = map(pairs, ([from, to], index) => ({ from, to, length: lengths[index], offset: sumBy(take(lengths, index)) }));
  const length = sumBy(lengths);

  const at = (s: number): TileCoord => {
    const t = clamp(s, 0, length);
    const segment = findLast(segments, ({ offset }) => offset <= t) ?? segments[0];
    const k = segment.length === 0 ? 0 : clamp((t - segment.offset) / segment.length, 0, 1);
    return { x: segment.from.x + (segment.to.x - segment.from.x) * k, z: segment.from.z + (segment.to.z - segment.from.z) * k };
  };

  const tiles = uniqBy(
    flatMap(segments, ({ length, offset }) =>
      map(range(0, Math.round(length) + 1), (index) => at(offset + index)).map(({ x, z }) => ({ x: Math.round(x), z: Math.round(z) }))
    ),
    ({ x, z }) => `${x},${z}`
  );

  return { segments, length, at, tiles };
}

export const endOf = ({ segments }: PathGeo) => last(segments)?.to ?? { x: 0, z: 0 };
export const distance = dist;
