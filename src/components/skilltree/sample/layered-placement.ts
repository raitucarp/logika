/**
 * A small layered layout for a graph that grows upward: every node sits above everything it needs, and a row holds only
 * so many nodes. The order within each row is chosen in row-order.ts.
 */
import { find, fromPairs, groupBy, isEmpty, keys, map, max, memoize, range, reduce, sortBy } from "lodash-es";

export interface GraphLink {
  readonly from: string;
  readonly to: string;
}

export type NodeRows = readonly (readonly string[])[];

export type NeighboursById = Readonly<Record<string, readonly string[]>>;

/** How full a row may get, and the lowest row a node may take. */
export interface RowLimits {
  readonly capacity: number;
  readonly lowestRowOf: (nodeId: string) => number;
}

interface RowPlacement {
  readonly rowOf: Readonly<Record<string, number>>;
  readonly countOf: Readonly<Record<number, number>>;
}

const NO_NEIGHBOURS: readonly string[] = [];
const ANY_ROW = () => 0;
const UNLIMITED: RowLimits = { capacity: Number.POSITIVE_INFINITY, lowestRowOf: ANY_ROW };
const EMPTY_PLACEMENT: RowPlacement = { rowOf: {}, countOf: {} };

const readFrom = ({ from }: GraphLink) => from;
const readTo = ({ to }: GraphLink) => to;

const neighboursBy = (links: readonly GraphLink[], keyOf: typeof readTo, valueOf: typeof readFrom): NeighboursById => {
  const grouped = groupBy(links, keyOf);
  const pairKeyWithValues = (key: string): [string, readonly string[]] => [key, map(grouped[key], valueOf)];
  return fromPairs(map(keys(grouped), pairKeyWithValues));
};

export const parentsOf = (links: readonly GraphLink[]) => neighboursBy(links, readTo, readFrom);
export const childrenOf = (links: readonly GraphLink[]) => neighboursBy(links, readFrom, readTo);

/** The longest chain of neighbours from a node, counted in links. */
const chainLength = (neighboursById: NeighboursById) => {
  const measure = (nodeId: string): number => {
    const neighbours = neighboursById[nodeId] ?? NO_NEIGHBOURS;
    return isEmpty(neighbours) ? 0 : 1 + (max(map(neighbours, measured)) ?? 0);
  };
  const measured = memoize(measure);
  return measured;
};

/**
 * Every node's row, from 0 at the foot: one above the highest node it needs, pushed further up while its row is full.
 * Nodes with the longest climb still ahead are placed first, so those with room to spare are the ones pushed.
 */
export const rowsOf = (nodeIds: readonly string[], links: readonly GraphLink[], limits = UNLIMITED): NodeRows => {
  const parentsById = parentsOf(links);
  const depthOf = chainLength(parentsById);
  const climbOf = chainLength(childrenOf(links));
  const negativeClimb = (nodeId: string) => -climbOf(nodeId);
  const ordered = sortBy(nodeIds, [depthOf, negativeClimb]);
  const placeNode = ({ rowOf, countOf }: RowPlacement, nodeId: string): RowPlacement => {
    const rowAbove = (parentId: string) => (rowOf[parentId] ?? 0) + 1;
    const earliest = Math.max(limits.lowestRowOf(nodeId), ...map(parentsById[nodeId] ?? NO_NEIGHBOURS, rowAbove));
    const hasRoom = (row: number) => (countOf[row] ?? 0) < limits.capacity;
    const row = find(range(earliest, earliest + nodeIds.length + 1), hasRoom) ?? earliest;
    return { rowOf: { ...rowOf, [nodeId]: row }, countOf: { ...countOf, [row]: (countOf[row] ?? 0) + 1 } };
  };
  const { rowOf } = reduce(ordered, placeNode, EMPTY_PLACEMENT);
  const readRow = (nodeId: string) => rowOf[nodeId];
  const grouped = groupBy(nodeIds, readRow);
  const rowCount = (max(map(nodeIds, readRow)) ?? -1) + 1;
  const rowAt = (row: number) => grouped[row] ?? NO_NEIGHBOURS;
  return map(range(rowCount), rowAt);
};

/** Every node a node builds on, itself included: the path that lights up when it is chosen. */
export const pathTo = (nodeId: string, links: readonly GraphLink[]): ReadonlySet<string> => {
  const parentsById = parentsOf(links);
  const gather = (seen: ReadonlySet<string>, current: string): ReadonlySet<string> =>
    seen.has(current) ? seen : reduce(parentsById[current] ?? NO_NEIGHBOURS, gather, new Set([...seen, current]));
  return gather(new Set(), nodeId);
};
