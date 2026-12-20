import { clamp, findLast, flatMap, last, map, range, sumBy, take, uniqBy } from "lodash-es";
import type { TileCoordinate } from "../engine/types";

interface CreatePairInput {
  x: number;
  z: number;
}

interface IsOffsetBelowClampedDistanceInput {
  offset: number;
}

interface ListSegmentTilesInput {
  length: number;
  offset: number;
}

/** The winding stone path as an arc-length parametrised polyline (pure). */

export interface Segment {
  readonly from: TileCoordinate;
  readonly to: TileCoordinate;
  readonly length: number;
  /** Arc length where this segment starts. */
  readonly offset: number;
}

export interface PathGeometry {
  readonly segments: Segment[];
  readonly length: number;
  readonly at: (distance: number) => TileCoordinate;
  /** Integer tiles covered by the path (for scenery placement). */
  readonly tiles: TileCoordinate[];
}

const otherDistance = ({ x, z }: TileCoordinate, otherTile: TileCoordinate) =>
  Math.hypot(x - otherTile.x, z - otherTile.z);

const createCoordinate = ([x, z]: [number, number]) => ({ x, z });
const readTileKey = ({ x, z }: CreatePairInput) => `${x},${z}`;

export function buildPath(points: [number, number][]): PathGeometry {
  const coordinates = map(points, createCoordinate);
  const createPair = (to: CreatePairInput, index: number): [TileCoordinate, TileCoordinate] => [coordinates[index], to];
  const pairs = map(coordinates.slice(1), createPair);
  const createLength = ([firstCoordinate, secondCoordinate]: [TileCoordinate, TileCoordinate]) =>
    otherDistance(firstCoordinate, secondCoordinate);
  const lengths = map(pairs, createLength);
  const createSegment = ([from, to]: [TileCoordinate, TileCoordinate], index: number) => ({
    from,
    to,
    length: lengths[index],
    offset: sumBy(take(lengths, index)),
  });
  const segments = map(pairs, createSegment);
  const length = sumBy(lengths);

  const at = (distance: number): TileCoordinate => {
    const clampedDistance = clamp(distance, 0, length);
    const isOffsetBelowClampedDistance = ({ offset }: IsOffsetBelowClampedDistanceInput) => offset <= clampedDistance;
    const segment = findLast(segments, isOffsetBelowClampedDistance) ?? segments[0];
    const segmentProgress = segment.length === 0 ? 0 : clamp((clampedDistance - segment.offset) / segment.length, 0, 1);
    return {
      x: segment.from.x + (segment.to.x - segment.from.x) * segmentProgress,
      z: segment.from.z + (segment.to.z - segment.from.z) * segmentProgress,
    };
  };
  const listSegmentTiles = ({ length, offset }: ListSegmentTilesInput) => {
    const toPathPoint = (index: number) => at(offset + index);
    const roundToTile = ({ x, z }: TileCoordinate) => ({ x: Math.round(x), z: Math.round(z) });
    return map(range(0, Math.round(length) + 1), toPathPoint).map(roundToTile);
  };

  const tiles = uniqBy(flatMap(segments, listSegmentTiles), readTileKey);

  return { segments, length, at, tiles };
}

export const endOf = ({ segments }: PathGeometry) => last(segments)?.to ?? { x: 0, z: 0 };
export const distance = otherDistance;
