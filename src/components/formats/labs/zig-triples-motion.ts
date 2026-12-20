import { find, forEach } from "lodash-es";
import { cellAt, PITCH, type TriplesRig } from "./zig-triples-scene";
import type { TripleCellRig } from "./zig-triples-scene";

export interface TriplesView {
  readonly rows: number;
  readonly columns: number;
  /** Heaps raised so far: the triples numbered 0 … count − 1. */
  readonly count: number;
  /** The chosen triple's cell (row = its pair's number, k), or null when it lies outside the field shown. */
  readonly pick: { row: number; column: number } | null;
}

const EASE = 0.14;

/** One frame of the salt field: heaps rise in zig-zag order, the rake follows the newest heap, the ring marks the chosen triple. */
export function stepTriples(rig: TriplesRig | null, view: TriplesView, elapsed: number) {
  if (!rig) return;
  const animateSaltHeap = (cell: TripleCellRig) => {
    const target = cell.code < view.count ? 1 : 0;
    cell.heapSize += (target - cell.heapSize) * EASE;
    cell.heap.scale.setScalar(Math.max(0.001, cell.heapSize));
    const isPicked = view.pick !== null && view.pick.row === cell.row && view.pick.column === cell.column;
    cell.tag.visible = cell.heapSize > 0.5 || isPicked;
  };
  forEach(rig.cells, animateSaltHeap);

  const { pick } = view;
  rig.ring.visible = pick !== null;
  if (pick) {
    const at = cellAt(view.rows, view.columns, pick.row, pick.column);
    rig.ring.position.set(at.x, 0.03 + Math.sin(elapsed * 3) * 0.01, at.z);
  }

  const newest = find(rig.cells, { code: view.count - 1 });
  /** Before the first heap the rake waits beside pan 0, where the zig-zag starts. */
  const goal = newest
    ? cellAt(view.rows, view.columns, newest.row, newest.column)
    : cellAt(view.rows, view.columns, 0, 0);
  goal.x -= PITCH * 0.32;
  rig.rake.position.lerp(goal, 0.12);
  rig.rake.rotation.y = Math.sin(elapsed * 4) * 0.08;
}
