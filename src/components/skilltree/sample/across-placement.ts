/**
 * Where each node of an ordered row stands across the field. A node reaches some way to its left and further to its
 * right, where its words are written, so neighbours are kept apart by what they really cover. Each round pulls every
 * node towards the mean of its neighbours in the row below or above, then pushes the row apart until nothing overlaps.
 */
import {
  clamp,
  drop,
  flatMap,
  fromPairs,
  head,
  isEmpty,
  last,
  map,
  mean,
  range,
  reduce,
  reduceRight,
  zipWith,
} from "lodash-es";
import { childrenOf, parentsOf, type GraphLink, type NeighboursById, type NodeRows } from "./layered-placement";

/** How far a node covers to either side of its point. */
export interface Reach {
  readonly left: number;
  readonly right: number;
}

export type ReachOf = (nodeId: string) => Reach;
type Positions = Readonly<Record<string, number>>;
/** The least distance between a row's node at an index and the node before it. */
type DistanceAt = (index: number) => number;

const PULL_ROUNDS = 12;
const NO_NEIGHBOURS: readonly string[] = [];

/** Shifts the wanted places of one row as little as possible so that neighbours keep their distance. */
const settleRow = (row: readonly string[], wanted: readonly number[], distance: DistanceAt) => {
  const pushRight = (placed: readonly number[], place: number, index: number) => {
    const previous = last(placed) ?? 0;
    return [...placed, Math.max(place, previous + distance(index + 1))];
  };
  const pushLeft = (placed: readonly number[], place: number, index: number) => {
    const next = placed[0];
    return index === row.length - 1 ? [place] : [Math.min(place, next - distance(index + 1)), ...placed];
  };
  const forward = reduce(drop(wanted), pushRight, [head(wanted) ?? 0]);
  const backward = reduceRight(wanted, pushLeft, []);
  const middle = (first: number, second: number) => (first + second) / 2;
  return zipWith(forward, backward, middle);
};

/** How rows are spaced: the least room between neighbours, and the width the rows should stay within. */
export interface AcrossSpacing {
  readonly gap: number;
  /** The least room between two lanes, or a lane and a node. */
  readonly laneGap: number;
  readonly isLane: (nodeId: string) => boolean;
  readonly width: number;
  /** Where lanes may run, once the stamps are known. */
  readonly laneBounds?: { readonly lowest: number; readonly highest: number };
}

/** Every node's place across the field, centred on 0. */
export const placeAcross = (
  rows: NodeRows,
  segments: readonly GraphLink[],
  reachOf: ReachOf,
  spacing: AcrossSpacing
) => {
  const { gap, laneGap, isLane, width, laneBounds } = spacing;
  const gapBetween = (leftId: string, rightId: string) => (isLane(leftId) || isLane(rightId) ? laneGap : gap);
  const distanceIn = (row: readonly string[]) => (index: number) =>
    reachOf(row[index - 1]).right + gapBetween(row[index - 1], row[index]) + reachOf(row[index]).left;
  const keepInside = (row: readonly string[], wanted: readonly number[]) => {
    const distance = distanceIn(row);
    const addOffset = (offsets: readonly number[], index: number) => [
      ...offsets,
      (last(offsets) ?? 0) + distance(index),
    ];
    const offsets = reduce(range(1, row.length), addOffset, [0]);
    const total = last(offsets) ?? 0;
    const leftmost = -width / 2 + reachOf(row[0]).left;
    const rightmost = width / 2 - reachOf(row[row.length - 1]).right - total;
    const clampPlace = (place: number, index: number) => {
      const lowest = leftmost + offsets[index];
      return clamp(place, lowest, Math.max(lowest, rightmost + offsets[index]));
    };
    return map(wanted, clampPlace);
  };
  const settle = (row: readonly string[], wanted: readonly number[]) =>
    settleRow(row, keepInside(row, wanted), distanceIn(row));
  const pack = (row: readonly string[]) => fromPairs(zipWith(row, settle(row, map(row, constantZero)), pairPlace));
  const firstPlaces: Positions = reduce(map(rows, pack), mergePlaces, {});
  const pullRow = (neighboursById: NeighboursById) => (places: Positions, row: readonly string[]) => {
    const wantedOf = (nodeId: string) => {
      const neighbours = neighboursById[nodeId] ?? NO_NEIGHBOURS;
      const readPlace = (neighbourId: string) => places[neighbourId];
      const wanted = isEmpty(neighbours) ? places[nodeId] : mean(map(neighbours, readPlace));
      const isBounded = laneBounds !== undefined && isLane(nodeId);
      return isBounded ? clamp(wanted, laneBounds.lowest, laneBounds.highest) : wanted;
    };
    const settled = settle(row, map(row, wantedOf));
    return { ...places, ...fromPairs(zipWith(row, settled, pairPlace)) };
  };
  const parentsById = parentsOf(segments);
  const childrenById = childrenOf(segments);
  const pullRound = (places: Positions, round: number) => {
    const isUpward = round % 2 === 0;
    const pull = pullRow(isUpward ? parentsById : childrenById);
    return isUpward ? reduce(rows, pull, places) : reduceRight(rows, pull, places);
  };
  return reduce(range(PULL_ROUNDS), pullRound, firstPlaces);
};

/** The leftmost and rightmost edges the nodes cover. */
export const extentOf = (rows: NodeRows, places: Positions, reachOf: ReachOf) => {
  const nodeIds = flatMap(rows, listRow);
  const leftEdge = (nodeId: string) => places[nodeId] - reachOf(nodeId).left;
  const rightEdge = (nodeId: string) => places[nodeId] + reachOf(nodeId).right;
  return { left: Math.min(...map(nodeIds, leftEdge)), right: Math.max(...map(nodeIds, rightEdge)) };
};

function constantZero() {
  return 0;
}

function pairPlace(nodeId: string | undefined, place: number | undefined): [string, number] {
  return [nodeId ?? "", place ?? 0];
}

function mergePlaces(merged: Positions, places: Positions): Positions {
  return { ...merged, ...places };
}

function listRow(row: readonly string[]) {
  return row;
}
