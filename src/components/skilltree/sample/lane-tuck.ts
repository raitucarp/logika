/**
 * Keeps bundled strokes close to the tree. A lane may stray no further than a margin beyond the outermost stamps; one
 * that does is pulled back, or, when a row's words stand in its way, moved one place inward in its row and the rows
 * placed again, until every lane hugs the tree or no move is left to try.
 */
import { filter, findIndex, flatMap, isEmpty, map, max, min, range, reduce } from "lodash-es";
import type { ReachOf } from "./across-placement";
import type { NodeRows } from "./layered-placement";

type Places = Readonly<Record<string, number>>;
type NodeTest = (nodeId: string) => boolean;

/** Where lanes may run: no further left than `lowest`, no further right than `highest`. */
export interface LaneBounds {
  readonly lowest: number;
  readonly highest: number;
}

export interface Placement {
  readonly rows: NodeRows;
  readonly places: Places;
}

/** Places rows, keeping lanes within bounds where it can. */
export type PlaceRows = (rows: NodeRows, bounds?: LaneBounds) => Places;

const TUCK_ROUNDS = 8;

/** The outermost stamps' edges, widened by a margin. */
export const boundsOf = (placement: Placement, reachOf: ReachOf, isLane: NodeTest, margin: number): LaneBounds => {
  const { rows, places } = placement;
  const isNode = (nodeId: string) => !isLane(nodeId);
  const nodeIds = filter(flatMap(rows, listRow), isNode);
  const leftEdge = (nodeId: string) => places[nodeId] - reachOf(nodeId).left;
  const rightEdge = (nodeId: string) => places[nodeId] + reachOf(nodeId).left;
  return { lowest: (min(map(nodeIds, leftEdge)) ?? 0) - margin, highest: (max(map(nodeIds, rightEdge)) ?? 0) + margin };
};

/** Moves every straying lane one place inward in its row. */
const tuckRow = (row: readonly string[], places: Places, bounds: LaneBounds, isLane: NodeTest) => {
  const isStray = (nodeId: string) =>
    isLane(nodeId) && (places[nodeId] < bounds.lowest || places[nodeId] > bounds.highest);
  const strayAt = findIndex(row, isStray);
  if (strayAt < 0) return row;
  const inward = places[row[strayAt]] < bounds.lowest ? strayAt + 1 : strayAt - 1;
  if (inward < 0 || inward >= row.length) return row;
  const swapAt = (index: number) => {
    if (index === strayAt) return row[inward];
    return index === inward ? row[strayAt] : row[index];
  };
  return map(range(row.length), swapAt);
};

/** Places the rows again and again, tucking stray lanes inward, and keeps the first placement with none astray. */
export const tuckLanes = (rows: NodeRows, placeRows: PlaceRows, reachOf: ReachOf, isLane: NodeTest, margin: number) => {
  const first = { rows, places: placeRows(rows) };
  const tuckRound = (placement: Placement): Placement => {
    const bounds = boundsOf(placement, reachOf, isLane, margin);
    const bounded = { rows: placement.rows, places: placeRows(placement.rows, bounds) };
    const tuckEach = (row: readonly string[]) => tuckRow(row, bounded.places, bounds, isLane);
    const tucked = map(bounded.rows, tuckEach);
    const isUnchanged = isEmpty(filter(range(tucked.length), hasMoved));
    return isUnchanged ? bounded : { rows: tucked, places: placeRows(tucked, bounds) };
    function hasMoved(index: number) {
      return tucked[index] !== bounded.rows[index];
    }
  };
  return reduce(range(TUCK_ROUNDS), tuckRound, first);
};

function listRow(row: readonly string[]) {
  return row;
}
