import { map, times } from "lodash-es";
import { layoutOf, metricsOf, queueOf, ROW_GAP, type Plan } from "./arrange";
import type { Layout } from "./layout";
import { boardGrid, serviceStacks, type Measure } from "./portrait-parts";
import type { Labels, Specification } from "./types";

/**
 * The village arranged for portrait canvases, in screen units from the top
 * down: the notice board across the top, the houses in rows of three, the
 * stone stair, the elder, the thatcher and the crier stacked in the free
 * cells of the last row (or in a row of their own), and the gate queue along
 * the front. The hillside is left out.
 */
export function makePhoneLayout(specification: Specification, labels: Labels, ui: number, measure: Measure): Layout {
  const { plots } = specification;
  const columns = Math.min(3, plots);
  const stacks = serviceStacks(specification, labels, ui, measure);
  const metrics = metricsOf(specification, labels, ui, measure, stacks.width);
  const board = boardGrid(specification, labels, ui, measure, columns * metrics.cell);
  const houseRows = Math.ceil(plots / columns);
  const free = houseRows * columns - plots;
  const createRowTop = (index: number) =>
    -board.height - ROW_GAP - index * (metrics.signTop - metrics.cellBottom + ROW_GAP);
  const rowTops = times(houseRows, createRowTop);
  const lastTop = rowTops[houseRows - 1] ?? 0;
  const houseBottom = lastTop - metrics.signTop + metrics.cellBottom;
  const cellX = (column: number) => (column - (columns - 1) / 2) * metrics.cell;
  const spare = free || columns;
  const readSpareCellX = (index: number) => cellX(columns - spare + index);
  const service = stacks.place(map(times(spare), readSpareCellX), free ? lastTop : houseBottom - ROW_GAP);
  // The queue's head stands under the stair's cell (right) and runs left.
  const queueRight = (columns * metrics.cell) / 2 - 0.1 - metrics.nameWidth / 2;
  const queue = queueOf(
    metrics,
    queueRight,
    -1,
    columns * metrics.cell - 0.2,
    Math.min(houseBottom, service.bottom) - ROW_GAP
  );
  const width = Math.max(columns * metrics.cell, board.width);
  const plan: Plan = {
    plot: (index) => ({
      screenX: cellX(index % columns),
      screenY: (rowTops[Math.floor(index / columns)] ?? 0) - metrics.signTop,
    }),
    board: { screenX: 0, screenY: -board.height - board.base },
    grid: board.grid,
    service,
    queue,
    box: { screenX0: -width / 2, screenX1: width / 2, screenY0: queue.bottom, screenY1: 0 },
    isHill: false,
  };
  return layoutOf(specification, metrics, plan, stacks);
}
