/**
 * The order of nodes within each row, chosen so that links cross as little as they can: barycentre sweeps up and down
 * the rows, each followed by swapping neighbours wherever a swap removes crossings, keeping the best order seen.
 */
import { filter, flatMap, fromPairs, isEmpty, map, mean, range, reduce, slice, sortBy, sum, sumBy } from "lodash-es";
import { childrenOf, parentsOf, type GraphLink, type NeighboursById, type NodeRows } from "./layered-placement";

const SWEEP_ROUNDS = 12;
const NO_NEIGHBOURS: readonly string[] = [];

interface BestOrder {
  readonly rows: NodeRows;
  readonly crossings: number;
}

interface OrderSearch {
  readonly current: NodeRows;
  readonly best: BestOrder;
}

type PlaceInRow = readonly [number, number];

const replaceRow = (rows: NodeRows, index: number, row: readonly string[]): NodeRows => [
  ...slice(rows, 0, index),
  row,
  ...slice(rows, index + 1),
];

/** Where each node of one row sits across it, from 0 to 1, so rows of different lengths compare. */
const spreadOf = (row: readonly string[]): Readonly<Record<string, number>> => {
  const pairWithSpread = (nodeId: string, index: number): [string, number] => [nodeId, (index + 0.5) / row.length];
  return fromPairs(map(row, pairWithSpread));
};

/** One row sorted by the mean place of its neighbours in the row it follows; a node without any keeps its place. */
const sortByNeighbours = (row: readonly string[], neighbourRow: readonly string[], neighboursById: NeighboursById) => {
  const ownSpread = spreadOf(row);
  const spread = spreadOf(neighbourRow);
  const readSpread = (nodeId: string) => spread[nodeId];
  const isPlaced = (nodeId: string) => spread[nodeId] !== undefined;
  const barycentreOf = (nodeId: string) => {
    const neighbours = filter(neighboursById[nodeId] ?? NO_NEIGHBOURS, isPlaced);
    return isEmpty(neighbours) ? ownSpread[nodeId] : mean(map(neighbours, readSpread));
  };
  return sortBy(row, barycentreOf);
};

/**
 * One sweep, row after row, each sorted against the row just sorted before it: upward against the row below, downward
 * against the row above. Order travels the whole height in one sweep, so a long bundle of lanes follows its source.
 */
const sweep = (rows: NodeRows, neighboursById: NeighboursById, isUpward: boolean): NodeRows => {
  const indices = isUpward ? range(1, rows.length) : range(rows.length - 2, -1, -1);
  const sortAt = (current: NodeRows, index: number): NodeRows => {
    const neighbourRow = current[isUpward ? index - 1 : index + 1];
    const sorted = sortByNeighbours(current[index], neighbourRow, neighboursById);
    return replaceRow(current, index, sorted);
  };
  return reduce(indices, sortAt, rows);
};

/** How many links between two neighbouring rows cross one another. */
const crossingsBetween = (lower: readonly string[], upper: readonly string[], childrenById: NeighboursById) => {
  const lowerPlace = spreadOf(lower);
  const upperPlace = spreadOf(upper);
  const isAbove = (nodeId: string) => upperPlace[nodeId] !== undefined;
  const pairsOf = (nodeId: string) => {
    const toPair = (childId: string): PlaceInRow => [lowerPlace[nodeId], upperPlace[childId]];
    return map(filter(childrenById[nodeId] ?? NO_NEIGHBOURS, isAbove), toPair);
  };
  const pairs = flatMap(lower, pairsOf);
  const crossesLater = ([fromPlace, toPlace]: PlaceInRow, index: number) => {
    const isCrossing = ([otherFrom, otherTo]: PlaceInRow) => (otherFrom - fromPlace) * (otherTo - toPlace) < 0;
    return filter(slice(pairs, index + 1), isCrossing).length;
  };
  return sum(map(pairs, crossesLater));
};

/** Every crossing in the drawing. */
const crossingsOf = (rows: NodeRows, childrenById: NeighboursById) => {
  const atRow = (index: number) => crossingsBetween(rows[index], rows[index + 1], childrenById);
  return sumBy(range(rows.length - 1), atRow);
};

/** Swaps neighbours in every row wherever the swap leaves fewer crossings. */
const transpose = (rows: NodeRows, childrenById: NeighboursById): NodeRows => {
  const swapAt = (current: NodeRows, [rowIndex, index]: PlaceInRow): NodeRows => {
    const row = current[rowIndex];
    const swapped = [...slice(row, 0, index), row[index + 1], row[index], ...slice(row, index + 2)];
    const candidate = replaceRow(current, rowIndex, swapped);
    return crossingsOf(candidate, childrenById) < crossingsOf(current, childrenById) ? candidate : current;
  };
  const pairsInRow = (row: readonly string[], rowIndex: number) => {
    const pairAt = (index: number): PlaceInRow => [rowIndex, index];
    return map(range(row.length - 1), pairAt);
  };
  const places = flatMap(rows, pairsInRow);
  return reduce(places, swapAt, rows);
};

/** The rows reordered, alternately by the nodes below and above, to keep links from crossing. */
export const orderRows = (rows: NodeRows, links: readonly GraphLink[]): NodeRows => {
  const parentsById = parentsOf(links);
  const childrenById = childrenOf(links);
  const first: BestOrder = { rows, crossings: crossingsOf(rows, childrenById) };
  const runRound = (state: OrderSearch, round: number): OrderSearch => {
    const isUpward = round % 2 === 0;
    const swept = sweep(state.current, isUpward ? parentsById : childrenById, isUpward);
    const current = transpose(swept, childrenById);
    const crossings = crossingsOf(current, childrenById);
    const best = crossings < state.best.crossings ? { rows: current, crossings } : state.best;
    return { current, best };
  };
  return reduce(range(SWEEP_ROUNDS), runRound, { current: rows, best: first }).best.rows;
};
